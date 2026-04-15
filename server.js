// ============================================================
// server.js — Multi-LLM proxy server for French Learning Agent
// Supports: Anthropic Claude, OpenAI GPT, Google Gemini
// ============================================================

require('dotenv').config();
const express = require('express');
const cors    = require('cors');
const https   = require('https');

const app  = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json({ limit: '2mb' }));
app.use(express.static('public'));

// ── LLM Provider Configs ─────────────────────────────────────
const PROVIDERS = {
  anthropic: {
    hostname : 'api.anthropic.com',
    path     : '/v1/messages',
    keyEnv   : 'ANTHROPIC_API_KEY',
    keyHeader: 'x-api-key',
    extraHeaders: { 'anthropic-version': '2023-06-01' },
    buildBody(body) { return body; },          // already in Anthropic format
    extractText(parsed) {
      if (parsed.error) return null;
      return parsed.content?.[0]?.text || null;
    }
  },

  openai: {
    hostname : 'api.openai.com',
    path     : '/v1/chat/completions',
    keyEnv   : 'OPENAI_API_KEY',
    keyHeader: 'Authorization',          // value set as "Bearer <key>" below
    extraHeaders: {},
    buildBody(body) {
      // Convert Anthropic-style {system, messages} → OpenAI format
      const msgs = [];
      if (body.system) msgs.push({ role: 'system', content: body.system });
      (body.messages || []).forEach(m => msgs.push(m));
      return {
        model      : body.model || 'gpt-4o',
        max_tokens : body.max_tokens || 1000,
        messages   : msgs
      };
    },
    extractText(parsed) {
      if (parsed.error) return null;
      return parsed.choices?.[0]?.message?.content || null;
    }
  },

  gemini: {
    hostname : 'generativelanguage.googleapis.com',
    path     : '/v1beta/models/{model}:generateContent',  // {model} replaced below
    keyEnv   : 'GEMINI_API_KEY',
    keyHeader: null,      // Gemini uses ?key= query param
    extraHeaders: {},
    buildBody(body) {
      // Convert to Gemini format
      const contents = [];
      if (body.system) {
        // Gemini uses systemInstruction separately
      }
      (body.messages || []).forEach(m => {
        contents.push({
          role : m.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: m.content }]
        });
      });
      return {
        systemInstruction: body.system ? { parts: [{ text: body.system }] } : undefined,
        contents,
        generationConfig: { maxOutputTokens: body.max_tokens || 1000 }
      };
    },
    extractText(parsed) {
      if (parsed.error) return null;
      return parsed.candidates?.[0]?.content?.parts?.[0]?.text || null;
    }
  }
};

// ── Helper: make HTTPS request ───────────────────────────────
function httpsPost(hostname, path, headers, bodyObj) {
  return new Promise((resolve, reject) => {
    const bodyStr = JSON.stringify(bodyObj);
    const options = {
      hostname,
      path,
      method : 'POST',
      headers: {
        'Content-Type'  : 'application/json',
        'Content-Length': Buffer.byteLength(bodyStr),
        ...headers
      }
    };
    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', c => data += c);
      res.on('end', () => {
        try { resolve({ status: res.statusCode, body: JSON.parse(data) }); }
        catch(e) { reject(new Error('Invalid JSON from provider: ' + data.slice(0,200))); }
      });
    });
    req.on('error', reject);
    req.write(bodyStr);
    req.end();
  });
}

// ── Main /api/chat route ─────────────────────────────────────
app.post('/api/chat', async (req, res) => {
  const providerName = (req.body.provider || 'anthropic').toLowerCase();
  const provider     = PROVIDERS[providerName];

  if (!provider) {
    return res.status(400).json({ error: `Unknown provider: "${providerName}". Use: anthropic, openai, gemini` });
  }

  // Check API key
  const apiKey = process.env[provider.keyEnv];
  if (!apiKey || apiKey.includes('your-key-here')) {
    const msg = `${providerName.toUpperCase()} API key not configured. Add ${provider.keyEnv}=... to your .env file.`;
    console.error('\n❌', msg, '\n');
    return res.status(401).json({ error: msg });
  }

  // Build provider-specific body
  const outBody = provider.buildBody({
    model     : req.body.model,
    system    : req.body.system,
    messages  : req.body.messages,
    max_tokens: req.body.max_tokens || 1000
  });

  // Build headers
  const headers = { ...provider.extraHeaders };
  if (provider.keyHeader) {
    headers[provider.keyHeader] = providerName === 'openai'
      ? `Bearer ${apiKey}`
      : apiKey;
  }

  // Gemini: key goes in query string, not header
  let apiPath = provider.path.replace('{model}', req.body.model || 'gemini-1.5-flash');
  if (providerName === 'gemini') apiPath += `?key=${apiKey}`;

  try {
    const { status, body: parsed } = await httpsPost(provider.hostname, apiPath, headers, outBody);

    // Log result
    const text = provider.extractText(parsed);
    if (!text) {
      const errMsg = parsed.error?.message || JSON.stringify(parsed.error || parsed).slice(0,200);
      console.error(`\n❌ [${providerName}] HTTP ${status}: ${errMsg}\n`);
      if (status === 401) console.error(`👉 Check your ${provider.keyEnv} in .env\n`);
      if (status === 429) console.error(`👉 Rate limit hit — wait and retry\n`);
    } else {
      console.log(`✅ [${providerName}] HTTP ${status} — OK`);
    }

    // Always return raw parsed so frontend can read text or error
    res.json({ ...parsed, _provider: providerName });
  } catch (err) {
    console.error(`Network error (${providerName}):`, err.message);
    res.status(500).json({ error: err.message });
  }
});

// ── /api/providers — returns which keys are configured ───────
app.get('/api/providers', (_req, res) => {
  const status = {};
  for (const [name, cfg] of Object.entries(PROVIDERS)) {
    const key = process.env[cfg.keyEnv] || '';
    status[name] = key && !key.includes('your-key-here') ? 'configured' : 'missing';
  }
  res.json(status);
});

// ── Start ────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log('');
  console.log('🇫🇷  French Learning Agent — Multi-LLM Edition');
  console.log('──────────────────────────────────────────────');
  console.log(`✅  Running at: http://localhost:${PORT}`);
  console.log('');
  const keys = Object.entries(PROVIDERS).map(([n,c]) => {
    const k = process.env[c.keyEnv] || '';
    const ok = k && !k.includes('your-key-here');
    return `   ${ok ? '✅' : '❌'} ${n.padEnd(10)} (${c.keyEnv})`;
  });
  console.log('API Keys status:');
  keys.forEach(l => console.log(l));
  console.log('');
  console.log('Press Ctrl+C to stop.');
  console.log('');
});
