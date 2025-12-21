# LumeNote Deployment Guide

This guide provides simple, step-by-step instructions to deploy LumeNote.

---

## Option 1: Render.com (Easiest / Automated)
**Best for:** Getting online quickly with zero configuration.

### Prerequisites
*   A [GitHub](https://github.com/) account (where this code is hosted).
*   A [Render](https://render.com/) account (Free tier works).

### Steps
1.  **Login to Render**: Go to your [Render Dashboard](https://dashboard.render.com/).
2.  **Create Blueprint**:
    *   Click the **New +** button in the top right.
    *   Select **Blueprint**.
3.  **Connect Repository**:
    *   Find your repo (`LumeNote`) in the list and click **Connect**.
4.  **Configure**:
    *   **Service Group Name**: Enter `lumenote` (or any name you like).
    *   Click **Apply**.
5.  **Wait for Build**:
    *   Render will read the `render.yaml` file and automatically create your Database, Redis, Backend, and Frontend.
    *   This may take 5-10 minutes. Watch the logs!

### ⚠️ Critical Final Step: Connect Frontend to Backend
Once the deployment finishes, the "Backend" and "Frontend" services will be live, **but they won't talk to each other yet**.

1.  **Find Frontend URL**:
    *   Go to your Render Dashboard.
    *   Click on the **lumenote-frontend** service.
    *   Copy the URL (e.g., `https://lumenote-frontend.onrender.com`).
2.  **Update Backend**:
    *   Go back to the Dashboard.
    *   Click on the **lumenote-backend** service.
    *   Click **Environment** in the sidebar.
    *   Add a new environment variable:
        *   **Key**: `CORS_ORIGINS`
        *   **Value**: `https://lumenote-frontend.onrender.com` (The URL you just copied).
    *   *Optional*: Add your real secrets here too (`GOOGLE_CLIENT_ID`, `SUPABASE_URL`, etc.).
    *   Click **Save Changes**. The backend will restart automatically.

**Done!** Your app is live.

---

## Option 2: Manual / Local Deployment
**Best for:** Running on your own computer or a generic Linux server.

### Prerequisites
*   **Python 3.11** or higher.
*   **Node.js 20** or higher.
*   **PostgreSQL** and **Redis** running locally (or use the provided `docker-compose.yml` just for DBs).

### 1. Database Setup
Ensure Postgres and Redis are running.
```bash
# Easy way: Use Docker just for the databases
docker-compose up -d db redis
```

### 2. Backend Setup
Open a terminal in the `LumeNote/` folder:

1.  **Navigate to backend**:
    ```bash
    cd backend
    ```
2.  **Create Virtual Env**:
    ```bash
    python -m venv venv
    source venv/bin/activate  # Windows: venv\Scripts\activate
    ```
3.  **Install Libraries**:
    ```bash
    pip install -r requirements.txt
    ```
4.  **Set Environment Variables**:
    Create a `.env` file in `backend/` and fill it in (copy `.env.example`).
5.  **Run Server**:
    ```bash
    uvicorn app.main:app --host 0.0.0.0 --port 8000
    ```
    *Backend is now running at http://localhost:8000*

### 3. Frontend Setup
Open a **new** terminal window in the `LumeNote/` folder:

1.  **Navigate to frontend**:
    ```bash
    cd frontend
    ```
2.  **Install Libraries**:
    ```bash
    npm install
    ```
3.  **Build the App**:
    ```bash
    npm run build
    ```
    *This creates a `dist/` folder with the final files.*
4.  **Serve the App**:
    You can use any static server. A simple one is `serve`:
    ```bash
    npx serve -s dist -l 5173
    ```
    *Frontend is now running at http://localhost:5173*

---

## Troubleshooting
*   **Frontend says "Network Error"**: You forgot to set `CORS_ORIGINS` in the backend to match the frontend URL.
*   **Database Error**: Check that your `DATABASE_URL` is correct and Postgres is actually running.
