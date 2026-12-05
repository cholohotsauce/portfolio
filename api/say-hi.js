// Say hi chat → email. The chat on the homepage posts each message here,
// and this function forwards it to Arcadio's inbox through Resend.
//
// Environment variables (Vercel → Project → Settings → Environment Variables):
//   RESEND_API_KEY  required. A Resend API key with "Sending access".
//   SAY_HI_TO       required. The inbox that gets the messages.
//   SAY_HI_FROM     optional. Sender. Defaults to Resend's test sender, which can
//                   only mail the address that owns the Resend account.

const FROM = process.env.SAY_HI_FROM || 'Say hi <onboarding@resend.dev>';
const MAX_LEN = 120; // same cap as the chat field

// Only the live site and its Vercel previews may post.
const ALLOWED = [/^https:\/\/(www\.)?arcadiovega\.com$/, /^https:\/\/arcadiovega[a-z0-9-]*\.vercel\.app$/];

// Best-effort limits. They live in the function instance's memory, so they reset
// when Vercel starts a fresh instance. Good enough to stop a loop or a bored bot.
const PER_IP = 5; // messages per IP per window
const WINDOW_MS = 10 * 60 * 1000;
const PER_DAY = 60; // all messages per instance per UTC day
const hits = new Map();
let day = '';
let today = 0;

function limited(ip) {
  const now = Date.now();
  const d = new Date(now).toISOString().slice(0, 10);
  if (d !== day) { day = d; today = 0; hits.clear(); }
  if (today >= PER_DAY) return true;
  const recent = (hits.get(ip) || []).filter(t => now - t < WINDOW_MS);
  if (recent.length >= PER_IP) { hits.set(ip, recent); return true; }
  recent.push(now); hits.set(ip, recent); today++;
  return false;
}

const header = (req, name) => String(req.headers[name] || '');

module.exports = async (req, res) => {
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return res.status(405).json({ ok: false }); }

  const origin = header(req, 'origin');
  if (!ALLOWED.some(r => r.test(origin))) return res.status(403).json({ ok: false });

  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch { body = {}; } }
  body = body || {};
  // honeypot: the real chat never fills this field
  if (body.website) return res.status(200).json({ ok: true });
  const text = String(body.text || '').replace(/\s+/g, ' ').trim().slice(0, MAX_LEN);
  if (!text) return res.status(400).json({ ok: false });

  const ip = header(req, 'x-forwarded-for').split(',')[0].trim() || 'unknown';
  if (limited(ip)) return res.status(429).json({ ok: false });

  const key = process.env.RESEND_API_KEY, to = process.env.SAY_HI_TO;
  if (!key || !to) { console.error('say-hi: set RESEND_API_KEY and SAY_HI_TO'); return res.status(503).json({ ok: false }); }

  let city = header(req, 'x-vercel-ip-city');
  try { city = decodeURIComponent(city); } catch {}
  const where = [city, header(req, 'x-vercel-ip-country')].filter(Boolean).join(', ') || 'unknown';
  const page = String(body.page || '/').slice(0, 60);

  let r;
  try {
    r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: FROM,
        to: [to],
        subject: 'Say hi: ' + text.slice(0, 60),
        text: [
          text,
          '',
          '---',
          'From the Say hi chat on arcadiovega.com' + page,
          'Where: ' + where + ' (from the visitor IP, approximate)',
          'When: ' + new Date().toUTCString(),
          'Device: ' + header(req, 'user-agent').slice(0, 200),
          '',
          'The chat does not ask for an email, so you cannot reply to this message.'
        ].join('\n')
      })
    });
  } catch (e) {
    console.error('say-hi: Resend unreachable', String(e));
    return res.status(502).json({ ok: false });
  }
  if (!r.ok) {
    console.error('say-hi: Resend failed', r.status, (await r.text()).slice(0, 300));
    return res.status(502).json({ ok: false });
  }
  return res.status(200).json({ ok: true });
};
