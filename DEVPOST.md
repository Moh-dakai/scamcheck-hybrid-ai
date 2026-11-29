# Devpost submission (#BuildHybridAI) - copy/paste each field

**Project name:** ScamCheck

**Tagline:** A private scam-message checker: Gemini Nano on your device when it can, a protected cloud fallback when it can't, and it always tells you which one answered.

**Platform:** Web (Chrome)

**Repo:** https://github.com/Moh-dakai/scamcheck-hybrid-ai (MIT license)
**Live app:** https://scamcheck-hybrid-6904.web.app (free, no login)
**Demo video:** https://youtu.be/5qUgCA8e8Rs

**Built with:** firebase-ai-logic, gemini-nano, gemini, firebase-app-check, recaptcha-enterprise, firebase-hosting, chrome-prompt-api, javascript, vite

**New or existing app:** New, built entirely during the submission period.

---

## Description (paste into the story box)

### Inspiration
Scam texts and emails ("your parcel is on hold, pay 1.99") reach millions of people a day, and the people most at risk usually have nobody to ask. The obvious fix, pasting the message into a cloud chatbot, sends a private message (often with names, addresses and order numbers) to a server. A scam checker is a case where on-device AI is the right default.

### What it does
- Paste a suspicious SMS, email or chat message.
- Get a verdict (**Likely scam / Suspicious / Probably OK**) with a confidence level, a plain-language explanation, the **red flags found in that message**, and **concrete safe next steps**.
- **Before** you check anything, ScamCheck tells you where your message will be processed: on-device (Gemini Nano is ready), downloadable, or cloud fallback (this device can't run it).
- **After** each check, it shows which engine actually answered (`on_device` or `in_cloud`), so the privacy claim is verifiable rather than a promise.
- Safety guardrails: it never says a message is "definitely safe" (at most *Probably OK* with low/medium confidence), it always advises verifying through an official channel and never via links in the message, and if the check fails it tells you not to click links.

### How we built it with Firebase AI Logic
- **Hybrid inference:** one `getGenerativeModel(ai, { mode: InferenceMode.PREFER_ON_DEVICE, inCloudParams, onDeviceParams })`. Chrome's Gemini Nano runs the prompt when available; otherwise Firebase AI Logic transparently uses `gemini-3.5-flash-lite` in the cloud.
- **One schema, two engines:** the same `Schema.object` drives cloud structured output (`responseSchema`) and the on-device `responseConstraint`, so the UI renders identical JSON whichever engine runs.
- **Transparency:** `result.response.inferenceSource` is shown to the user, and `LanguageModel.availability()` is checked on load to explain what will happen before any text is sent.
- **App Check with reCAPTCHA Enterprise** protects the cloud endpoint from abuse. (reCAPTCHA v3 is deprecated for new App Check apps, so we migrated.)
- **Firebase Hosting** for the live app. Vite build, no backend of our own.

### Challenges
- App Check: our first setup used reCAPTCHA v3, which App Check no longer accepts for new apps, and the secret key had ended up in the site-key field. We diagnosed it through the App Check API and moved to reCAPTCHA Enterprise.
- The first cloud model we targeted had been retired for new projects. The SDK error was clear and the fix was a one-line change.
- Our own development laptop (15 GB RAM, integrated GPU) can't run Gemini Nano. That turned into a design decision: show users their device's capability up front instead of failing silently. The demo shows the fallback path honestly.

### Accomplishments
- A genuinely useful, free tool where the hybrid design *is* the product: private by default, still works on any machine.
- Calibrated, non-alarmist output with safety rules built in.

### What we learned
Hybrid inference changes product design, not just plumbing. Users deserve to know where their data goes before they press the button, and a shared output schema keeps two very different models interchangeable.

### What's next
An Android build with Gemini Nano via the same SDK; a Chrome extension (right-click → Check this message); Remote Config to tune prompts and thresholds without redeploying.

### Honest limitations
Guidance, not a guarantee. New scam styles can be missed, and the small on-device model is less accurate than the cloud model. The on-device path is implemented through the SDK but was not demonstrated on our own hardware (below Chrome's requirements). The demo video uses a text-to-speech voice. Built with AI coding assistance (Claude Code).
