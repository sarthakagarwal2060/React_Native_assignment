# CampusStore

CampusStore is a mobile campus essentials application built with Expo, React Native, TypeScript, Expo Router, and Supabase. It completes the four progressive assignment sets (**A1–A20**):

1. **UI & Navigation (A1–A5):** Home header, controlled search preview, reusable category cards, Stack + Tabs navigation, dynamic `/category/[id]` route, two-column `FlatList` product grid, and empty/invalid states.
2. **Supabase & Live Catalogue (A6–A10):** Relational PostgreSQL schema (`category` → `products`), seed & query SQL, read-only grants + RLS policies, Expo Supabase client with `.env`, live category & product fetching, ID normalization, and odd-count grid spacer cell.
3. **Cart & Shared State (A11–A15):** App-wide `CartContext`, immutable functional updates, `ADD` → quantity stepper, derived `totalItems`/`totalAmount`, `FloatingCartBar`, and interactive `/cart` screen with remove and clear confirmation.
4. **Authentication & Profile (A16–A20):** Combined `/signup` (Sign In / Sign Up) form with validation and Supabase Auth, protected `/profile` screen using `getSession()` + `getUser()`, native `AsyncStorage` session persistence, `AppState` token refresh lifecycle, and local-scope logout that clears the in-memory cart.

> **Scope note:** OTP/email verification workflows, persistent cart storage, checkout, payment gateways, and order management are intentionally out of scope for these assignments.

---

## Architecture & Navigation

```mermaid
flowchart TD
  Root["RootLayout (CartProvider + AppState refresh)"] --> Tabs["(tabs) Navigator"]
  Root --> Category["/category/[id] (Live Products)"]
  Root --> Cart["/cart (Shared Basket)"]
  Root --> Profile["/profile (Protected)"]
  Root --> Signup["/signup (Sign In / Sign Up)"]
  Tabs --> Home["Home (Live Categories + Search Preview)"]
  Tabs --> Explore["Explore"]
  Home -->|tap category| Category
  Home -->|account icon| Profile
  Profile -->|no session / logout| Signup
  Signup -->|valid session| Profile
  Home -->|View Cart| Cart
  Category -->|View Cart| Cart
```

---

## Project Structure

```text
database/
  schema.sql             # category & products tables, constraints, RLS enabled
  seed.sql               # 6 categories (1 empty) + 15 products (odd counts included)
  queries.sql            # A7 SQL exercises (filter, ILIKE, sort, JOIN, GROUP BY, UPDATE)
  permissions.sql        # Read-only grants for anon/authenticated + RLS SELECT policies
utils/
  supabase.ts            # Supabase client (publishable key, AsyncStorage on native)
src/
  app/
    _layout.tsx          # CartProvider, Stack routes, AppState auto-refresh lifecycle
    (tabs)/
      _layout.tsx        # Home & Explore tabs
      index.tsx          # Live Home categories, search preview, account & cart bar
      explore.tsx        # Explore tab
    category/
      [id].tsx           # Live category details + products FlatList + odd-count spacer
    cart.tsx             # Interactive cart FlatList, derived totals, Clear Cart
    signup.tsx           # Sign In / Sign Up controlled form + Supabase Auth
    profile.tsx          # Protected profile screen + session check + logout
  components/
    CategoryCard.tsx     # Reusable category tile
    ProductCard.tsx      # Reusable product card with ADD / quantity stepper
    FloatingCartBar.tsx  # Persistent bottom summary bar when cart is non-empty
    CartItemRow.tsx      # Cart list row with stepper, line total, and remove
  context/
    CartContext.tsx      # Shared in-memory cart state & derived totals
  types/
    category.ts          # Category model
    product.ts           # Product model (uses category_id)
    cart.ts              # CartItem model
.env.example             # Empty placeholders for Supabase URL & publishable key
```

---

## Getting Started

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Create your own Supabase development project** (do not use production or secret keys).

3. **Run the SQL files in order** inside the Supabase SQL Editor:
   - `database/schema.sql`
   - `database/seed.sql`
   - `database/permissions.sql`
   - Optionally inspect/run exercises in `database/queries.sql`.

4. **Configure environment variables:**
   Copy `.env.example` to `.env` and fill in your **project URL** and **publishable (`anon`) key** only:
   ```bash
   cp .env.example .env
   ```
   ```env
   EXPO_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
   EXPO_PUBLIC_SUPABASE_KEY=your-publishable-key
   ```
   Never commit `.env`, database passwords, or `service_role`/secret keys.

5. **Start Expo:**
   ```bash
   npx expo start
   ```

---

## Database Relationship & Security Model

