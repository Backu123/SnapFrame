# 🛠️ SnapFrame Backend Practice Guide (Supabase)

Welcome to your backend practice project! This guide walks you step-by-step through setting up **Supabase** as the persistent backend for SnapFrame.

> [!NOTE]
> This guide is intentionally designed as an architectural roadmap **without completed solution code** so you can practice designing tables, writing SQL, configuring Row Level Security (RLS), and writing Supabase client queries yourself.

---

## 📋 Overview of What You Will Build
1. A Supabase PostgreSQL database project.
2. A `strips` table storing metadata (ID, public image URL, theme, caption, timestamp).
3. A public Supabase Storage bucket for high-res photo strip PNG files.
4. Row Level Security (RLS) policies guaranteeing:
   - **Public (Guests)**: Can view/read any strip (`SELECT`).
   - **Authenticated Owner**: Can insert and delete strips.
5. Simple Owner Authentication with an admin route.
6. Real implementation of `src/services/stripService.js` replacing the in-memory mock.
7. Image compression pipeline before upload.

---

## 🚀 Step 1: Create a Supabase Project & Install the Client

1. Head over to [supabase.com](https://supabase.com) and create a free account.
2. Create a new organization and project (e.g., `snapframe-backend`).
3. Under **Project Settings > API**, locate:
   - **Project URL**
   - **Anon public key**
4. Copy `.env.example` to `.env` in the project root:
   ```bash
   cp .env.example .env
   ```
   Paste your Project URL and Anon key into `.env`.
5. Install the official client library in the project:
   ```bash
   npm install @supabase/supabase-js
   ```
6. Create a client initialization file at `src/services/supabaseClient.js`:
   - Read `import.meta.env.VITE_SUPABASE_URL` and `import.meta.env.VITE_SUPABASE_ANON_KEY`.
   - Export the initialized `createClient` instance.

---

## 🗄️ Step 2: Design the `strips` Table & Write the SQL

Navigate to the **SQL Editor** in your Supabase dashboard and write your DDL statements:

1. **Table name**: `strips`
2. **Columns**:
   - `id`: UUID primary key with default `gen_random_uuid()`.
   - `image_url`: Text or varchar, NOT NULL (public link to the image in Storage).
   - `caption`: Text, optional user note or title.
   - `theme`: Text, NOT NULL (e.g. `'ohana'`, `'dream'`).
   - `created_at`: Timestamp with time zone, default `now()`.

*Practice Question*: Should you add an index on `created_at`? (Hint: consider `listStrips()` ordering by timestamp).

---

## 🪣 Step 3: Create a Public Storage Bucket

1. In Supabase Dashboard, go to **Storage**.
2. Click **New Bucket** and name it `strip-images`.
3. Toggle **Public bucket: ON** (so guests scanning QR codes can view their strips directly).
4. Set allowed MIME types (e.g., `image/png`, `image/jpeg`).
5. Set a maximum file size limit (e.g., 5MB).

---

## 🔒 Step 4: Write Row Level Security (RLS) Policies

Security is critical! You want guests to view their photo strips by scanning QR codes, but strangers shouldn't be able to maliciously wipe the database.

1. **Enable RLS** on your `strips` table:
   - Practice writing the `ALTER TABLE strips ENABLE ROW LEVEL SECURITY;` statement.
2. **Read Policy**:
   - Policy: "Anyone can read photo strips"
   - Command: `SELECT`
   - Target role: `public` / `anon`
   - Using expression: `true` (unrestricted read).
3. **Insert & Delete Policy**:
   - Policy: "Only authenticated owner can insert strips"
   - Command: `INSERT`
   - Check condition: `auth.role() = 'authenticated'`
4. **Storage RLS**:
   - Set read permissions on `storage.objects` for bucket `strip-images` to public.
   - Restrict upload / delete on `storage.objects` to authenticated users.

---

## 🔑 Step 5: Add Supabase Auth (Owner / Admin Login)

1. Under **Authentication > Users**, invite or manually create your owner user (e.g. `owner@snapframe.app`).
2. Build a hidden admin login screen or modal at `/admin`:
   - Email & password form.
   - Calls `supabase.auth.signInWithPassword({ email, password })`.
   - Saves session state.
3. When authenticated, the photobooth kiosk operates with owner privileges to insert new strips!

---

## 🔌 Step 6: Connect `stripService.js` to Real Supabase Calls

Open `src/services/stripService.js` and locate each `// TODO(backend):` tag:

### A. `uploadStrip(blob, meta)`
1. Generate a unique filename using `crypto.randomUUID()` or timestamp.
2. Call `supabase.storage.from('strip-images').upload(fileName, blob, { contentType: 'image/png' })`.
3. Check for errors from storage.
4. Call `supabase.storage.from('strip-images').getPublicUrl(fileName)` to get the image URL.
5. Call `supabase.from('strips').insert({ image_url, theme, caption }).select().single()`.
6. Return `{ id: data.id, url: data.image_url }`.

### B. `getStrip(id)`
1. Query `supabase.from('strips').select('*').eq('id', id).single()`.
2. Map response keys (`image_url` -> `url`, `created_at` -> `createdAt`).
3. Return the strip object or `null` if not found.

### C. `listStrips()`
1. Query `supabase.from('strips').select('*').order('created_at', { ascending: false })`.
2. Map and return the array of strips.

---

## 🗜️ Step 7: Client-Side Image Compression

Before sending large PNG blobs over mobile networks:
1. In `stripComposer.js` or `stripService.js`, evaluate image dimensions.
2. Consider converting PNG to WebP (`image/webp`) or quality-adjusted JPEG/PNG before uploading if bandwidth is a concern.
3. Compare file sizes (a raw 600x1800 canvas PNG can be ~1.5MB; compressed WebP is often under 300KB).

---

## ✅ Step 8: Verification & Testing Checklist

- [ ] **Upload verification**: Complete a photobooth session on `/booth` -> decorate -> `/download`. Verify that the strip file appears in the Supabase Storage bucket and a row appears in `strips`.
- [ ] **QR Code mobile test**: Scan the generated QR code on your real phone. Does it open `${origin}/strip/<uuid>` and display your cute photo strip?
- [ ] **Unauthorized upload test**: Try calling `supabase.from('strips').insert(...)` using the anon key in DevTools without logging in. Does Postgres reject it with an RLS error?
- [ ] **Gallery test**: Visit `/gallery`. Does it list all created strips in reverse chronological order?

---

## 🌟 Stretch Goals (Bonus Challenges)

1. **Expiring Links**: Add an `expires_at` column. Write an RLS policy or database cron job to purge strips older than 7 days.
2. **Unguessable Share Slugs**: Instead of sequential or standard UUIDs, use a short nanoid or hash for sharing.
3. **Realtime Gallery Updates**: Use `supabase.channel('public:strips').on('postgres_changes', ...)` so new photos taken on the kiosk pop up on `/gallery` in real-time!
4. **Delete Button with Passcode**: Allow the owner to delete bad strips directly from `/strip/:id` or `/gallery`.
