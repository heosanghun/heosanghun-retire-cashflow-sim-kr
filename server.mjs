/**
 * Local dev server: static files + Gemini proxy (reads GEMINI_API_KEY from .env).
 * Run: npm install && npm start  →  http://127.0.0.1:8765
 */
import 'dotenv/config';
import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 8765;
const HOST = process.env.HOST || '127.0.0.1';
const GEMINI_KEY = (process.env.GEMINI_API_KEY || '').trim();

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.ico': 'image/x-icon',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
};

const MODELS = ['gemini-2.0-flash', 'gemini-2.0-flash-lite', 'gemini-1.5-flash'];

function safePath(urlPath) {
  const decoded = decodeURIComponent(urlPath.split('?')[0]);
  const rel = decoded === '/' ? 'index.html' : decoded.replace(/^\/+/, '');
  const full = path.resolve(__dirname, rel);
  if (!full.startsWith(path.resolve(__dirname))) return null;
  return full;
}

function sendJson(res, status, obj) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  });
  res.end(JSON.stringify(obj));
}

function serveFile(res, filePath) {
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('Not found');
    return;
  }
  const ext = path.extname(filePath).toLowerCase();
  const type = MIME[ext] || 'application/octet-stream';
  res.writeHead(200, {
    'Content-Type': type,
    'Access-Control-Allow-Origin': '*',
  });
  fs.createReadStream(filePath).pipe(res);
}

function mapMessagesToGeminiContents(messages) {
  const contents = [];
  for (const m of messages || []) {
    const role = m.role === 'assistant' ? 'model' : 'user';
    const text = String(m.content || '');
    contents.push({ role, parts: [{ text }] });
  }
  return contents;
}

async function callGemini({ systemInstruction, contents }) {
  let lastErr = '';
  for (const model of MODELS) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(GEMINI_KEY)}`;
    const body = {
      contents,
      generationConfig: { maxOutputTokens: 2048, temperature: 0.7 },
    };
    if (systemInstruction && String(systemInstruction).trim()) {
      body.systemInstruction = { parts: [{ text: String(systemInstruction).trim() }] };
    }
    try {
      const resp = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const d = await resp.json();
      if (d.error) {
        const code = d.error.code || resp.status;
        const msg = d.error.message || '';
        if (code === 401 || code === 403) {
          return { error: `Gemini auth failed: ${msg}`, code };
        }
        if (code === 429) {
          return { error: `Quota exceeded (429): ${msg}`, code };
        }
        if (code === 404 || /not found|deprecated/i.test(msg)) {
          lastErr = `${model}: ${msg}`;
          continue;
        }
        return { error: `Gemini error [${model}] (${code}): ${msg}`, code };
      }
      const candidate = d.candidates?.[0];
      if (candidate?.finishReason === 'SAFETY') {
        lastErr = `${model}: safety filter`;
        continue;
      }
      const text = candidate?.content?.parts?.[0]?.text;
      if (text) return { text, model };
      lastErr = `${model}: empty response`;
    } catch (e) {
      lastErr = `${model}: ${e.message}`;
    }
  }
  return { error: `All models failed. Last: ${lastErr}` };
}

const server = http.createServer(async (req, res) => {
  const u = new URL(req.url || '/', `http://${HOST}:${PORT}`);

  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    });
    res.end();
    return;
  }

  if (u.pathname === '/api/ai-status' && req.method === 'GET') {
    sendJson(res, 200, {
      geminiConfigured: GEMINI_KEY.length > 0,
      server: true,
    });
    return;
  }

  if (u.pathname === '/api/agent-chat' && req.method === 'POST') {
    if (!GEMINI_KEY) {
      sendJson(res, 500, {
        error: 'GEMINI_API_KEY is missing. Set it in .env next to server.mjs and restart npm start.',
      });
      return;
    }

    let raw = '';
    req.on('data', (c) => {
      raw += c;
      if (raw.length > 2_000_000) req.destroy();
    });
    req.on('end', async () => {
      try {
        const payload = JSON.parse(raw || '{}');
        const { messages, systemPrompt } = payload;
        const contents = mapMessagesToGeminiContents(messages);
        if (!contents.length) {
          sendJson(res, 400, { error: 'messages array is empty' });
          return;
        }
        const result = await callGemini({
          systemInstruction: systemPrompt,
          contents,
        });
        if (result.error) {
          sendJson(res, 502, { error: result.error });
          return;
        }
        sendJson(res, 200, { text: result.text, model: result.model });
      } catch (e) {
        sendJson(res, 500, { error: e.message || 'Invalid JSON body' });
      }
    });
    return;
  }

  if (req.method !== 'GET') {
    res.writeHead(405, { 'Content-Type': 'text/plain' });
    res.end('Method not allowed');
    return;
  }

  const filePath = safePath(u.pathname);
  if (!filePath) {
    res.writeHead(403, { 'Content-Type': 'text/plain' });
    res.end('Forbidden');
    return;
  }
  serveFile(res, filePath);
});

server.listen(PORT, HOST, () => {
  console.log(`은퇴 시뮬레이터: http://${HOST}:${PORT}`);
  console.log(`Gemini (.env): ${GEMINI_KEY ? 'GEMINI_API_KEY loaded' : 'GEMINI_API_KEY missing — agent chat will fail'}`);
});
