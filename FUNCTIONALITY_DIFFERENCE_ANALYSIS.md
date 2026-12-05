# MonthlyCards Functionality Difference Analysis
## Old (Android Java + PHP) vs New (Flutter + Node.js)

**Generated:** 2026-12-05  
**Scope:** Core business logic differences only — excludes Email/WhatsApp template integration & Subscription

---

## 1. AUTHENTICATION & SESSION MANAGEMENT

| Aspect | Old (PHP/Android) | New (Node.js/Flutter) | Difference |
|--------|-------------------|----------------------|------------|
| **Password Storage** | Plain text in DB | Argon2id with automatic upgrade on login | ✅ Major security improvement |
| **OTP Flow** | 6-digit OTP stored in DB column `otp` | JWT challenge token (`otpChallengeToken`) with SHA-256 hash, attempt tracking in-memory Map | ✅ More secure, stateless challenge |
| **Password Reset** | Direct password update after OTP verify | Signed reset token (`resetToken`) with OTP snapshot, single-use validation | ✅ Prevents replay attacks |
| **Customer PIN** | No PIN concept (password only) | First-time PIN setup flow (`setupCustomerPin`), `customerType: 'done'` marker | ✅ New feature |
| **Token System** | `token` column in vendor/driver/customer tables | JWT access + refresh tokens (RS256), claims: sub, role, vendorId, driverId, customerId, email | ✅ Stateless, scalable |
| **GCM/FCM** | `gcm` column updated on login | Same column, but cleared on logout | ✅ Consistent |
| **Admin Auth** | Not in PHP API | Separate admin login with cookie-based session (`ADMIN_COOKIE_NAME`) | ✅ New capability |

**Key Logic Difference:** Old system used a simple `token` column as session identifier. New system uses JWT with short-lived access tokens (15m) and long-lived refresh tokens (30d), enabling proper token rotation and revocation.

---

## 2. CUSTOMER MANAGEMENT

### 2.1 Customer Creation
| Aspect | Old (PHP) | New (Node.js) | Difference |
|--------|-----------|---------------|------------|
| **Duplicate Check** | `contact` + `vendor_id` + `dontshow != 'yes'` | Same logic | ✅ Parity |
| **Geo Resolution** | Manual country/state/city params | Auto-resolved from `cityId` → city → state → country (with phonecode) | ✅ New: reduces client burden |
| **Default PIN** | N/A | Auto-generated 4-digit PIN if no password provided | ✅ New |
| **Driver Attribution** | `driver_id` from session | `actor.role === 'driver'` sets `driverId` + `userType: 'driver'` | ✅ Parity |
| **Route Assignment** | Not in create | Optional `routeId` creates `route_customer` entry | ✅ New |
| **Product Assignment** | Not in create | Optional `productId` creates `customer_product` with `defaultProduct: 'yes'` | ✅ New |
| **Notification** | Not in create | Driver-created customers notify vendor | ✅ New |

### 2.2 Customer Listing & Filters
| Aspect | Old (PHP) | New (Node.js) | Difference |
|--------|-----------|---------------|------------|
| **Status Filter** | `status NOT LIKE 'suspend' AND dontshow NOT LIKE 'yes'` | `activeCustomerWhere()` = `status != 'suspend' AND dontshow != 'yes'` | ✅ Parity |
| **Event Customer Filter** | `event_customer='yes'` vs `IN ('', 'no')` | Same | ✅ Parity |
| **Search** | `LIKE %name%` | Same | ✅ Parity |
| **Driver Contact Masking** | Not in PHP (handled in Android WebView) | `role === 'driver'` → `contact: null` in response | ✅ New: backend-enforced privacy |
| **Pagination** | Manual `LIMIT start,end` | `buildPaginationMeta()` with `page/perPage` | ✅ Standardized |

### 2.3 Customer Balance Computation
**Old PHP (`customer_detail.php` req=1):**
```php
// Multiple separate queries, mixed customer_card + customer_product
$balance = customer_card.purchase_can - customer_card.empty_can (returnable only)
+ customer_product.balance
```

