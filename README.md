# Asian Beauty House

Updated Node.js + Express + MySQL e-commerce project for the real Asian Beauty House inventory.

## What Was Updated

- Replaced demo/sample seed data with the provided real inventory
- Preserved product names exactly as much as possible, including Arabic/mixed names
- Kept raw `price`, `quantity`, and `expiry` text in the database for admin use
- Hid quantity and expiry from customer-facing pages
- Added stock display logic for customers:
  - `qty > 5` => `In Stock`
  - `qty 1-5` => `Low Stock`
  - `qty = 0` => `Out of Stock`
- Added JWT authentication in secure cookies for users and admins
- Added admin roles:
  - `super_admin`
  - `admin`
  - `manager`
  - `staff`
- Added Stripe Checkout for Visa payments
- Added Cash on Delivery order flow
- Added order confirmation and order tracking
- Added Excel/CSV inventory import with insert/update counts
- Added admin analytics with Chart.js

## Real Inventory Seed

The database seed file is:

- [database/asian_beauty_house.sql](/C:/Users/Hotline/asian_project/database/asian_beauty_house.sql)

It contains:

- the updated schema
- role-based admins
- the real inventory catalog
- no fake/sample products

## Main Updated Files

### Backend

- [app.js](/C:/Users/Hotline/asian_project/app.js)
- [middleware/auth.js](/C:/Users/Hotline/asian_project/middleware/auth.js)
- [middleware/validation.js](/C:/Users/Hotline/asian_project/middleware/validation.js)
- [models/productModel.js](/C:/Users/Hotline/asian_project/models/productModel.js)
- [models/orderModel.js](/C:/Users/Hotline/asian_project/models/orderModel.js)
- [controllers/authController.js](/C:/Users/Hotline/asian_project/controllers/authController.js)
- [controllers/adminController.js](/C:/Users/Hotline/asian_project/controllers/adminController.js)
- [controllers/checkoutController.js](/C:/Users/Hotline/asian_project/controllers/checkoutController.js)
- [routes/adminRoutes.js](/C:/Users/Hotline/asian_project/routes/adminRoutes.js)
- [routes/checkoutRoutes.js](/C:/Users/Hotline/asian_project/routes/checkoutRoutes.js)

### Frontend / Views

- [views/admin/dashboard.ejs](/C:/Users/Hotline/asian_project/views/admin/dashboard.ejs)
- [views/pages/home.ejs](/C:/Users/Hotline/asian_project/views/pages/home.ejs)
- [views/pages/checkout.ejs](/C:/Users/Hotline/asian_project/views/pages/checkout.ejs)
- [views/pages/track-order.ejs](/C:/Users/Hotline/asian_project/views/pages/track-order.ejs)
- [views/pages/order-confirmation.ejs](/C:/Users/Hotline/asian_project/views/pages/order-confirmation.ejs)
- [views/partials/product-card.ejs](/C:/Users/Hotline/asian_project/views/partials/product-card.ejs)

### Utilities

- [utils/productHelpers.js](/C:/Users/Hotline/asian_project/utils/productHelpers.js)
- [utils/categoryHelpers.js](/C:/Users/Hotline/asian_project/utils/categoryHelpers.js)

## Required Environment Variables

Copy [`.env.example`](/C:/Users/Hotline/asian_project/.env.example) to `.env` and set:

```env
PORT=3000
DB_HOST=localhost
DB_PORT=3307
DB_USER=root
DB_PASSWORD=YOUR_ROOT_PASSWORD
DB_NAME=asian_beauty_house
SESSION_SECRET=asian_beauty_house_secret
JWT_USER_SECRET=change_this_user_jwt_secret
JWT_ADMIN_SECRET=change_this_admin_jwt_secret
STRIPE_SECRET_KEY=sk_test_or_live_key
STRIPE_PUBLISHABLE_KEY=pk_test_or_live_key
BASE_URL=http://localhost:3000
```

Use `DB_PORT=3306` if your MySQL server is running there instead of `3307`.

## Install Dependencies

```powershell
cd C:\Users\Hotline\asian_project
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
npm install
```

## Import the Database

Run the SQL file in MySQL Workbench:

1. Connect to your MySQL server
2. Open [database/asian_beauty_house.sql](/C:/Users/Hotline/asian_project/database/asian_beauty_house.sql)
3. Execute the script

## Run the Website

```powershell
cd C:\Users\Hotline\asian_project
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
npm run dev
```

Then open:

- [http://localhost:3000](http://localhost:3000)

## Admin Accounts

- `admin@asianbeautyhouse.com` / `Admin@123` => `super_admin`
- `storeadmin@asianbeautyhouse.com` / `Admin@123` => `admin`
- `manager@asianbeautyhouse.com` / `Manager@123` => `manager`
- `staff@asianbeautyhouse.com` / `Staff@123` => `staff`

## Stripe Integration

Stripe is integrated in the checkout flow through [controllers/checkoutController.js](/C:/Users/Hotline/asian_project/controllers/checkoutController.js).

- Payment method: `Visa (Stripe)`
- Redirects to Stripe Checkout
- Success URL: `/checkout/success`
- Cancel URL: `/checkout/cancel`
- Paid orders become `Paid` + `Confirmed`
- COD orders remain `Pending`

## Inventory Import Feature

Upload from the admin dashboard using:

- `.xlsx`
- `.csv`

Columns:

- `name`
- `price`
- `quantity`
- `expiry`
- `category`

Behavior:

- exact-name match updates existing products
- otherwise inserts new products
- safely handles missing values
- reports inserted / updated / failed rows using flash messages
