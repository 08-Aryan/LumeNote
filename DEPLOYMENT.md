# LumeNote Deployment Guide

This guide covers deployment options for LumeNote using the configurations provided in the repository.

## Option 1: Render.com (Recommended for ease of use)
We have included a `render.yaml` Blueprint which automates the entire deployment.

1.  **Push Code**: Ensure your code is pushed to your GitHub repository.
2.  **Create Account**: Log in to [Render.com](https://render.com/).
3.  **New Blueprint**: Click **New +** -> **Blueprint**.
4.  **Connect Repo**: Connect your `LumeNote` GitHub repository.
5.  **Service Name**: Give it a name (e.g., `lumenote-prod`).
6.  **Apply**: Render will automatically detect `render.yaml` and create:
    *   **PostgreSQL Database** (Managed)
    *   **Redis** (Managed)
    *   **Backend Web Service** (Python/Gunicorn)
    *   **Frontend Static Site** (React/Nginx)
7.  **Environment Variables**:
    *   Most variables are set automatically in `render.yaml`.
    *   **Manual Override Required in Dashboard**: The following variables usually need to be set manually in the Render Dashboard (under **Environment** for the specific service) to keep secrets safe:
        *   `SECRET_KEY`: A random secure string.
        *   `GOOGLE_CLIENT_ID`: From Google Cloud Console.
        *   `GOOGLE_CLIENT_SECRET`: From Google Cloud Console.
        *   `SUPABASE_URL`: Your Supabase Project URL.
        *   `SUPABASE_KEY`: Your Supabase Anon Key.
        *   **`CORS_ORIGINS`**: **CRITICAL**: Once deployed, copy your Frontend URL (e.g., `https://lumenote-frontend.onrender.com`) and add it here. Without this, the frontend cannot talk to the backend.

## Option 2: Docker / VPS (Self-Hosted)
Use this option if you have a VPS (DigitalOcean, AWS EC2, Linode) with Docker and Docker Compose installed.

1.  **Clone Repository**:
    ```bash
    git clone https://github.com/08-Aryan/LumeNote.git
    cd LumeNote
    ```
2.  **Setup Environment**:
    Create a `.env` file in the root directory (or ensure `backend/.env` is loaded depending on your preference, but `docker-compose.prod.yml` expects vars in the shell or `.env` file).
    ```bash
    export SECRET_KEY=your_production_secret
    export SUPABASE_URL=...
    export SUPABASE_KEY=...
    export GOOGLE_CLIENT_ID=...
    export GOOGLE_CLIENT_SECRET=...
    export CORS_ORIGINS=http://your-domain.com
    ```
3.  **Run Containers**:
    Use the production compose file. This builds optimized images (multistage frontend).
    ```bash
    docker-compose -f docker-compose.prod.yml up -d --build
    ```
4.  **Access**:
    *   Frontend: `http://your-server-ip` (Port 80)
    *   Backend: `http://your-server-ip:8000`

## Option 3: Manual Deployment (Traditional)
### Backend
1.  Install Python 3.11+.
2.  `pip install -r backend/requirements.txt`.
3.  Run Gunicorn:
    ```bash
    gunicorn app.main:app --workers 4 --worker-class uvicorn.workers.UvicornWorker --bind 0.0.0.0:8000
    ```
### Frontend
1.  Install Node.js 20+.
2.  `npm install && npm run build`.
3.  Serve the `dist/` specific folder using Nginx, Apache, or `serve`.

## Post-Deployment Check
- Verify **CORS** settings to allow your frontend domain to talk to the backend.
- Ensure **Database Migrations** run (The app runs `init_db()` on startup, which handles basic schema creation).