**New Node.js (`customer.service.js` → `getCustomerSummariesForVendor`):**
```javascript
// Single batched query with 4 parallel aggregations:
// 1. Today's sold/empty + product names (GROUP BY customer_id)
// 2. Lifetime returnable sold/empty + total purchase + last order date
// 3. Total payments (GROUP BY customer_id)
// 4. customer_product: openingBalance + totalDeposit + totalDispenser

bottleBalance = openingBalance + (returnableSold - returnableEmpty)
paymentStatus = (totalPurchase - totalPaid) >= 0 ? 'pending' : 'advance'
```

**Differences:**
- ✅ New: Batched parallel queries (performance)
- ✅ New: `paymentStatus` enum (`pending`/`advance`) vs old implicit logic
- ✅ New: `lastOrderDate` from card history
- ⚠️ Old: `due_amount` + `paid_amount` columns on `customer_details` used for running totals; New: computed fresh from `customer_card` + `payment` tables
- ⚠️ Old: `balance_can` column on `customer_details`; New: `customerProduct.balance` is authoritative opening balance

### 2.4 Customer Status Transitions
| Status | Old PHP | New Node.js |
|--------|---------|-------------|
| Active | `status=''` | `status=''` |
| Suspended | `status='suspend'` | `status='suspend'` |
| Removed (soft delete) | `dontshow='yes'` | `status='suspend', dontshow='yes', gcm='', token=''` |

---

## 3. DAILY CARDS / JAR ENTRIES (CORE "EMPTY JARS" LOGIC)

### 3.1 Entry Creation (`add_card.php` req=8 → `card.service.js` → `createCardEntry`)

| Aspect | Old PHP | New Node.js | Difference |
|--------|---------|-------------|------------|
| **Driver Edit Block** | `if driver && card_id>0 → error` | Same: `actor.role === 'driver' && existingSameDay → 403` | ✅ Parity |
| **Stock Check** | `check_stock='yes' && stock_date <= date && current_stock >= purchase_can` | Same logic, but uses `SELECT ... FOR UPDATE` for concurrency | ✅ Parity + concurrency safety |
| **Rate Resolution** | `customer_product.rate` → fallback `vendor_product.rate` | Same priority | ✅ Parity |
| **Returnable Logic** | `product_unit.return_bottle='yes'` | `customer_product.returnable` OR `product_unit.returnBottle` | ✅ Parity |
| **Balance Computation** | **Critical Difference** | **Critical Difference** | ⚠️ **SEE BELOW** |
| **Previous Balance** | Complex: `customer_product.balance` + historical `customer_card` deltas | `getPreviousBottleBalance()`: openingBalance + SUM(returnable deltas) before (date,time) | ✅ Cleaner, single source |
| **Balance Validation** | `empty_can <= previous_balance + purchase_can` | Same: `maxReturnable = max(0, prevBalance + purchaseCan)` | ✅ Parity |
| **Auto Recalculation** | Not automatic (manual req=13) | `recalculateProductCardBalances()` runs after create/update/delete when `balanceCan` not provided | ✅ **Major: self-healing balances** |
| **Order Completion** | `orders.status='completed'` | Same | ✅ Parity |
| **Notification** | Vendor + customer GCM | Structured `notification` table entry | ✅ Parity |

### 3.2 **CRITICAL: Empty Jars / Balance Logic Difference**

**Old PHP (add_card.php req=7 - preview):**
```php
// Previous balance from LAST card entry before this date/time
$sth = SELECT * FROM customer_card 
  WHERE customer_id=? AND vendor_id=? AND date <= ? AND time < ? AND product_id=?
  ORDER BY date DESC LIMIT 1;
$previous_balance = $rs['balance_can'] ?? $customer_balance;

// If not returnable: previous_balance = 0
```

**New Node.js (card.service.js → getPreviousBottleBalance):**
```javascript
// Opening balance from customerProduct.balance (or customer.balanceCan fallback)
const openingBalance = custProduct?.balance ?? customer?.balanceCan ?? 0;

// Sum of ALL prior returnable deltas (purchase - empty) for this product
const priorDelta = SUM(IF(returnable='yes', purchaseCan - emptyCan, 0))
  WHERE date/time < target date/time;

return openingBalance + priorDelta;
```

