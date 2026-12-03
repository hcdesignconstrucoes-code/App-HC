// Vercel Serverless Function: lê a planta de uma casa (imagens das páginas do projeto) e devolve as divisões em JSON.
// Página pública (mobilia.html) — não exige sessão. Usa ANTHROPIC_API_KEY (obrigatória).
// MOB_MODEL (opcional) — por omissão claude-sonnet-5-5.

const TIPOS = ['sala', 'sala_cozinha', 'cozinha', 'quarto_casal', 'quarto', 'escritorio', 'wc', 'hall', 'lavandaria', 'varanda', 'outro'];

const prompt = (notas) => `És arquiteto de interiores numa empresa de remodelações em Portugal.
Estas imagens são páginas do projeto / planta de uma casa. Identifica cada divisão e as suas medidas interiores.
Responde APENAS com um objeto JSON, sem texto à volta:
{
 "casa": "descrição curta (ex.: Apartamento T2, 85 m²) ou null",
 "divisoes": [
  { "nome": "nome como está na planta (ex.: Sala, Quarto 1, Suite, Cozinha, I.S.)",
    "tipo": um destes: ${TIPOS.join(', ')},
    "largura": medida horizontal interior em metros, tal como a divisão aparece na planta,
    "comprimento": medida vertical interior em metros, tal como aparece na planta,
    "portas": [ { "parede": "cima" | "baixo" | "esq" | "dir", "inicio": distância em metros desde o canto superior esquerdo da divisão ao longo dessa parede, "largura": largura da porta em metros } ],
    "janelas": [ { "parede": "cima" | "baixo" | "esq" | "dir", "inicio": metros, "largura": metros } ] } ],
 "notas": "dúvidas importantes ou null"
}
Regras:
- Usa as cotas escritas na planta; se não houver, estima pela escala ou pelo tamanho de portas (≈0,80 m) e camas desenhadas.
- Para divisões em L ou irregulares, dá o retângulo principal utilizável.
- "quarto_casal" para a suite ou o maior quarto; "quarto" para os outros quartos. "varanda" para varandas, terraços e marquises. "hall" para entradas e corredores. "sala_cozinha" quando sala e cozinha estão no mesmo espaço aberto.
- "parede" e "inicio": "cima"/"baixo" medem da esquerda para a direita; "esq"/"dir" medem de cima para baixo.
- Inclui corredores, I.S. e varandas mas com o tipo certo.
- Números com ponto decimal. Se as imagens não forem uma planta de casa, devolve {"erro":"não parece uma planta"}.
${notas ? 'Informação dada pelo cliente: ' + notas : ''}`;

// limite simples por IP (por instância): 5 plantas por hora
const VEZES = new Map();
function limite(req) {
  const ip = String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || '?').split(',')[0].trim(), agora = Date.now();
  const L = (VEZES.get(ip) || []).filter(t => agora - t < 3600e3);
  if (L.length >= 5) { VEZES.set(ip, L); return false; }
  L.push(agora); VEZES.set(ip, L);
  if (VEZES.size > 5000) VEZES.clear();
  return true;
}
module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ erro: 'Método não permitido' });
  if (!limite(req)) return res.status(429).json({ erro: 'Já analisou várias plantas na última hora. Tente mais tarde ou contacte-nos: +351 938 584 134.' });
  if (!process.env.ANTHROPIC_API_KEY) return res.status(500).json({ erro: 'Serviço ainda não configurado.' });
  const { imagens, notas } = req.body || {};
  if (!Array.isArray(imagens) || !imagens.length) return res.status(400).json({ erro: 'Envie pelo menos uma imagem da planta.' });
  const L = imagens.slice(0, 4).filter(s => typeof s === 'string' && s.length < 2_800_000 && /^[A-Za-z0-9+/=]+$/.test(s.slice(0, 200)));
  if (!L.length) return res.status(400).json({ erro: 'Imagens inválidas.' });
  const blocks = L.map(d => ({ type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: d } }));
  try {
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'x-api-key': process.env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
      body: JSON.stringify({ model: process.env.MOB_MODEL || 'claude-sonnet-5-5', max_tokens: 6000, messages: [{ role: 'user', content: [...blocks, { type: 'text', text: prompt(String(notas || '').slice(0, 600)) }] }] })
    });
    const j = await r.json();
    if (!r.ok) return res.status(502).json({ erro: (j && j.error && j.error.message) || 'Erro na análise' });
    const txt = (j.content || []).filter(c => c.type === 'text').map(c => c.text).join('');
    const m = txt.match(/\{[\s\S]*\}/);
    if (!m) return res.status(502).json({ erro: 'Não foi possível ler a planta.' });
    let out; try { out = JSON.parse(m[0]); } catch (e) { return res.status(502).json({ erro: 'Não foi possível ler a planta.' }); }
    if (out.erro) return res.status(200).json(out);
    const n = v => { const x = parseFloat(String(v).replace(',', '.')); return isFinite(x) ? Math.round(x * 100) / 100 : 0; };
    const P = ['cima', 'baixo', 'esq', 'dir'];
    const vaos = a => (Array.isArray(a) ? a : []).slice(0, 8).map(p => ({ parede: P.includes(p && p.parede) ? p.parede : 'baixo', inicio: n(p && p.inicio), largura: n(p && p.largura) || 0.8 }));
    out.divisoes = (Array.isArray(out.divisoes) ? out.divisoes : []).slice(0, 20).map(d => ({
      nome: String(d.nome || 'Divisão').slice(0, 40), tipo: TIPOS.includes(d.tipo) ? d.tipo : 'outro',
      largura: Math.min(30, n(d.largura)), comprimento: Math.min(30, n(d.comprimento)), portas: vaos(d.portas), janelas: vaos(d.janelas)
    })).filter(d => d.largura > 0.5 && d.comprimento > 0.5);
    return res.status(200).json(out);
  } catch (e) {
    return res.status(500).json({ erro: 'Não foi possível ler a planta: ' + (e && e.message) });
  }
};
