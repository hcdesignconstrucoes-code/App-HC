// Permite que o site da Morada (domínio próprio) use estas funções.
const ORIGENS = ['https://morada-interiores.netlify.app', 'https://app-hc-three.vercel.app'];
module.exports = function cors(req, res) {
  const o = req.headers.origin;
  if (o && (ORIGENS.includes(o) || /^https:\/\/[a-z0-9-]+--morada-interiores\.netlify\.app$/.test(o))) {
    res.setHeader('Access-Control-Allow-Origin', o); res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Methods', 'POST, GET, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'content-type, authorization');
    res.setHeader('Access-Control-Max-Age', '86400');
  }
  if (req.method === 'OPTIONS') { res.status(204).end(); return true; }
  return false;
};
