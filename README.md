# TechWise.LK — Premium Tech Gadgets Store

A responsive, static e-commerce storefront built with HTML, CSS and vanilla JavaScript. It is designed for GitHub Pages and can connect directly to Supabase.

## Included
- Premium responsive storefront and category filters
- Product search and quick-view product details
- Shopping cart saved in browser localStorage
- Checkout form with WhatsApp order handoff
- WhatsApp checkout that sends the complete cart and customer details
- Supabase product catalogue
- Demo catalogue when Supabase has not been configured
- SQL schema with Row Level Security starter policies

## 1. Set up Supabase
1. Create a project at https://supabase.com.
2. Open **SQL Editor** in your project.
3. Run `supabase/schema.sql`.
4. In **Project Settings → API**, copy the Project URL and the `anon` / publishable public key.
5. Open `config.js` and replace:
   - `SUPABASE_URL`
   - `SUPABASE_ANON_KEY`
   - `WHATSAPP_NUMBER` with your WhatsApp number in international format, digits only (Sri Lanka example: `94771234567`).

**Never use the Supabase `service_role` key in a browser website or GitHub repository.** The anon/public key is intended for client-side use when Row Level Security is enabled.

## 2. Add products
Insert products into `public.products` in Supabase Table Editor. Required fields:
- `name`
- `category` — use `Earbuds`, `Headphones`, `Power Banks`, or `Accessories` to match the built-in filters
- `description`
- `price`
- `old_price` (use `0` if no previous price)
- `image_url` — public HTTPS image URL
- `stock`
- `is_active` — set `true` to show the product

The website reads active products from Supabase. Product images can be hosted in Supabase Storage or another public image host. If using Supabase Storage, create a bucket and make product images publicly readable, then paste each public URL into `image_url`.

## 3. Configure and test locally
This is a static site, so no build step is required. Open `index.html` in a browser for a demo preview. For the most reliable local testing, use a local static server (for example VS Code Live Server). Update `config.js` first to test the live database.

## 4. Publish with GitHub Pages
1. Create a new GitHub repository, for example `techwise-lk`.
2. Upload all files and folders in this project. `index.html` must be in the repository root.
3. Open **Settings → Pages**.
4. Under **Build and deployment**, select **Deploy from a branch**.
5. Select branch `main` and folder `/ (root)`, then Save.
6. Wait for GitHub Pages to publish. Your URL will look like `https://YOUR-USERNAME.github.io/techwise-lk/` (or your configured custom domain).

## 5. Website order checkout
- **WhatsApp:** the checkout form builds a formatted message and opens WhatsApp. The customer reviews and sends the message. This does not automatically create a database order.
- **Website order:** inserts customer details, item snapshot and subtotal into `public.orders`. The customer receives an on-page order reference. Orders are intentionally not publicly readable. View/manage them inside Supabase Dashboard.

## Security and production notes
- The public Supabase key is visible in frontend JavaScript by design. Security comes from RLS policies, not hiding this key.
- The SQL policies permit public product reads only for active products and public order inserts. They do not allow public visitors to read or modify orders.
- The current client-side checkout trusts the browser-provided item prices and totals. Before accepting online payments or relying on totals for fulfilment, implement server-side price/stock validation (for example with a Supabase Edge Function) and payment-provider integration.
- Do not add an admin password or service-role key to `config.js`. Manage products and orders using the authenticated Supabase Dashboard for now.
- Add a spam-prevention/rate-limit layer (such as a server-side function and CAPTCHA) before promoting the public order form widely.
- Delivery fees are not calculated in this starter; confirm delivery fees with the customer before accepting the order.

## Project structure
```text
TechWise-LK/
├── index.html
├── styles.css
├── app.js
├── config.js
├── README.md
└── supabase/
    └── schema.sql
```


## WhatsApp checkout flow
Customers add one or more products to the cart, adjust quantities, open checkout, enter their name, phone, delivery address and nearest city, then tap **Send complete order to WhatsApp**. A pre-filled message containing all cart lines and the subtotal opens in WhatsApp. The customer confirms by pressing Send. Set `WHATSAPP_NUMBER` in `config.js` first.
