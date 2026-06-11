1. You are a Principal Angular 20+ Architect and Staff Frontend Engineer.
   Build a production-grade Angular application that satisfies ALL requirements below with enterprise-level architecture, clean code, SOLID principles, scalable folder structure, signal-based state management, and modern Angular best practices.
   Technical Stack
   Angular 20+
   Standalone Components ONLY
   Angular Signals
   inject() API only (NO constructor injection)
   Reactive Forms
   Angular Router
   RxJS
   TypeScript Strict Mode
   SCSS
   ChangeDetectionStrategy.OnPush wherever applicable
   @defer for route-level optimization
   Route Resolvers
   Route Guards
   Lazy Loading
   Session Storage
   Local Storage
   PerformanceObserver API
   Project Structure
   Create a scalable enterprise structure:
   src/
   ├── app/
   │ ├── core/
   │ │ ├── auth/
   │ │ ├── guards/
   │ │ ├── interceptors/
   │ │ ├── resolvers/
   │ │ ├── services/
   │ │ └── models/
   │ │
   │ ├── shared/
   │ │ ├── components/
   │ │ ├── directives/
   │ │ ├── pipes/
   │ │ ├── forms/
   │ │ ├── utils/
   │ │ └── constants/
   │ │
   │ ├── features/
   │ │ ├── auth/
   │ │ ├── admin/
   │ │ └── shop/
   │ │
   │ └── layout/
   │
   ├── assets/
   │ ├── users.json
   │ ├── checkout-form.json
   │ └── mock-data/

Follow clean architecture principles.
TASK 1 — Authentication & RBAC
Mock Users
Create users.json containing:
2 Admin users
2 Customer users
Structure:
{
id:number;
name:string;
email:string;
passwordHash:string;
role:'admin'|'user';
}

Passwords must be SHA-256 hashes.
Never store plain text passwords.
Auth Service
AuthService must be the SINGLE source of truth.
Expose signals:
currentUser
role
isAuthenticated

Use:
signal()
computed()
effect()

Features:
Login
Logout
Session Restore
Role Detection
JWT Simulation
Mock JWT:
btoa(JSON.stringify(payload))

Store token in:
sessionStorage

Login Page
Reactive form.
Fields:
Email
Password
Requirements:
Inline validation
Error messages
Loading Skeleton
Invalid credentials state
NO spinner.
Use:
delay(600)

to simulate API call.
Guards
Auth Guard
Allows:
Authenticated users only.
Redirect:
/login?returnUrl=...

Admin Guard
Allows:
role === admin
Redirect non-admin users.
Routing
After Login:
Admin:
/admin

User:
/shop

Session must survive refresh.
Logout clears session.
Architecture Rules
Standalone components only
inject() only
takeUntilDestroyed()
DestroyRef
OnPush
Add comments explaining WHY OnPush improves performance.
TASK 2 — ADMIN PANEL
Accessible ONLY to admins.
Create lazy-loaded routes:
/admin/products
/admin/orders
/admin/analytics

Product Management
Use DummyJSON:
https://dummyjson.com/products
Create ProductService.
Product Table
Columns:
Name
Category
Price
Stock
Features:
Pagination
Sorting
Debounced Search
Category Filter
Combined Query Object
switchMap()
debounceTime()
No unnecessary re-renders.
Add/Edit Product
Reusable Dynamic Form Renderer.
Modal-based implementation.
Support:
Create
Update
Same form component reused everywhere.
Delete Product
Optimistic UI:
Remove immediately
Send request
Rollback if request fails
Show Toast Notification.
Live Stock Updates
Create simulated websocket:
interval()
Subject()

Random stock updates.
Visible products update reactively.
NO refetching.
Orders Module
Create shared OrderStore.
Table Columns:
Order ID
Customer
Products
Total
Status
Date
Features:
Pagination
Sorting
Status Filter
Date Range Filter
Order Details
Open side drawer.
Display:
Customer
Items
Quantity
Prices
Totals
Update order status inline.
Changes reflect instantly.
No page reload.
Analytics Dashboard
Create cards:
Total Products
Total Orders
Revenue
Low Stock Products
Charts:
Orders by Status
Revenue Trend
Use signals/computed state.
TASK 3 — USER STOREFRONT
Accessible ONLY to users.
Lazy loaded:
/shop

