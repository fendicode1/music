// Vercel Serverless Function: meneruskan permintaan AI dari browser ke server AI.
// Kunci API tersimpan di server (tidak terlihat di browser) dan tidak terkena blokir CORS.
// Disarankan: isi Environment Variables di Vercel -> AI_API_KEY dan AI_BASE_URL.
const BASE = process.env.AI_BASE_URL || 'https://bansos.gratis/v1';
const KEY = process.env.AI_API_KEY || 'sk-fCPypA4MhMjIm7YcWTDU8f5hdBmOTQ6a2hkImDXYiWX0PN4H';
const MODELS = ['claude-fable-5.2', 'gpt-6.2-astra', 'glm-5.4', 'kimi-k3.1-pro', 'qwen4-max', 'deepseek-v4.1-flash-1017'];

module.exports = async (req, res) => {
  res.setHeader('Content-Type', 'application/json');
  if (req.method !== 'POST') return res.status(405).send(JSON.stringify({ error: { message: 'Method not allowed' } }));
  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
    const model = MODELS.includes(body.model) ? body.model : MODELS[0];
    const messages = Array.isArray(body.messages) ? body.messages.slice(0, 6).map(m => ({
      role: ['system', 'user', 'assistant'].includes(m.role) ? m.role : 'user',
      content: String(m.content || '').slice(0, 3000)
    })) : [];
    if (!messages.length) return res.status(400).send(JSON.stringify({ error: { message: 'Pesan kosong' } }));
    const r = await fetch(BASE + '/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + KEY },
      body: JSON.stringify({ model, messages, temperature: typeof body.temperature === 'number' ? body.temperature : 0.7 })
    });
    const text = await r.text();
    res.status(r.status).send(text);
  } catch (e) {
    res.status(502).send(JSON.stringify({ error: { message: 'Server AI tidak bisa dihubungi: ' + e.message } }));
  }
};