**Key Differences:**
1. **Source of Truth**: Old used last card entry's `balance_can` (which could be stale/wrong). New uses `customer_product.balance` as opening anchor + recomputed deltas.
2. **Returnable Filter**: Old checked `returnable` on the *current* row only. New filters `returnable='yes'` in the aggregation.
3. **Recalculation**: New automatically recalculates entire product timeline on any mutation (create/update/delete) when `balanceCan` not explicitly provided. Old required manual trigger (req=13).
4. **Concurrency**: New uses `SELECT FOR UPDATE` on stock check; old had race conditions.

### 3.3 Monthly Card View (`create_card.php` req=2 → `card.service.js` → `getMonthlyCustomerCard`)

| Aspect | Old PHP | New Node.js | Difference |
|--------|---------|-------------|------------|
| **Column Config** | `product_unit.colum` (e.g., "date/purchase/empty/balance") | `product_unit.colum.split('/')` → `columns` array | ✅ Parity |
| **Balance Display** | Used stored `balance_can` from each row | Uses stored `balance_can` (recalculated) | ✅ Parity |
| **Edit/Delete Buttons** | HTML with inline JS | Flutter UI with role-based permissions | ✅ Parity |
| **Driver Attribution** | `driver_id > 0 ? driver_name : vendor_name` | Same | ✅ Parity |

### 3.4 Period Summary (`card.service.js` → `getCardPeriodSummary`)

**New Feature:** Yearly/Monthly aggregated summaries with running balance computation — not present in old PHP as a single endpoint.

---

## 4. PLAN / SUBSCRIPTION ENFORCEMENT

### 4.1 Plan Limits (Old `login.php` req=23 → New `subscription.service.js`)

| Limit | Old PHP | New Node.js | Difference |
|-------|---------|-------------|------------|
| Regular Customers | `customer_count` from plan | `plan.limits.regularCustomers` | ✅ Parity |
| Event Customers | `event_customer_count` | `plan.limits.eventCustomers` | ✅ Parity |
| Drivers | `driver_count` | `plan.limits.drivers` | ✅ Parity |
| Products | Free/Expired: 5, Paid: 1000 | Same | ✅ Parity |
| Products/Customer | Free: `product_count`, Expired: 2, Paid: 1000 | Same | ✅ Parity |
| Event Entries/Day | Free/Expired: 5 | Same | ✅ Parity |
| Event Entries/Month | Free/Expired: 10 | Same | ✅ Parity |

### 4.2 Feature Gates (Old `login.php` req=23 → New `subscription.service.js` → `features`)

| Feature | Old PHP | New Node.js |
|---------|---------|-------------|
| Download Invoice | `subscription_type != 'Free' && end_date >= today` | `isPaidActive` |
| Download Report | Same | Same |
| Previous Payment | Same | Same |
| Datewise Report | Same | Same |
| Invoice Report | Same | Same |
| Yearly Report | Same | Same |
| Edit Profile Pic | Same | Same |

### 4.3 Enforcement Points

**Old PHP:** Checked in `login.php` req=23 (returns error HTML) — frontend parsed and showed alerts.

**New Node.js:** Centralized `assertPlanPermission(vendorId, quotaType, context)` throws `AppError(403)` — called at:
- `createCustomer` (regular_customer / event_customer)
- `createCardEntry` (event_perday_entry / event_monthly_entry)
- `assignCustomerProduct` (per_product)
- `generate*Report` (download_invoice, download_report, datewise_report, etc.)
- `createPayment` with past date (previous_payment)

✅ **New: Consistent, reusable, testable enforcement**

---

## 5. DASHBOARD / REPORTING

### 5.1 Vendor Dashboard

**Old PHP (`dashboard.php` req=1):** Multiple sequential queries, HTML response with `,,,` delimiters.

**New Node.js (`dashboard.service.js` → `getVendorDashboard`):** 10 parallel queries, structured JSON:
- Stock: currentStock, stockPurchaseValue (MRP), stockSaleValue (rate), estProfit
- Customers: totalActive, newInRange
- Sales: periodSoldQty, periodSaleAmount, periodProfit, periodPaymentReceived, periodPendingAmount, overallPendingAmount
- Operations: periodExpenseAmount, todayPendingOrders, earliestCardDate

