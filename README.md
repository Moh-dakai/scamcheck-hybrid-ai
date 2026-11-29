# ScamCheck - hybrid on-device/cloud scam checker (Firebase AI Logic, #BuildHybridAI)

**Platform:** Web (Chrome). **Live:** https://scamcheck-hybrid-6904.web.app · **Video:** https://youtu.be/5qUgCA8e8Rs **Problem:** people get scam texts and emails and have nobody to ask; pasting them into a cloud chatbot leaks private messages.
**Solution:** paste the message and get a verdict (likely scam / suspicious / probably OK), the exact red flags, and safe next steps. It runs **on-device with Gemini Nano** when Chrome supports it, and **falls back to the cloud (Gemini 3.5 Flash-Lite)** when it doesn't. The UI tells the user which engine answered.

## How it uses Firebase AI Logic (see `src/ai.js`)
- `getAI(app, { backend: new GoogleAIBackend() })` + `getGenerativeModel(ai, { mode: InferenceMode.PREFER_ON_DEVICE, inCloudParams, onDeviceParams })`
- Same JSON schema (`Schema.object`) is enforced on both engines so the UI works identically.
- **App Check** (reCAPTCHA Enterprise, since v3 is deprecated for new App Check apps; debug token supported) protects the Firebase AI Logic calls.
- Guardrails: system prompt forbids saying "definitely safe"; input length validated; clear failure message that tells the user not to click links when the check fails.

## Run
```bash
cp .env.example .env     # fill with your Firebase web app config (never commit .env)
npm install
npm run dev              # http://localhost:5173
npm run build            # static output in dist/ (deploy with Firebase Hosting)
```
Firebase console setup: create project -> add Web app -> enable **Firebase AI Logic** (Gemini Developer API, free tier) -> enable **App Check** with reCAPTCHA Enterprise (site key only) (or register a debug token and set `VITE_APPCHECK_DEBUG_TOKEN`).
On-device: Chrome desktop with Gemini Nano available (chrome://flags/#prompt-api-for-gemini-nano). Without it the app automatically uses the cloud.

## Honest limits
Not a guarantee: new scam styles can be missed, small on-device models are less accurate than cloud ones, and the verdict is guidance. Android/iOS versions are future work. Built with AI assistance (Claude Code).

## License
MIT (see LICENSE).
