import { initializeApp } from 'firebase/app';
import { initializeAppCheck, ReCaptchaEnterpriseProvider } from 'firebase/app-check';
import { getAI, getGenerativeModel, GoogleAIBackend, InferenceMode, Schema } from 'firebase/ai';

const env = import.meta.env;
const app = initializeApp({
  apiKey: env.VITE_FIREBASE_API_KEY,
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: env.VITE_FIREBASE_PROJECT_ID,
  appId: env.VITE_FIREBASE_APP_ID,
});

// Firebase AI Logic requires App Check. Debug tokens are accepted for this competition.
if (env.VITE_APPCHECK_DEBUG_TOKEN) self.FIREBASE_APPCHECK_DEBUG_TOKEN = env.VITE_APPCHECK_DEBUG_TOKEN === 'true' ? true : env.VITE_APPCHECK_DEBUG_TOKEN;
initializeAppCheck(app, {
  // reCAPTCHA v3 is deprecated for new App Check apps; Enterprise (free tier) is required.
  provider: new ReCaptchaEnterpriseProvider(env.VITE_RECAPTCHA_SITE_KEY || 'debug-placeholder'),
  isTokenAutoRefreshEnabled: true,
});

const ai = getAI(app, { backend: new GoogleAIBackend() });

// Structured output keeps the UI honest and the small on-device model on rails.
const schema = Schema.object({
  properties: {
    verdict: Schema.enumString({ enum: ['likely_scam', 'suspicious', 'probably_ok'] }),
    confidence: Schema.enumString({ enum: ['low', 'medium', 'high'] }),
    red_flags: Schema.array({ items: Schema.string() }),
    what_to_do: Schema.array({ items: Schema.string() }),
    why: Schema.string(),
  },
  required: ['verdict', 'confidence', 'red_flags', 'what_to_do', 'why'],
});

const SYSTEM = 'You help ordinary people spot scams in messages (SMS, email, chat). ' +
  'Be calm and concrete. Only cite red flags actually present in the text. Never tell the user a message is definitely safe; ' +
  'use "probably_ok" with low or medium confidence at most. Advise to verify through an official channel, never via links in the message.';

// PREFER_ON_DEVICE: Gemini Nano in Chrome when available, otherwise transparent fallback to the cloud model.
export const model = getGenerativeModel(ai, {
  mode: InferenceMode.PREFER_ON_DEVICE,
  inCloudParams: {
    model: 'gemini-3.5-flash-lite',
    systemInstruction: SYSTEM,
    generationConfig: { responseMimeType: 'application/json', responseSchema: schema, temperature: 0.2 },
  },
  onDeviceParams: {
    createOptions: { temperature: 0.2, topK: 3 },
    promptOptions: { responseConstraint: schema.toJSON ? schema.toJSON() : undefined },
  },
});

export async function checkMessage(text) {
  const result = await model.generateContent(`Analyse this message for scam signals:\n"""${text}"""`);
  const parsed = JSON.parse(result.response.text());
  // Which engine answered? Show it so users understand where their text went.
  const source = result.response.inferenceSource || 'unknown';
  return { ...parsed, source };
}