**Differences:**
- ✅ New: `periodProfit` = SUM(IF(purchaseRate>0, (purchaseCan*rate) - (purchaseCan*purchaseRate), 0))
- ✅ New: `overallPendingAmount` = all-time saleAmount - all-time payments (vs period only)
- ✅ New: Expense tracking integration
- ⚠️ Old: `customer_count_dash` included suspended? New: only active

### 5.2 Customer Dashboard

**Old PHP:** Not a dedicated endpoint (embedded in customer_detail).

**New Node.js (`dashboard.service.js` → `getCustomerDashboard`):** Dedicated endpoint:
- Financials: totalPurchase (dueAmount + periodSales), totalPaid, pending/advance split
- Bottles: bottleBalance, totalDeposit, totalDispenser
- Today: todayDeliveredQty, upcomingPendingOrders

---

## 6. REPORTS (Card, Payment, Driver)

**Old PHP:** `report.php`, `statement.php` — HTML/PDF generation inline with TCPDF, mixed business logic.

**New Node.js (`report.service.js`):** Clean separation:
- `generateCardReport` — grouped by customer → product → entries, with opening balances
- `generatePaymentReport` — grouped by customer
- `generateDriverReport` — deliveries + payments by driver
- Formats: JSON, CSV, PDF (via `utils/pdf.js`)
- Plan enforcement: `enforceReportPlanRules()` checks `datewise_report` + `download_report`

**Key Logic Differences:**
- ✅ New: Opening balance per customer+product from `customer_product`
- ✅ New: Grand totals with balance rollup
- ✅ New: Driver report combines deliveries + collections
- ⚠️ Old: Statement PDF used `due_amount` + `paid_amount` running totals; New: recomputed from card+payment

---

## 7. QR CODE GENERATION

**Old PHP (`qrcode.php`, `create_card.php`):**
- TCPDF + PHP QRCode library
- PDF with watermark, vendor logo, customer details
- QR payload: `name/customerId`

**New Node.js (`customer.service.js` → `generateCustomerQr`):**
- `qrcode` npm package → Data URL (base64 PNG)
- Payload: `${customer.name}/${customer.customerId}`
- No PDF generation in backend (Flutter handles UI/PDF)

---

## 8. PRODUCT & INVENTORY

### 8.1 Vendor Products
| Aspect | Old PHP | New Node.js |
|--------|---------|-------------|
| Stock Check | `check_stock` flag + `stock_date` + `current_stock` | Same |
| MRP vs Rate | `mrp` (purchase rate), `rate` (sale rate) | Same |
| Unit Config | `product_unit.colum`, `return_bottle` | Same |
| Low Stock Alert | Not in PHP | Not in Node.js (Flutter UI shows in preview) |

### 8.2 Customer Product Assignment
| Aspect | Old PHP | New Node.js |
|--------|---------|-------------|
| Rate Override | `customer_product.rate` | Same |
| Deposit/Dispenser | `customer_product.deposit`, `dispenser` | Same |
| Balance | `customer_product.balance` (opening) | Same |
| Default Product | `defaultProduct='yes'` | Same |
| Returnable | From `product_unit.return_bottle` | `customer_product.returnable` OR `product_unit.returnBottle` |

---

## 9. PAYMENTS

**Old PHP (`add_card.php` req=8 area, `payment` table):**
- `payment` table: `amount`, `paymentMode`, `paymentText`, `driver_id`
- No explicit "previous date" block (handled in frontend)

**New Node.js (`payment.service.js`):**
- Same schema
- `assertPlanPermission(vendorId, 'previous_payment')` blocks past-date payments for non-paid plans
- Payment completion triggers order status update

---

## 10. NOTIFICATIONS

**Old PHP:** `notification()` function → FCM HTTP v1 (legacy key), `notification` table for in-app.

**New Node.js (`notification.service.js`):**
- Same `notification` table structure
- FCM via Admin SDK (not shown in snippets but implied)
- Structured types: `card-visit`, `team`, etc.

