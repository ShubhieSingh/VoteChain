# VoteChain Local Run Guide

This is the quickest way to run the app on your own machine.

## What you need first

- Node.js 18+ (Node 20 recommended)
- npm
- MongoDB running locally on port `27017`

## 1) Install backend dependencies

From project root:

```bash
npm install
```

## 2) Create backend env file

From project root:

```bash
copy .env.example .env
```

Then open `.env` and set at least these values:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/votechain
JWT_SECRET=votechain_dev_secret
RPC_URL=your_rpc_url
PRIVATE_KEY=your_wallet_private_key
CONTRACT_ADDRESS=your_contract_address
```

Notes:
- Backend will start without active blockchain calls, but voting transactions need valid `RPC_URL`, `PRIVATE_KEY`, and `CONTRACT_ADDRESS`.
- Keep your private key in `.env` only. Do not commit it.

## 3) (Optional) Compile contract

From project root:

```bash
npm run contract:compile
```

## 4) Start backend API

From project root:

```bash
npm run dev
```

If you do not use nodemon:

```bash
npm start
```

Quick check:
- Open `http://localhost:5000/health`
- You should get `{ "status": "ok" }`

## 5) Install frontend dependencies

Open a second terminal:

```bash
cd frontend
npm install
```

## 6) Create frontend env file

Inside `frontend`:

```bash
copy .env.example .env
```

Default is already correct for local backend:

```env
VITE_API_URL=http://localhost:5000
```

## 7) Start frontend

Inside `frontend`:

```bash
npm run dev
```

Open the URL shown by Vite (usually `http://localhost:5173`).

## Common issues

- `MongoDB connection failed`: make sure MongoDB is running and `MONGO_URI` is correct.
- `RPC_URL is not configured` or `Blockchain credentials are not configured`: set `RPC_URL`, `PRIVATE_KEY`, and `CONTRACT_ADDRESS` in root `.env`.
- Frontend cannot call API: check `VITE_API_URL` and ensure backend is running on port `5000`.
