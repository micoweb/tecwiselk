TECWISE.LK ADMIN PORTAL
======================

FILES
- admin.html       Admin login and dashboard
- admin.css        Responsive dashboard design
- admin.js         Supabase authentication + product CRUD
- admin-setup.sql  Admin allow-list and Row Level Security setup

BEFORE UPLOADING
1. Keep your existing config.js in the same folder as admin.html.
2. config.js must contain:
   window.TECHWISE_CONFIG = {
     SUPABASE_URL: "https://YOUR-PROJECT.supabase.co",
     SUPABASE_ANON_KEY: "YOUR_SUPABASE_PUBLISHABLE_KEY",
     WHATSAPP_NUMBER: "94702037472"
   };
   Use the Project URL without /rest/v1/ and the sb_publishable_ key.
3. Do not put a secret/service_role key in config.js.

SUPABASE ADMIN SETUP
1. Open Supabase Dashboard > Authentication > Users.
2. Add a user with your own email and a strong password.
   Do not enable public sign-up for the admin portal.
3. Copy the UUID of the user you created.
4. Open admin-setup.sql. Replace YOUR_ADMIN_USER_UUID with that UUID.
5. Run the SQL in Supabase SQL Editor.
6. Confirm the products table has RLS enabled and the existing public
   active-products SELECT policy from the store setup is still present.

PUBLISH
1. Upload admin.html, admin.css and admin.js to the same GitHub Pages
   folder as config.js.
2. Keep your existing store files in place.
3. Open: https://YOUR-DOMAIN/admin.html
4. Sign in with the user created in Supabase Authentication.

FEATURES
- Secure Supabase email/password login
- Admin allow-list check
- Product list, search and status filters
- Add, edit and delete products
- Price, old price, category, image URL, description and stock
- Featured and active/hidden controls
- Low-stock and out-of-stock summary

NOTES
- This portal manages the products table only. It does not yet manage orders.
- Product images are entered as image URLs. Supabase Storage upload can be
  added as a separate step.
- Never share your password, secret key or service_role key.
