// Serverless function (Vercel): sends a private Telegram message on each visit.
// Secrets are read from environment variables you set in the Vercel dashboard:
//   TG_TOKEN = your BotFather bot token
//   TG_CHAT  = your numeric chat id (from @userinfobot)
// Nothing secret lives in this file or in the repo.

export default async function handler(req, res) {
  if (req.method !== 'POST') { res.status(405).json({ ok: false }); return; }

  const token = process.env.TG_TOKEN;
  const chat  = process.env.TG_CHAT;
  if (!token || !chat) { res.status(200).json({ ok: false, reason: 'not-configured' }); return; }

  // parse body
  let body = {};
  try { body = typeof req.body === 'object' && req.body ? req.body : JSON.parse(req.body || '{}'); } catch (_) {}

  const h = req.headers;
  const dec = v => { try { return v ? decodeURIComponent(v) : ''; } catch (_) { return v || ''; } };
  const city    = dec(h['x-vercel-ip-city']);
  const region  = dec(h['x-vercel-ip-country-region']);
  const country = dec(h['x-vercel-ip-country']);
  const loc = [city, region, country].filter(Boolean).join(', ') || 'unknown';

  const device = body.device || h['user-agent'] || 'unknown device';
  const when = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' });
  const event = body.event || 'open';

  const lines = event === 'yes'
    ? ['\uD83D\uDC8D She said YES! \uD83E\uDD73', '\uD83D\uDCF1 ' + device, '\uD83D\uDCCD ' + loc, '\uD83D\uDD52 ' + when, '\u2705 Answered: YES']
    : ['\uD83D\uDCC2 Link opened', '\uD83D\uDCF1 ' + device, '\uD83D\uDCCD ' + loc, '\uD83D\uDD52 ' + when, '\u2753 Not answered yet'];

  try {
    await fetch('https://api.telegram.org/bot' + token + '/sendMessage', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ chat_id: chat, text: lines.join('\n'), disable_web_page_preview: true })
    });
  } catch (_) {}

  res.status(200).json({ ok: true });
}