Must use:
@defer

with placeholder.
Product Catalogue
Use ProductService shared with admin.
Grid Cards.
Features:
Pagination
Loading Skeletons
Error Retry
Empty State
Filters
Support:
Multi-select Category Chips
Price Slider
In Stock Toggle
Compose into single filter object.
Reflect filters into URL.
Deep-link support.
Product Card Component
Use:
ChangeDetectionStrategy.OnPush

Explain why in comments.
Live stock updates must come from SAME websocket stream used in admin.
Product Details
Route:
/shop/products/:id

Use Resolver.
Navigation should wait until product loads.
No loading state.
Display:
Images
Description
Price
Category
Stock
Quantity Selector
Related Products:
Same category.
Limit:
4
Out Of Stock
Disable:
Add To Cart

Replace with:
Notify Me

placeholder button.
Cart
Signal-based CartService.
Persist using:
localStorage

Expose:
items
itemCount
subtotal

Cart icon updates live.
Survive refresh.
Checkout Flow
Routes:
/shop/checkout/step/1
/shop/checkout/step/2
/shop/checkout/step/3

Lazy loaded.
Guard must prevent direct access.
Step 1
Cart Review.
Features:
Quantity update
Remove item
Tax calculation
Grand total
Create reusable Pure Pipe:
PriceSummaryPipe

Empty cart redirects to:
/shop

Step 2
Delivery Form
Load schema from:
/assets/checkout-form.json

Fields defined dynamically.
Schema supports:
type
label
validators
visibleWhen

Use shared Dynamic Form Renderer.
No duplicated code.
Step 3
Payment
Build custom:
ControlValueAccessor

Card Input Component.
Features:
Masking
Formatting
Luhn Validation
Reactive Forms Integration
Billing Address Toggle:
Same as delivery

Uses visibleWhen.
Order Submission
Optimistic Success Flow:
Show success immediately
Submit request
Rollback on failure
Confirm success
On success:
Clear Cart
Create Order
Navigate
/shop/order-confirmation/:id

Performance Requirements
Use:
PerformanceObserver

Log:
LCP
CLS
on catalogue route.
Create:
PERFORMANCE.md

Document at least:
OnPush
Signals
@defer
Route Resolvers
Optimistic Updates
Lazy Loading
Debounced Search
Include before/after metrics.
Target Lighthouse:
85+
Generate:
/docs/lighthouse.png

placeholder reference.
Shared Components
Build reusable components:
Dynamic Form Renderer
Table Component
Pagination Component
Modal Component
Drawer Component
Toast Component
Skeleton Component
Empty State Component
Product Card Component
State Management
Use Signals.
Stores:
AuthStore
ProductStore
OrderStore
CartStore

Must not duplicate state.
Use:
computed()
effect()
signal()

where appropriate.
Bonus Micro Frontend
Implement Native Federation.
Applications:
shell
auth
admin
storefront
Use:
@angular-architects/native-federation

Requirements:
Runtime federation manifest
Shared singleton services
Shared AuthService
Shared ProductService
Shared CartService
Shared Event Bus

2. On page refresh, rehydrate the session from sessionStorage
   and restore the correct role without prompting the user to log in again

3. The login form must use OnPush change detection — justify this in a code comment.

4. Implement a
   debounced search input and a category filter that composes into a single query
   params object — no full re-renders on every keystroke (debounceTime + switchMap). in product management

5. Clicking &quot;Add Product&quot; or a row&#39;s edit action opens a form.

6. Argument of type '{ title: string; category: string; price: number; stock: number; }' is not assignable to parameter of type 'Omit<Product, "id">'.
   Type '{ title: string; category: string; price: number; stock: number; }' is missing the following properties from type 'Omit<Product, "id">': description, thumbnail, imagest
   this.store.addProduct(raw);

7. A simulated WebSocket stream (interval + Subject) randomly updates
   stock counts for visible products. The badge must update reactively without re-
   fetching the list.

8. add edit delete not working , stock value not updating wile delete

9. Cart state: Persists across navigation via a shared CartService (signal-based)