---

## 11. SETTINGS / VENDOR PROFILE

| Aspect | Old PHP (`login.php` req=11,12) | New Node.js |
|--------|--------------------------------|-------------|
| Profile Update | `name, contact, email, country, state, city, gst, upid, logo` | Same fields |
| Logo Upload | Base64 → `upload_logo/` | Base64 → Object Storage (implied) |
| Check Stock Toggle | `check_stock` column | Same |
| Bank Details | `bankname, accno, ifsc, branchName` | Same |

---

## 12. DRIVER MANAGEMENT

| Aspect | Old PHP | New Node.js |
|--------|---------|-------------|
| Login | `driver_details.contact + password` | Same |
| Vendor Association | `driver.vendor_id` | Same |
| Status | `status NOT LIKE 'suspend'` | `activeDriverWhere()` |
| Contact Uniqueness | Per vendor, active only | Same |
| Daily Entries | Driver creates, vendor edits | Same + `existingSameDay` block |

---

## 13. EDGE CASES & MINUTE LOGICAL DIFFERENCES

### 13.1 Event Customer Daily Entry Limits
**Old PHP (commented in add_card.php):**
```php
// $per_day_count_sql = 5 entries/day
// $count_sql = 10 entries/month
```

**New Node.js:** Enforced via `assertPlanPermission('event_perday_entry')` and `assertPlanPermission('event_monthly_entry')` with actual counts from `customer_card`.

### 13.2 Customer `due_amount` / `paid_amount` Columns
**Old PHP:** `customer_details.due_amount` and `paid_amount` (varchar) used as running totals in statements.

**New Node.js:** These columns exist but **not used as source of truth**. All financials computed from `customer_card` + `payment` tables. `due_amount` only used as opening balance for customer dashboard (`dueOpening`).

### 13.3 `balance_can` on `customer_details` vs `customer_product.balance`
**Old PHP:** `customer_details.balance_can` used as fallback opening balance.

**New Node.js:** `customer_product.balance` is primary; `customer_details.balanceCan` is fallback only when no `customer_product` row exists.

### 13.4 Date/Time Handling
**Old PHP:** `date` + `time` columns (varchar), `CONCAT(date, ' ', time)` for ordering.

**New Node.js:** Same schema, but `normalizeTime()` ensures `HH:MM:SS` format, `CONCAT(date, ' ', time)` in SQL for ordering.

### 13.5 Currency Formatting
**Old PHP:** INR: `₹ 1,234`, Others: `$ 1,234` (currency symbol prefix/suffix logic in PHP).

**New Node.js:** Backend returns raw numbers; Flutter `Formatters.currency()` handles locale-aware formatting.

### 13.6 Soft Delete (`dontshow`)
**Old PHP:** `dontshow='yes'` hides from lists, but `status` unchanged.

**New Node.js:** `updateCustomerStatus('removed')` → `status='suspend', dontshow='yes', gcm='', token=''` — more aggressive cleanup.

### 13.7 Order Completion on Card Entry
**Old PHP:** `UPDATE orders SET status='completed' WHERE product_id=? AND customer_id=? AND vendor_id=? AND date=?`

**New Node.js:** Same, but inside transaction with card insert.

### 13.8 Plan Selection on Vendor Registration
**Old PHP:** India → selected plan ID; Other → Free plan in `$` currency.

**New Node.js:** Same logic in `registerVendor()`.

### 13.9 Trial Period for Free Plan
**Old PHP:** Free plan → `end_date = join_date + 20 days`.

**New Node.js:** Same: `addDaysToIsoDate(today, 20)`.

### 13.10 Subscription Renewal
**Old PHP:** Manual via `user_subscription` table inserts.

**New Node.js:** `subscription.service.js` has `computeEffectivePlanState()` but renewal flow not fully visible in snippets (likely separate cron/service).

---

## 14. FLUTTER FRONTEND BEHAVIORAL DIFFERENCES

