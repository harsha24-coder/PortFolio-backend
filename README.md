# Portfolio Backend

A small Node.js + Express server with a real SQLite database that tracks:

- Every visit to your portfolio site
- Every time someone views or downloads your resume

You own this data completely — it lives in your own database, not a third-party service.

It uses Node's **built-in SQLite module** (`node:sqlite`), so there's no native package to
compile — just plain Node.js. This needs **Node 22.5 or newer** (already set in `package.json`).

See the full **Backend Documentation** and **SQL Database Documentation** files for a
detailed explanation of how everything works. This README only covers running and deploying it.

## See it working right now, with no setup

```bash
cd backend
node demo_database.js
```

This creates a `demo_data.db` file, inserts a few sample visits and resume events using the
exact same SQL the real server uses, then prints out what's actually stored — so you can see
the data shape before ever deploying anything.

## Run the real server locally

```bash
cd backend
npm install
cp .env.example .env      # then edit .env and set your own ADMIN_KEY
npm start
```

The server starts on `http://localhost:3000`. Visit `http://localhost:3000/admin` and log in
with the ADMIN_KEY you set to see the dashboard.

## Deploy it for free (Render.com)

1. Create a free account at https://render.com
2. Push this `backend` folder to a GitHub repository
3. In Render: **New → Web Service** → connect your repository
4. Settings:
   - **Environment:** Node
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
5. Under **Environment Variables**, add:
   - `ADMIN_KEY` → a long, random secret only you know
6. Click **Create Web Service**. Render will give you a URL like
   `https://your-app-name.onrender.com`

## Connect it to your portfolio

Open your portfolio's `index.html`, find this line near the bottom:

```js
var BACKEND_URL = 'https://your-backend-url.onrender.com';
```

Replace it with your real Render URL. Save, and your site will start logging visits and
resume actions to your own database.

## View your stats

Go to `https://your-app-name.onrender.com/admin`, enter your `ADMIN_KEY`, and you'll see:

- Total visits, resume views, and resume downloads
- A table of the most recent visits (time, page, referrer)
- A table of the most recent resume views/downloads

## Important caveat: free-tier storage is not permanent

Render's **free** web services use temporary disk storage. That means your SQLite database
(`data.db`) can be wiped whenever the service restarts or redeploys (this happens
automatically after periods of inactivity on the free tier).

For a personal portfolio this is often fine — you'll still get running counts between
restarts. If you want the data to **never** be lost, you have two options:

1. Upgrade to a Render paid plan with a **persistent disk**, or
2. Swap SQLite for **Render's free PostgreSQL** add-on (a proper hosted database) — ask me
   and I can adapt `server.js` to use PostgreSQL instead.
