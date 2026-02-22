# ⬡ CIPHER — Crypto Intelligence Scanner

A real-time crypto intelligence bot that scans X/Twitter signals, web search engines,
and surfaces hot tickers, insider alpha, and trending narratives — powered by Claude AI.

---

## ⚡ Quick Start (Local)

### 1. Install dependencies
```bash
npm install
```

### 2. Add your API key
```bash
cp .env.example .env
```
Open `.env` and replace `your_anthropic_api_key_here` with your real key from:
👉 https://console.anthropic.com

### 3. Run the server
```bash
npm start
```

### 4. Open the bot
Visit: **http://localhost:3000**

Hit **INITIATE SCAN** — results appear in ~20-30 seconds.

---

## 🚀 Deploy to the Web

### Option A — Railway (easiest, free tier)
1. Push this folder to a GitHub repo
2. Go to https://railway.app → New Project → Deploy from GitHub
3. Add environment variable: `ANTHROPIC_API_KEY = your_key`
4. Done — Railway gives you a live URL automatically

### Option B — Render (free tier)
1. Push to GitHub
2. Go to https://render.com → New Web Service → connect your repo
3. Build command: `npm install`
4. Start command: `npm start`
5. Add `ANTHROPIC_API_KEY` in Environment Variables
6. Deploy

### Option C — VPS / Linux Server
```bash
# Clone your repo on the server
git clone your-repo
cd cipher-bot
npm install

# Set your API key
echo "ANTHROPIC_API_KEY=your_key_here" > .env
echo "PORT=3000" >> .env

# Run with PM2 (keeps it alive 24/7)
npm install -g pm2
pm2 start server/index.js --name cipher
pm2 save
pm2 startup
```

Then point Nginx or Caddy at port 3000 for a custom domain.

### Option D — Docker
```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install --production
COPY . .
EXPOSE 3000
CMD ["node", "server/index.js"]
```
```bash
docker build -t cipher-bot .
docker run -e ANTHROPIC_API_KEY=your_key -p 3000:3000 cipher-bot
```

---

## 📁 Project Structure

```
cipher-bot/
├── server/
│   └── index.js        ← Express backend (keeps API key safe)
├── public/
│   └── index.html      ← Full frontend UI
├── .env.example        ← Copy to .env and add your key
├── .env                ← Your secrets (never commit this)
├── .gitignore
├── package.json
└── README.md
```

---

## ⚙️ Configuration

| Variable          | Default | Description                          |
|-------------------|---------|--------------------------------------|
| `ANTHROPIC_API_KEY` | —     | **Required.** Your Anthropic API key |
| `PORT`            | `3000`  | Port the server listens on           |
| `ALLOWED_ORIGINS` | `*`     | CORS origins (comma-separated)       |

---

## 🔄 Auto-Scan

Click **AUTO: OFF** in the top-right to enable automatic re-scanning every 5 minutes.

---

## 🛡️ Security Note

Your `ANTHROPIC_API_KEY` lives only in `.env` on the server — it is never exposed
to the browser. The frontend calls `/api/scan` on your own server, which proxies
to Anthropic's API securely.

---

## 💰 API Cost

Each scan makes ~4-5 web searches + one Claude Sonnet call.
Estimated cost per scan: **~$0.02–0.05** depending on response length.
