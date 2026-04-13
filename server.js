// ============================================================
// server.js — Local proxy server for French Learning Agent
// Keeps your Anthropic API key safe (never exposed to browser)
// ============================================================

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const https = require('https');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Serve the frontend (public/index.html)
app.use(express.static('public'));

// ── API Proxy Route ──────────────────────────────────────────
// Browser sends requests here → we add the API key → forward to Anthropic
app.post('/api/chat', (req, res) => {

  // Validate API key is configured
  if (!process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_API_KEY === 'sk-ant-your-key-here') {
    return res.status(401).json({
      error: 'API key not configured. Please edit your .env file and add your Anthropic API key.'
    });
  }

  const body = JSON.stringify(req.body);

  const options = {
    hostname: 'api.anthropic.com',
    path: '/v1/messages',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': process.env.ANTHROPIC_API_KEY,
      'anthropic-version': '2023-06-01',
      'Content-Length': Buffer.byteLength(body),
    },
  };

  const apiReq = https.request(options, (apiRes) => {
    let data = '';
    apiRes.on('data', (chunk) => { data += chunk; });
    apiRes.on('end', () => {
      try {
        res.json(JSON.parse(data));
      } catch (e) {
        res.status(500).json({ error: 'Invalid response from Anthropic API' });
      }
    });
  });

  apiReq.on('error', (err) => {
    console.error('API request error:', err.message);
    res.status(500).json({ error: err.message });
  });

  apiReq.write(body);
  apiReq.end();
});

// ── Start Server ─────────────────────────────────────────────
app.listen(PORT, () => {
  console.log('');
  console.log('🇫🇷  French Learning Agent — للناطقين بالعربية');
  console.log('─────────────────────────────────────────────');
  console.log(`✅  Running at: http://localhost:${PORT}`);
  console.log('');
  console.log('Open the link above in your browser to start learning!');
  console.log('Press Ctrl+C to stop the server.');
  console.log('');
});
