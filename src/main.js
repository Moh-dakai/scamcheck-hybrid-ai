import { checkMessage } from './ai.js';

const $ = (s) => document.querySelector(s);
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const LABEL = { likely_scam: 'Likely scam', suspicious: 'Suspicious', probably_ok: 'Probably OK' };
const SRC = {
  on_device: 'Analysed on your device. Your text did not leave this browser.',
  in_cloud: 'Analysed in the cloud (on-device model not available here).',
};

$('#demo').onclick = () => {
  $('#msg').value = 'USPS: Your parcel is on hold due to an unpaid 1.99 fee. Confirm your address and pay within 24h: http://usps-redelivery-track.top/pay';
};

$('#go').onclick = async () => {
  const text = $('#msg').value.trim();
  const out = $('#out');
  if (text.length < 10) { out.innerHTML = '<p class="err">Please paste the full message (at least a sentence).</p>'; return; }
  if (text.length > 4000) { out.innerHTML = '<p class="err">That is too long. Paste just the message (under 4000 characters).</p>'; return; }
  $('#go').disabled = true;
  out.innerHTML = '<p class="sub">Checking...</p>';
  try {
    const r = await checkMessage(text);
    out.innerHTML = `<div class="card">
      <span class="pill ${esc(r.verdict)}">${esc(LABEL[r.verdict] || r.verdict)}</span> <span class="sub">confidence: ${esc(r.confidence)}</span>
      <p>${esc(r.why)}</p>
      <b>Red flags</b><ul>${r.red_flags.map((f) => `<li>${esc(f)}</li>`).join('') || '<li>None found</li>'}</ul>
      <b>What to do</b><ul>${r.what_to_do.map((f) => `<li>${esc(f)}</li>`).join('')}</ul>
      <p class="src">${esc(SRC[r.source] || 'Engine: ' + r.source)}</p></div>`;
  } catch (e) {
    out.innerHTML = `<p class="err">Could not check this message (${esc(e.message)}). Check your connection and try again. If you are unsure about the message, do not click links in it.</p>`;
  } finally { $('#go').disabled = false; }
};
