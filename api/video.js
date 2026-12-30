const BASE = 'https://apihub.agnes-ai.com';
const MODEL = 'agnes-video-2.5-flash';

export default async function handler(req, res) {
  const key = process.env.AGNES_API_KEY;
  if (!key) return res.status(500).json({ error: 'AGNES_API_KEY is not set in Vercel.' });
  const pass = process.env.SITE_PASSWORD;
  if (pass && req.headers['x-site-password'] !== pass) return res.status(401).json({ error: 'Wrong password.' });
  const headers = { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' };
  try {
    let r;
    if (req.method === 'POST') {
      const prompt = String(req.body?.prompt || '').slice(0, 2000);
      if (!prompt) return res.status(400).json({ error: 'Type a story first.' });
      r = await fetch(`${BASE}/v1/videos`, { method: 'POST', headers, body: JSON.stringify({
        model: MODEL, prompt, seconds: '10', mode: 'text', size: '720P', aspect_ratio: '9:16' }) });
    } else {
      const q = new URLSearchParams({ video_id: String(req.query.id || ''), model_name: MODEL });
      r = await fetch(`${BASE}/agnesapi?${q}`, { headers });
    }
    const data = await r.json().catch(() => ({}));
    res.status(r.status).json(data);
  } catch {
    res.status(502).json({ error: 'Could not reach Agnes.' });
  }
}
