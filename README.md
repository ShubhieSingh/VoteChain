# VoteChain

VoteChain is a full-stack blockchain voting platform with role-based admin/voter flows.

Deployment target configured in this repo:
- Frontend hosting: Appwrite Sites
- Media storage: Appwrite Storage (compressed images)
- Backend hosting: Railway

## Stack
- Backend: Node.js + Express + MongoDB + Ethers
- Frontend: React + Vite
- Smart contract tooling: Hardhat

## Deployment Topology
1. Frontend is built from `frontend/` and hosted on Appwrite Sites.
2. Backend API is hosted on Railway.
3. Uploaded images are compressed on backend and uploaded to Appwrite Storage.
4. MongoDB Atlas stores only metadata/URLs, not image binaries.

## Required Environment Variables

Root `.env` (Railway backend):

```env
PORT=5000
MONGO_URI=your_mongodb_atlas_uri
JWT_SECRET=your_jwt_secret
VOTER_ID_SALT=your_voter_salt
FRONTEND_URL=https://your-appwrite-site-domain

RPC_URL=https://your_rpc_url
PRIVATE_KEY=your_private_key
CONTRACT_ADDRESS=0xYourContractAddress

APPWRITE_STORAGE_ENABLED=true
APPWRITE_ENDPOINT=https://cloud.appwrite.io/v1
APPWRITE_PROJECT_ID=your_appwrite_project_id
APPWRITE_API_KEY=your_appwrite_api_key
APPWRITE_BUCKET_ID=your_bucket_id
```

Frontend `frontend/.env` (Appwrite Site env):

```env
VITE_API_URL=https://your-railway-backend-domain
```

## Appwrite Storage Setup
1. Create a bucket in Appwrite Storage.
2. Create an API key with Storage permissions for the project.
3. Set backend env vars on Railway:
- `APPWRITE_STORAGE_ENABLED=true`
- `APPWRITE_ENDPOINT`
- `APPWRITE_PROJECT_ID`
- `APPWRITE_API_KEY`
- `APPWRITE_BUCKET_ID`

Backend behavior:
- Images are compressed via `sharp`.
- If Appwrite storage is enabled, files are uploaded to bucket and URL is saved in MongoDB.
- If disabled/missing config, backend falls back to local `/uploads`.

## Railway Backend Deployment
1. Connect this GitHub repo to Railway.
2. Service root: repository root.
3. Start command: `npm start`.
4. Add all root env vars listed above.
5. Ensure CORS frontend domain matches `FRONTEND_URL`.

## Appwrite Sites Frontend Deployment
1. Create a Site from this repo.
2. Configure:
- Root directory: `frontend`
- Build command: `npm run build`
- Output directory: `dist`
3. Add env var:
- `VITE_API_URL=https://your-railway-backend-domain`

## Local Development
Backend:

```bash
npm install
npm run dev
```

Frontend:

```bash
cd frontend
npm install
npm run dev
```

## Notes
- `hardhat.config.js`, `contracts/`, and `scripts/` are kept because contract redeploy/maintenance still depends on them.
- Local generated media (`uploads/`) is ignored.
