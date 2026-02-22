/**
 * CIPHER — Crypto Intelligence Scanner
 * Backend proxy server — keeps your API key safe on the server
 */

require('dotenv').config();
const express = require('express');
const cors    = require('cors');
const fetch   = require('node-fetch');
const path    = require('path');

const app  = express();
const PORT = process.env.PORT || 3000;

// ── CORS ─────────────────────────────────────────────────────────────────────
const allowedOrigins = (process.env.ALLOWED_ORIGINS || '*')
  .split(',')
  .map(s => s.trim());

app.use(cors({
  origin: (origin, cb) => {
    if (allowedOrigins.includes('*') || !origin || allowedOrigins.includes(origin)) {
      cb(null, true);
    } else {
      cb(new Error('Not allowed by CORS'));
    }
  }
}));

app.use(express.json());

// ── Serve the frontend ────────────────────────────────────────────────────────
app.use(express.static(path.join(__dirname, '..', 'public')));

// ── Health check ─────────────────────────────────────────────────────────────
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ── Main scan endpoint ────────────────────────────────────────────────────────
app.post('/api/scan', async (req, res) => {
  const apiKey = process.env.ANTHROPIC_API_KEY;

  if (!apiKey || apiKey === 'your_anthropic_api_key_here') {
    return res.status(500).json({
      error: 'ANTHROPIC_API_KEY not configured. Add it to your .env file.'
    });
  }

  const now = new Date().toISOString();

  const body = {
    model: 'claude-sonnet-4-20250514',
    max_tokens: 4096,
    tools: [{ type: 'web_search_20250305', name: 'web_search' }],
    system: `You are a crypto intelligence agent. Scan for the latest, hottest crypto news, narratives, and trending tickers RIGHT NOW. 

Search for:
1. "crypto trending X twitter ${new Date().getFullYear()}" — X/Twitter signals
2. "crypto narrative trending now" — hot narratives  
3. "crypto altcoin pumping today" — momentum plays
4. "crypto insider alpha low cap" — insider/early signals
5. "bitcoin ethereum news today" — macro crypto news

After all searches, respond ONLY with a valid JSON object (no markdown, no code fences, no extra text):
{
  "items": [
    {
      "title": "...",
      "summary": "...",
      "source": "X" | "WEB" | "GOOGLE",
      "insider": true | false,
      "heat": "urgent" | "trending" | null,
      "tickers": ["$BTC"],
      "time": "Xm ago",
      "url": "https://..." 
    }
  ],
  "tickers": [
    { "ticker": "BTC", "score": 95, "reason": "one line why it's hot" }
  ],
  "narratives": [
    { "name": "NARRATIVE NAME", "strength": 90, "description": "one line summary" }
  ]
}

Include 10-14 news items, 10-15 tickers sorted by score desc, 8-12 narratives sorted by strength desc.
Reflect REAL current crypto trends as of ${now}.`,
    messages: [{
      role: 'user',
      content: 'Run all scans now. Search multiple queries and return the comprehensive JSON intelligence report.'
    }]
  };

  try {
    // Stream the response from Anthropic
    const upstream = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type':      'application/json',
        'x-api-key':         apiKey,
        'anthropic-version': '2023-06-01',
        'anthropic-beta':    'web-search-2025-03-05'
      },
      body: JSON.stringify(body)
    });

    if (!upstream.ok) {
      const errText = await upstream.text();
      let errJson;
      try { errJson = JSON.parse(errText); } catch { errJson = { error: errText }; }
      return res.status(upstream.status).json(errJson);
    }

    const data = await upstream.json();

    // Extract text blocks (after tool use)
    const textContent = (data.content || [])
      .filter(b => b.type === 'text')
      .map(b => b.text)
      .join('');

    // Parse JSON from the response
    let parsed;
    try {
      const match = textContent.match(/\{[\s\S]*\}/);
      parsed = JSON.parse(match ? match[0] : textContent);
    } catch (e) {
      return res.status(500).json({
        error: 'Failed to parse AI response',
        raw: textContent.slice(0, 500)
      });
    }

    res.json({
      success: true,
      scannedAt: now,
      ...parsed
    });

  } catch (err) {
    console.error('Scan error:', err);
    res.status(500).json({ error: err.message });
  }
});

// ── Catch-all → serve index.html (SPA) ───────────────────────────────────────
app.get('*', (_req, res) => {
  res.sendFile(path.join(__dirname, '..', 'public', 'index.html'));
});

// ── Start ─────────────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`
  ╔═══════════════════════════════════════╗
  ║   CIPHER — Crypto Intelligence Bot   ║
  ║   Server running on port ${PORT}         ║
  ║   http://localhost:${PORT}               ║
  ╚═══════════════════════════════════════╝
  `);
});
