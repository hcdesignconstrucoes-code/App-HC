// Devolve as ligações aos fornecedores só a quem tem sessão e é dono dos dados da app.
const LINKS = require('./_mob-links.js');
module.exports = async (req, res) => {
  if (require('./_cors.js')(req, res)) return;
  res.setHeader('Cache-Control', 'no-store');
  const url = (process.env.SUPABASE_URL || '').replace(/\/$/, ''), key = process.env.SUPABASE_ANON_KEY;
  const token = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  if (!url || !key || !token) return res.status(401).json({ erro: 'sem sessão' });
  try {
    const r = await fetch(url + '/rest/v1/app_data?select=key&key=eq.mobcat-hc1&limit=1', { headers: { Authorization: 'Bearer ' + token, apikey: key } });
    const j = r.ok ? await r.json() : [];
    if (!Array.isArray(j) || !j.length) return res.status(403).json({ erro: 'sem acesso' });
    return res.status(200).json({ links: LINKS });
  } catch (e) { return res.status(500).json({ erro: 'falhou' }); }
};
