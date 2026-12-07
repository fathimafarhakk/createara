# Create Ara (`CREATE അറ`)

A warm, welcoming handmade craft showcase website where makers can share crochet, knitting, doodles, paintings, paper crafts, embroidery, clay/pottery, and DIY projects—with **no accounts, no login, and no passwords** for visitors.

---

## Opening in VS Code

1. Open VS Code and choose **File → Open Folder…** → select this `CREATEARA` folder.
2. To preview right away:
   - **Recommended:** Install the **Live Server** extension in VS Code, right-click `index.html`, and click **Open with Live Server**.
   - **Or** double-click `index.html` directly to open it in your browser (everything works locally too!).

---

## Logo & Team Photos

- **Logo:** `images/createara.png` (transparent PNG)
- **Team Photos:**
  - `images/team/minha.jpg`
  - `images/team/safwanan.jpg`
  - `images/team/fathima.jpg`

If any photo is missing, the site automatically renders a friendly circular initials placeholder (`MA`, `SC`, `FL`) without broken images.

---

## Editing Team Members & Supabase Config

Open [`js/data.js`](js/data.js):
- **Team Members (`TEAM_MEMBERS`)**: Update `role`, `bio`, `photo`, or add more objects to the array—no HTML/CSS edits needed.
- **Supabase (`APP_CONFIG.supabaseUrl`, `APP_CONFIG.supabaseKey`)**: Uses the public project URL and publishable key only (no `service_role` or secret keys in client code).
- **Moderation**: Privileged admin actions are disabled in client code until server-side authentication (Supabase Auth / Edge Functions) is added.

---

## Project Structure

- `index.html` — Page layout, Supabase CDN, welcome splash, header, views, and report modal
- `css/styles.css` — Warm grounded pastel theme, light/dark mode, masonry board, polaroid team frames
- `js/data.js` — Easy-to-edit config, categories, `TEAM_MEMBERS`, and starter sample cards
- `js/storage.js` — Supabase Storage (`creations` bucket) and PostgreSQL (`creations`, `comments`, `reports`, `app_settings`) persistence with client-side image compression
- `js/ui.js` — Card, carousel, detail, creator, team, and admin UI renderers
- `js/app.js` — Routing, filtering, search, upload handling, likes, comments, and reporting
- `images/` — Transparent `createara.png` and `team/*.jpg` portraits
