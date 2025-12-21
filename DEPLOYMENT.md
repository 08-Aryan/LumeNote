# LumeNote Deployment Guide (Hybrid)

This setup uses **Render** for the Backend/Database and **Vercel** for the Frontend. This is the recommended setup for performance.

---

## Part 1: Backend on Render.com
1.  **Dashboard**: Go to [Render](https://dashboard.render.com).
2.  **New Blueprint**: Click **New +** > **Blueprint**.
3.  **Connect Repo**: Select `08-Aryan/LumeNote`.
4.  **Service Name**: `lumenote-backend`.
5.  **Apply**: Render will deploy the Backend, Postgres, and Redis.
6.  **Copy Backend URL**: Once deployed, find the URL (e.g., `https://lumenote-backend-xyz.onrender.com`). **Save this.**
7.  **Add Secrets**: Go to **Environment** and add `GOOGLE_CLIENT_ID`, `SUPABASE_KEY`, etc.

## Part 2: Frontend on Vercel
1.  **Dashboard**: Go to [Vercel](https://vercel.com).
2.  **Add New**: Click **add New Project**.
3.  **Connect Repo**: Import `08-Aryan/LumeNote`.
4.  **Configure Project**:
    *   **Framework Preset**: Select `Vite`.
    *   **Root Directory**: Click "Edit" and select `frontend`. **(Important!)**
5.  **Environment Variables**:
    *   Add a variable named `VITE_API_URL`.
    *   **Value**: The Render Backend URL you saved (e.g., `https://lumenote-backend-xyz.onrender.com`).
6.  **Deploy**: Click **Deploy**.

## Part 3: Connect Them (CORS)
Now that the Frontend is live, tell the Backend it's allowed to talk to it.

1.  **Copy Frontend URL**: From Vercel (e.g., `https://lumenote.vercel.app`).
2.  **Go to Render**:
    *   Select your Backend Service.
    *   Go to **Environment**.
    *   Add/Update `CORS_ORIGINS`.
    *   **Value**: Your Vercel URL (e.g., `https://lumenote.vercel.app`).
3.  **Save**: Render will restart the backend.

**Done!** Your high-performance hybrid deployment is ready.