### 14.1 Daily Entries Screen (`daily_entries_screen.dart`)
- **Auto-balance projection**: `CardEntryPreview.projectedBalance(sold, empty)` updates balance field in real-time
- **Manual balance override**: User can edit balance, flag `_balanceEditedManually` disables auto-sync
- **Stock warnings**: Preview shows `checkStock`, `currentStock`, `pendingOrderQty`
- **WhatsApp share**: Built-in checkbox + message template after save
- **Sort/Filter**: Sold, Empty, Balance, Pend. Pay sorting + Due Only / Entered Today filters

### 14.2 Customer Monthly Card (`customer_monthly_card_screen.dart`)
- Embedded in Daily Entries for customer role
- Period selector (month/year)
- Product selector (dropdown)
- Edit/Delete buttons (vendor only)

### 14.3 Dashboard
- Role-aware: Customer sees personal KPIs; Vendor sees business KPIs
- Range selector: Today / This Month / Custom
- Expense tracking (vendor)

### 14.4 Offline/Resilience
- Flutter uses `connectivity_plus` but no offline queue visible
- Old Android WebView had no offline support either

---

## 15. SUMMARY OF CRITICAL LOGICAL DIFFERENCES

| # | Area | Old Behavior | New Behavior | Impact |
|---|------|--------------|--------------|--------|
| 1 | **Balance Computation** | Last card entry's `balance_can` | `customer_product.balance` + recomputed returnable deltas | ✅ Fixes drift, self-healing |
| 2 | **Auto Recalculation** | Manual (req=13) | Automatic on every card create/update/delete | ✅ Major reliability gain |
| 3 | **Plan Enforcement** | Frontend-parsed HTML errors | Centralized `assertPlanPermission()` throwing 403 | ✅ Consistent, testable |
| 4 | **Financial Source** | `due_amount`/`paid_amount` columns | Computed from `customer_card` + `payment` | ✅ Auditability |
| 5 | **Customer PIN** | None | First-time PIN setup flow | ✅ New UX |
| 6 | **Driver Privacy** | None | Contact masked for driver role | ✅ Privacy |
| 7 | **Stock Concurrency** | Race condition possible | `SELECT FOR UPDATE` | ✅ Safety |
| 8 | **Report Generation** | Inline PHP/TCPDF | Structured service + PDF/CSV/JSON | ✅ Maintainability |
| 9 | **QR Code** | PDF with watermark | Base64 PNG data URL | ✅ Modern |
| 10 | **Real-time Balance UI** | Static HTML | Flutter stepper with live projection | ✅ UX |

---

## 16. POTENTIAL MIGRATION GAPS TO VERIFY

1. **Historical Balance Accuracy**: Run `recalculateProductCardBalances` for all existing (vendor, customer, product) tuples after migration.
2. **`due_amount`/`paid_amount` Cleanup**: These columns are now stale; decide whether to drop or keep for legacy reference.
3. **Free Plan Trial**: Verify 20-day trial logic matches exactly (timezone handling).
4. **Event Customer Limits**: Old PHP had commented code for 5/day, 10/month — new enforces strictly.
5. **Statement PDF Format**: Old TCPDF statements had specific layout; new PDF via `utils/pdf.js` may differ visually.
6. **Notification Payload**: Old `notification()` used custom FCM format; verify Flutter handles new payload.
7. **Driver Edit Block**: Old blocked edit if `card_num>0` (any existing entry for today). New blocks only if same `customer+product+date` exists. **Slightly more permissive.**
8. **Product Unit Columns**: Old `colum` string (e.g., "date/purchase/empty/balance") → new splits by `/`. Verify all units have consistent format.

---

## 17. RECOMMENDATIONS

1. **Run Balance Recalculation Migration**: One-time script to call `recalculateProductCardBalances` for all active customer+product combos.
2. **Add Integration Tests** for `assertPlanPermission` covering all quota types.
3. **Verify Timezone Handling**: Both use `Asia/Kolkata` but Flutter uses device timezone for display — ensure backend stores UTC/ISO dates consistently.
4. **Monitor Stock Concurrency**: Add metrics for `SELECT FOR UPDATE` contention.
5. **Document API Contracts**: OpenAPI spec for Node.js endpoints to prevent drift.

---

*Analysis complete. No code changes proposed — this is a reference document for validation.*