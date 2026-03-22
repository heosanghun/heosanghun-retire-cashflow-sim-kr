# heosanghun-retire-cashflow-sim-kr

Korean **retirement cash-flow simulator** (은퇴 현금흐름 시뮬레이터): accounts, tax-advantaged wrappers, DC holdings, loans, scenarios, and optional Gemini AI (local proxy).

## Run locally

```bash
npm install
npm start
```

Open **http://127.0.0.1:8765**

## Security (API keys)

- **Never commit `.env`.** It is listed in `.gitignore`.
- Copy `.env.example` → `.env` and set `GEMINI_API_KEY=` for the agent chatbot (server-side only).
- For the classic “AI 분석” button in the browser, you can paste a key in the UI (not stored in the repo).

## Static hosting (GitHub Pages)

This app works as static files (`index.html`, `style.css`, `script.js`, `stitch-theme.css`) for most features. The **agent chat** needs `npm start` (Node server) because it proxies Gemini with `.env`.

## License

Use at your own risk for personal financial planning; not professional advice.
