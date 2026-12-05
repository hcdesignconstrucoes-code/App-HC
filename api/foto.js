// Morada — fotografia realista a partir da imagem 3D do projeto (Google Gemini, "Nano Banana").
// A IA recebe a imagem 3D da divisão e só a torna fotográfica: não muda nada de sítio.
// Variáveis na Vercel: GEMINI_API_KEY (obrigatória), GEMINI_IMAGE_MODEL (opcional).
const VEZES = new Map();
function limite(req) {
  const ip = String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || '?').split(',')[0].trim(), agora = Date.now();
  const L = (VEZES.get(ip) || []).filter(t => agora - t < 3600e3);
  if (L.length >= 8) { VEZES.set(ip, L); return false; }
  L.push(agora); VEZES.set(ip, L); if (VEZES.size > 5000) VEZES.clear(); return true;
}

const prompt = (o) => `This image is a 3D render of a room designed by an interior designer for a client (${o.tipo || 'room'}, style: ${o.estilo || 'contemporary'}).
Turn it into a photorealistic interior photograph, as if shot by a professional interior photographer: full-frame camera, natural daylight coming through the windows, soft realistic shadows, real materials (fabric weave, wood grain, ceramic, linen, plants), subtle imperfections.
STRICT RULES — the photo must match the project exactly:
- Keep exactly the same camera position, angle, lens and framing.
- Keep every wall, window, door, built-in element, floor and wall finish exactly where and how it is (same colours and patterns).
- Keep every piece of furniture, rug, plant, lamp, artwork, curtain, cushion and decorative object in exactly the same position, size, shape, orientation and colour.
- Do NOT add, remove, replace or move any object. Do not add people, text or logos.
- Only improve realism: materials, textures, lighting, reflections and depth.
${o.notas ? 'Design notes: ' + String(o.notas).slice(0, 600) : ''}`;

module.exports = async (req, res) => {
  if (require('./_cors.js')(req, res)) return;
  if (req.method !== 'POST') return res.status(405).json({ erro: 'Método não permitido' });
  const key = process.env.GEMINI_API_KEY;
  if (!key) return res.status(503).json({ erro: 'A fotografia realista ainda não está ativa.' });
  if (!limite(req)) return res.status(429).json({ erro: 'Já pediu várias fotografias na última hora. Tente mais tarde.' });
  let b = req.body; if (typeof b === 'string') { try { b = JSON.parse(b); } catch (e) { b = {}; } }
  const img = String((b && b.imagem) || '').replace(/^data:image\/\w+;base64,/, '');
  if (!img || img.length > 4.2e6) return res.status(400).json({ erro: 'Imagem em falta ou demasiado grande.' });
  const modelos = [process.env.GEMINI_IMAGE_MODEL, 'gemini-2.5-flash-image', 'gemini-3.1-flash-image-preview'].filter(Boolean);
  let ultimo = '';
  for (const m of modelos) {
    try {
      const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(m) + ':generateContent', {
        method: 'POST', headers: { 'content-type': 'application/json', 'x-goog-api-key': key },
        body: JSON.stringify({ contents: [{ parts: [{ text: prompt(b) }, { inline_data: { mime_type: 'image/jpeg', data: img } }] }], generationConfig: { responseModalities: ['IMAGE'] } })
      });
      const j = await r.json().catch(() => ({}));
      if (r.status === 404) { ultimo = 'modelo ' + m + ' não existe'; continue; }
      if (!r.ok) { ultimo = (j.error && j.error.message) || ('erro ' + r.status); if (r.status === 400 || r.status === 403 || r.status === 429) break; continue; }
      const parts = (((j.candidates || [])[0] || {}).content || {}).parts || [];
      const p = parts.find(x => x.inlineData || x.inline_data);
      if (p) { const d = p.inlineData || p.inline_data; return res.status(200).json({ imagem: 'data:' + (d.mimeType || d.mime_type || 'image/png') + ';base64,' + d.data, modelo: m }); }
      ultimo = 'sem imagem na resposta';
    } catch (e) { ultimo = String(e && e.message || e); }
  }
  console.error('foto', ultimo);
  return res.status(502).json({ erro: 'Não foi possível criar a fotografia agora. Tente outra vez daqui a pouco.' });
};
