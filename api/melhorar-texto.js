// Vercel Serverless Function: melhora um texto de orçamento (português de Portugal) com a API da Anthropic.
// Usa ANTHROPIC_API_KEY (obrigatória), SUPABASE_URL e SUPABASE_ANON_KEY (recomendadas). TXT_MODEL (opcional) — por omissão claude-haiku-5-5.

async function userOk(token) {
  const url = process.env.SUPABASE_URL, key = process.env.SUPABASE_ANON_KEY;
  if (!url || !key) return true;
  if (!token) return false;
  try { const r = await fetch(url.replace(/\/$/, '') + '/auth/v1/user', { headers: { Authorization: 'Bearer ' + token, apikey: key } }); return r.ok; } catch (e) { return false; }
}

const PROMPT = (tipo, ctx) => `És orçamentista de uma empresa de remodelações e construção em Portugal (HC Design & Construções).
Melhora o texto abaixo para ir num orçamento enviado ao cliente.
Regras:
- Português de Portugal, claro, profissional e técnico, sem erros ortográficos.
- Mantém TODA a informação, medidas, marcas, quantidades e materiais que lá estão. Não inventes medidas, marcas, preços nem trabalhos novos.
- ${tipo === 'item' ? 'É a descrição de um trabalho do orçamento: começa com a ação (ex.: "Fornecimento e aplicação de…", "Execução de…", "Demolição de…") e, quando fizer sentido, termina com "incluindo todos os materiais e trabalhos necessários".' : 'É a descrição geral da obra: um ou dois parágrafos curtos e simples.'}
- Não uses listas, títulos, aspas nem markdown. Não escrevas preços.
${ctx ? 'Contexto: ' + ctx + '\n' : ''}Responde APENAS com o texto melhorado, sem mais nada.`;

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ erro: 'Método não permitido' });
  if (!process.env.ANTHROPIC_API_KEY) return res.status(500).json({ erro: 'Falta a variável ANTHROPIC_API_KEY no Vercel.' });
  const token = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  if (!(await userOk(token))) return res.status(401).json({ erro: 'Sessão inválida. Entra de novo na app.' });
  const { texto, tipo, ctx } = req.body || {};
  const t = String(texto || '').trim();
  if (t.length < 3) return res.status(400).json({ erro: 'Escreve primeiro algum texto.' });
  try {
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'x-api-key': String(process.env.ANTHROPIC_API_KEY||'').replace(/^\s*ANTHROPIC_API_KEY\s*=\s*/,'').replace(/^[\s"']+|[\s"']+$/g,''), 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
      body: JSON.stringify({ model: process.env.TXT_MODEL || 'claude-haiku-5-5', max_tokens: 1200,
        messages: [{ role: 'user', content: PROMPT(tipo === 'obra' ? 'obra' : 'item', String(ctx || '').slice(0, 300)) + '\n\nTexto:\n' + t.slice(0, 4000) }] })
    });
    const j = await r.json();
    if (!r.ok) return res.status(502).json({ erro: (j && j.error && j.error.message) || 'Erro na API' });
    const out = (j.content || []).filter(c => c.type === 'text').map(c => c.text).join('').trim().replace(/^["“]|["”]$/g, '');
    if (!out) return res.status(502).json({ erro: 'Sem resposta.' });
    return res.status(200).json({ texto: out });
  } catch (e) {
    return res.status(500).json({ erro: 'Não foi possível melhorar o texto: ' + (e && e.message) });
  }
};