- **One-to-many:** `public.category(id)` → `public.products(category_id)` with `ON DELETE RESTRICT` to prevent orphaned products.
- **Price validation:** `price numeric(10, 2) not null check (price >= 0)`.
- **Security layers:**
  1. **Data API exposure:** Only `public.category` and `public.products` are queried.
  2. **Grants:** `anon` and `authenticated` have `SELECT` only; `INSERT`, `UPDATE`, `DELETE`, and `TRUNCATE` are revoked.
  3. **RLS policies:** Both tables have Row Level Security enabled with read-only `SELECT` policies (`using (true)`).
  4. **Publishable key:** Safe for the client bundle because database permissions restrict what it can do. Client-side route guards (`/profile`) are UX guards only, not a replacement for RLS.

---

## State Contracts

### Cart (`CartContext`)
- `cartItems: CartItem[]` where `CartItem = { product: Product; count: number }`.
- Package size (`product.quantity`, e.g., `"750 ml"`) is separate from selected basket quantity (`count`).
- Actions use functional `setCartItems` updates and immutable array transforms: `addToCart`, `decrementQuantity`, `removeFromCart`, `clearCart`, `getProductCount`.
- Derived totals (`totalItems`, `totalAmount`) are computed with `reduce` — never stored as separate state.
- **Cold restart:** Cart is intentionally in-memory only and resets when the app fully restarts. This is distinct from auth **session persistence**.

### Authentication
- `utils/supabase.ts` uses `AsyncStorage` on native platforms with `persistSession: true` and `autoRefreshToken: true`.
- `RootLayout` pauses/resumes token auto-refresh with `AppState` on native and removes the listener on cleanup.
- `/signup` only navigates to `/profile` when Supabase returns a real `session`; if email confirmation is enabled and no session is returned, a pending message is displayed.
- `/profile` verifies `getSession()` and confirms the user server-side with `getUser()`. It displays `user_metadata.full_name` for display only (never authorization).
- Logout calls `supabase.auth.signOut({ scope: 'local' })`, clears user state and the in-memory cart, and redirects to `/signup`.
- Note: Classroom `AsyncStorage` session persistence is not a complete production security solution (for example, it is not hardware-backed keystore encryption).

---

## Quality Checks

Run TypeScript type-checking and ESLint:

```bash
npx tsc --noEmit
npm run lint
```

Optional bundle check:

```bash
npx expo export --platform web
```

---

## Screenshots

Captured at mobile viewport (`390×844`) against the live Supabase dev project (no credentials or personal data shown):

| Home (live categories) | Stationery + Stepper + Cart Bar | Cart Screen (derived totals) | Sign In / Sign Up |
| --- | --- | --- | --- |
| ![Home](evidence/screenshots/01-home.png) | ![Cart Bar](evidence/screenshots/03-cart-bar-and-stepper.png) | ![Cart](evidence/screenshots/04-cart-screen.png) | ![Sign In](evidence/screenshots/07-signup.png) |

Additional captures: [02-category-stationery.png](evidence/screenshots/02-category-stationery.png), [05-category-empty.png](evidence/screenshots/05-category-empty.png), [06-category-invalid.png](evidence/screenshots/06-category-invalid.png).

## Test Scenarios & Current Limitations

| Scenario | Expected behavior | Observed result |
| --- | --- | --- |
| Missing `.env` config | Home/Category/Profile show readable config error instead of crashing | Implemented & checked |
| Live categories & products | Loaded from Supabase via `useEffect`, normalized to strings & numeric price | **Pass** — 6 categories, 15 products (`200 OK`) |
| Valid empty category (`New Arrivals`) | Distinct "No products here yet" message | **Pass** — 0 products in category `6` |
| Unknown category ID (`/category/999`) | Distinct "Category not found" message | Implemented & checked |
| Odd product count (3 items) | Layout-only spacer keeps final card equal width; header count excludes spacer | **Pass** — 3 products each in categories 1–5 |
| Cart across screens & derived totals | `FloatingCartBar`, `ProductCard`, and `/cart` stay in sync; clear asks confirmation | Implemented & checked |
| Auth & protected profile | `/profile` redirects guest to `/signup`; `signOut` clears cart & redirects | Implemented & tested on web (disable **Confirm email** in dev project to avoid built-in email rate limit) |
| Guest write attempt | `PATCH /rest/v1/products?id=eq.1` denied (`401`/`403`) | **Pass** — `401` (see [evidence/api-test-results.md](evidence/api-test-results.md)) |
| TypeScript & ESLint | Pass with zero errors | **Pass** — `npx tsc --noEmit` & `npm run lint` exit 0 |

**Known limitations:**
- Product and category images use external Unsplash HTTPS URLs and require internet connectivity to display.
- Search on Home is a controlled preview (`Searching for: ...`) as specified by the assignments; it does not filter the catalogue.
- Live backend, Auth, Postman, and device screenshots/recordings must be captured against your own Supabase development project.
