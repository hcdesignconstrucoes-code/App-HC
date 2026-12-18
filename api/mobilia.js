// Vercel Serverless Function: lê a planta de uma casa e devolve as divisões em JSON (medidas em metros).
// Página pública (mobilia.html) — não exige sessão. Usa ANTHROPIC_API_KEY (obrigatória).
// Fases:
//   fase "zonas"  — imagens das folhas inteiras (baixa resolução) → onde está desenhada cada planta, escala e piso.
//   fase "planta" — planta recortada com grelha de coordenadas + ampliações → divisões com forma real, portas,
//                   janelas, tomadas, TV, rede, móveis fixos, convertidas para metros.
//   sem fase      — modo antigo (só retângulos), para compatibilidade.
// MOB_MODEL (opcional) — modelo para ler a planta (por omissão claude-opus-5-5). MOB_MODEL_RAPIDO — para as zonas.

const TIPOS = ['sala', 'sala_cozinha', 'estudio', 'cozinha', 'quarto_casal', 'quarto', 'escritorio', 'wc', 'hall', 'lavandaria', 'varanda', 'outro'];
const PONTOS = ['tv', 'rede', 'tomada', 'tomada_alta', 'tomada_bancada', 'luz_parede', 'luz_leitura', 'ac', 'radiador'];
const FIXOS = ['bancada', 'ilha', 'roupeiro', 'armario', 'estante', 'lareira', 'escada', 'pilar', 'courette', 'sanitario', 'duche', 'banheira', 'lavatorio', 'electrodomestico', 'outro'];
const ALTOS = { roupeiro: 1, armario: 1, pilar: 1, courette: 1, electrodomestico: 1 };

// ---------- prompts ----------
const promptZonas = (n) => `Estas ${n} imagens são folhas de um projeto de uma casa (podem ter legendas, carimbos e quadros à volta).
Para cada folha, encontra cada planta de piso desenhada (o desenho das paredes da casa vista de cima). Ignora legendas, quadros, carimbos, cortes, alçados e pormenores.
Responde APENAS com JSON:
{"zonas":[{"img": índice da imagem a começar em 0,
  "caixa": [x0,y0,x1,y1] retângulo que contém TODA a planta desse piso, com folga, em milésimos da largura (x) e da altura (y) da imagem (0 a 1000),
  "piso": "nome do piso se estiver escrito (ex.: Piso 1, R/C) ou null",
  "escala": "escala escrita na folha, ex. 1:50, ou null",
  "area_m2": área desse piso se estiver escrita, ou null,
  "legenda": [x0,y0,x1,y1] retângulo da legenda dos símbolos (tomadas, TV, rede, iluminação…) se existir na folha, ou null}]}
Se uma imagem não tiver nenhuma planta de piso, não a incluas. Se nenhuma tiver, devolve {"zonas":[]}.`;

const promptPlanta = (meta, notas) => `És arquiteto de interiores numa empresa de remodelações em Portugal. Vais ler a planta de um piso de uma casa com o máximo cuidado, como se fosses tu a medir a obra.

IMAGENS
- A 1.ª imagem é a planta inteira com uma grelha de coordenadas por cima: x de 0 a ${meta.W} para a direita, y de 0 a ${meta.H} para baixo. Linhas finas a cada 25 unidades, mais escuras e numeradas a cada 100.
- As imagens seguintes são ampliações de partes da mesma planta, com a MESMA grelha e os MESMOS números. Usa-as para ler textos, cotas e símbolos pequenos e para acertar posições. Todas as coordenadas que deres são nesta grelha.${meta.legenda ? '\n- A ÚLTIMA imagem é a legenda da folha (sem grelha): usa-a para saber exatamente o que é cada símbolo e cada código (ex.: TV, Rede, tomada baixa, tomada existente).' : ''}
${meta.escala ? '- Escala indicada na folha: ' + meta.escala + '.' : ''}${meta.piso ? '\n- Piso: ' + meta.piso + '.' : ''}

O QUE TENS DE IDENTIFICAR (percorre a planta divisão a divisão e inclui TODAS as divisões do piso, mesmo as pequenas)
1. Paredes: traço grosso, a cinzento ou preenchido. O contorno de cada divisão é a FACE INTERIOR das paredes que a fecham.
2. Divisões: o nome escrito, se existir. Se não houver nomes, deduz pelo que está desenhado: cozinha (bancadas, placa, frigorífico, forno), I.S./WC (sanita, lavatório, duche, banheira), quarto (cama ou roupeiro, espaço fechado com porta), sala (maior espaço social, lareira, sofá), hall/corredor (espaço de passagem com portas para outras divisões), lavandaria (máquinas), escada.
   Cozinha aberta para a sala sem parede entre elas = uma só divisão "sala_cozinha".
   Casa T0 / estúdio (cama, sala e cozinha no mesmo espaço, sem paredes entre eles) = uma só divisão "estudio".
3. Forma real: se a divisão não for retangular (em L, com recortes, pilares a entrar, courettes), dá o polígono com todos os cantos. Só ângulos retos quando as paredes forem retas.
4. Portas: o vão na parede (onde está o arco de abertura ou a folha). "abre": dentro (o arco está dentro desta divisão), fora, correr, ou vao (passagem sem porta).
5. Janelas e portas de varanda: traços finos paralelos na espessura da parede exterior.
6. Pontos elétricos e de comunicações (lê a legenda da folha, se houver, para saber o que cada símbolo é): TV, rede/dados/internet, tomadas baixas, tomadas altas, tomadas de bancada, apliques de parede, luz de leitura (cabeceira), ar condicionado, radiadores/toalheiros. Dá a posição de cada um — são muito importantes para saber onde vai a TV, a cama e a secretária.
7. Coisas fixas que ocupam o chão: bancadas e ilha de cozinha, roupeiros e armários embutidos, lareira, escadas, pilares, courettes, sanitários, base de duche, banheira, lavatório, eletrodomésticos.
8. Cotas escritas (números de medidas com linhas de cota): servem para calibrar a escala. Se o cliente indicar uma medida (ver no fim), põe-na também em "cotas" com os extremos da parede a que corresponde.

RESPONDE APENAS COM JSON (sem texto à volta):
{
 "escala": "escala escrita, ex. 1:50, ou null",
 "area_total_m2": área do piso se estiver escrita, ou null,
 "cotas": [ {"a":[x,y], "b":[x,y], "metros": valor} ],
 "divisoes": [ {
   "nome": "nome escrito ou deduzido (ex.: Sala, Cozinha, Quarto 1, Suite, I.S. 1, Hall)",
   "tipo": um de ${TIPOS.join(', ')},
   "poligono": [[x,y], ...],
   "largura_m": n, "comprimento_m": n,
   "portas": [ {"a":[x,y], "b":[x,y], "abre": "dentro|fora|correr|vao"} ],
   "janelas": [ {"a":[x,y], "b":[x,y], "porta": true|false} ],
   "pontos": [ {"x":n, "y":n, "tipo": um de ${PONTOS.join(', ')}} ],
   "fixos": [ {"x0":n, "y0":n, "x1":n, "y1":n, "tipo": um de ${FIXOS.join(', ')}} ]
 } ],
 "notas": "dúvidas importantes ou null"
}
SOBRE OS CAMPOS
- poligono: face interior das paredes, sentido horário, 4 pontos se for retangular.
- largura_m e comprimento_m: a tua estimativa em metros do retângulo que envolve o polígono (largura ao longo de x).
- portas e janelas: a e b são os extremos do vão, sobre a linha da parede. porta true = porta-janela ou porta de varanda.
- cotas: até 8 cotas escritas na planta, com os dois extremos do que medem.
- JSON válido: números com ponto decimal (12.5, nunca 12,5), sem comentários, sem vírgulas a mais.
REGRAS
- "quarto_casal" para a suite ou o maior quarto; "quarto" para os outros. "varanda" para varandas, terraços e marquises. "hall" para entradas e corredores.
- Inclui todas as divisões (também I.S., corredores, varandas e lavandaria), cada uma com o tipo certo. A escada não é divisão: põe-na como fixo "escada" da divisão onde está.
- Os pontos e os fixos pertencem à divisão onde estão desenhados. Pontos encostados a uma parede: coordenadas sobre essa parede.
- Coordenadas com 1 casa decimal no máximo. Sê preciso: confirma cada canto nas ampliações.
- Se as imagens não forem uma planta de casa, devolve {"erro":"não parece uma planta"}.
${notas ? 'Informação dada pelo cliente: ' + notas : ''}`;

const promptEstilo = (nt) => `Estas fotos mostram uma casa (como está agora, ou como o cliente quer que fique: render ou inspiração).${nt ? '\nO cliente escreveu o que quer: ' + nt + '\nDá prioridade ao que o cliente escreveu; as fotos da casa atual servem para perceber o espaço e a luz.' : ''}
Identifica o estilo de decoração e o que deve orientar a escolha dos móveis. Responde APENAS com JSON:
{"estilo": "nome curto em português (ex.: Japandi, Nórdico, Moderno minimalista, Industrial, Clássico, Rústico, Mediterrânico, Boho, Contemporâneo)",
 "resumo": "uma frase sobre o ambiente",
 "cores": ["#rrggbb", ...] (3 a 6 cores principais dos móveis e têxteis, não das paredes),
 "madeira": "clara" | "media" | "escura" | "nenhuma",
 "metal": "preto" | "dourado" | "inox" | "nenhum",
 "tecidos": palavras de: boucle, linho, algodao, veludo, chenille, pele, juta, la,
 "materiais": outras palavras úteis (ex.: carvalho, nogueira, rattan, vime, marmore, travertino, vidro, cimento, lacado),
 "formas": palavras de: curvas, retas, redondas, baixas, pernas_finas, macicas,
 "evitar": palavras de materiais ou estilos que não combinam,
 "design": decisões de designer de interiores para toda a casa:
   {"parede": "#rrggbb" cor base das paredes (tons suaves e quentes, nunca branco puro frio), "parede_nome": "nome comercial simples da cor",
    "destaque": {"tipo": "papel" | "tinta" | "ripado" | "nenhum", "padrao": "liso" | "riscas" | "folhagem" | "tijolo" | "boiserie" | "cal" | "ripado", "cor": "#rrggbb", "nome": "descrição curta do acabamento"},
    "plantas": até 3 de: oliveira, kentia, bonsai, ficus, monstera, pothos, strelitzia, sansevieria, cato, orquidea (as que combinam com o estilo),
    "arte": "linha" | "abstrato" | "geometrico" | "botanico" | "paisagem" | "fotografia"}}
Pensa como uma designer de interiores com muitos anos de experiência: regra 60/30/10 nas cores, uma única parede de destaque por divisão, materiais coerentes com o estilo, tons que funcionam com luz natural portuguesa.
Se as fotos não mostrarem uma casa, devolve {"erro":"não parece uma casa"}.`;


const promptFotos = (m, notas) => `És uma designer de interiores e medidora de obra com muitos anos de experiência em Portugal.
As fotos que recebes são TODAS da MESMA divisão (${m.tipo || 'divisão'}${m.nome ? ', "' + m.nome + '"' : ''}), tiradas pelo cliente com o telemóvel a partir de pontos e direções DIFERENTES. Não há planta. Tens de reconstruir a planta desta divisão vista de cima, em METROS, fiel ao que se vê.
${m.medidas ? 'MEDIDAS DADAS PELO CLIENTE (usa-as exatamente): ' + m.medidas : 'O cliente não deu medidas: estima-as pelas referências.'}
${m.descricao ? 'Descrição do cliente: ' + m.descricao : ''}
${notas ? 'O que o cliente quer para a casa: ' + notas : ''}

MÉTODO (segue por esta ordem, no campo "vistas" e "ligacoes"):
1. Para CADA foto, diz de onde parece ter sido tirada (canto/parede) e para onde aponta, e lista o que se vê à frente, à esquerda e à direita (janelas, portas, cozinha, roupeiros, nichos, AC, tomadas, radiadores, pilares, recantos).
2. Liga as fotos entre si pelos elementos que aparecem em mais do que uma (ex.: o mesmo nicho, a mesma ponta da cozinha, a mesma porta). Assim descobres como as paredes se encadeiam à volta da divisão.
3. Só depois desenha a planta: forma (retângulo, ou retângulo com recantos/corredor), medidas, e posição de cada elemento.

MEDIR (fotos de telemóvel muitas vezes em grande angular 0,5× — exageram a profundidade e encurtam as laterais; não confies na perspetiva, conta peças com medida conhecida):
- Módulos de cozinha: 60 cm de largura cada (há de 30, 40, 45, 80 e 90 cm); coluna de forno/micro-ondas 60 cm; placa 60 cm; frigorífico encastrado 60 cm; bancada 60 cm de fundo, 90 cm de altura. CONTA os módulos para medir a parede da cozinha.
- Porta interior 80 cm (de entrada 90 cm) × 2,00–2,10 m; pé-direito 2,50–2,70 m; roupeiros 55–60 cm de fundo e portas de 45–60 cm cada; tomadas 8 cm a 30 cm do chão; interruptores a 1,10 m; unidade de AC ~80–90 cm; tábuas de soalho vinílico ~18–22 cm de largura; janela de correr comum 1,20–2,00 m.
- Se o cliente der uma medida, escala tudo a partir dela.

CONVENÇÃO (obrigatória, independente da ordem das fotos):
- Parede "cima" = a parede com a JANELA PRINCIPAL (a maior). Se não houver janela, "cima" = a parede oposta à porta de entrada.
- Vista de dentro, de costas para a parede "baixo" e a olhar para a "cima": "esq" à esquerda e "dir" à direita.
- x vai da parede "esq" (x=0) até à "dir" (x=largura); y vai da parede "cima" (y=0) até à "baixo" (y=comprimento).
- Se a divisão não for um retângulo simples (ex.: corredor de entrada estreito, coluna, recanto), usa o retângulo que a contém em "largura"×"comprimento" e marca em "fora" as zonas desse retângulo que NÃO pertencem à divisão (paredes de outras divisões, casa de banho ao lado do corredor…).

REGRAS DE COERÊNCIA (verifica antes de responder):
- A cozinha (bancada + colunas) é um fixo ENCOSTADO a uma parede, com 60 cm de fundo. Nunca fica dentro de uma zona "fora" e nunca tem uma zona "fora" à frente dela (à frente da bancada é sempre espaço livre da divisão).
- As zonas "fora" juntas não passam de 30% da área do retângulo; só existem se as fotos mostrarem claramente paredes a recortar a divisão.
- A cozinha linear fica ao longo da parede onde a viste nas fotos; se numa foto a janela grande e a cozinha aparecem lado a lado na mesma vista, estão em paredes vizinhas (perpendiculares), não opostas.
- Cada janela, porta, nicho e roupeiro que puseres tem de aparecer em pelo menos uma foto. Não inventes elementos.
- A soma das larguras dos elementos numa parede não pode passar o comprimento dessa parede.
- O corredor de entrada (se existir) tem pelo menos 0,9 m de largura e a porta de entrada fica no fundo dele.

Responde APENAS com JSON:
{"vistas": [{"foto": 1, "de_onde": "...", "aponta_para": "...", "ve": "..."}],
 "ligacoes": "como as fotos se ligam (elementos em comum)",
 "resumo": "2 a 3 frases simples, para o cliente confirmar, a descrever a divisão como a percebeste (forma, medidas aproximadas, onde está a janela, a porta, a cozinha, os roupeiros…)",
 "nome": "nome curto",
 "tipo": "sala" | "sala_cozinha" | "estudio" (T0: cama, sala e cozinha no mesmo espaço) | "cozinha" | "quarto_casal" | "quarto" | "escritorio" | "hall" | "varanda" | "wc" | "lavandaria" | "outro",
 "largura": m, "comprimento": m,
 "confianca": "alta" | "media" | "baixa",
 "como_medi": "uma frase: que referências usaste",
 "fora": [{"x0": m, "y0": m, "x1": m, "y1": m}],
 "portas": [{"parede": "cima|baixo|esq|dir", "inicio": m, "largura": m, "abre": "dentro" | "fora" | "correr" | "vao"}],
 "janelas": [{"parede": ..., "inicio": m, "largura": m, "porta": true se for porta de varanda/janela até ao chão}],
 "pontos": [{"x": m, "y": m, "tipo": "tv" | "tomada" | "rede" | "radiador" | "ac" | "luz_parede"}],
 "fixos": [{"x0": m, "y0": m, "x1": m, "y1": m, "tipo": "bancada" | "ilha" | "roupeiro" | "armario" | "estante" | "lareira" | "pilar" | "electrodomestico" | "sanitario" | "duche" | "banheira" | "lavatorio" | "outro"}],
 "estilo_visto": "estilo/ambiente atual em poucas palavras"}
"inicio" mede-se ao longo da parede: nas paredes cima/baixo a partir da esquerda (x), nas esq/dir a partir de cima (y).
Fixos são só coisas que NÃO se mudam: cozinha (bancada + colunas), roupeiros embutidos, nichos/estantes de pladur, lareiras, sanitários. Móveis soltos NÃO contam: vamos propor mobília nova.
Se as fotos não mostrarem o interior de uma casa, devolve {"erro":"não parece uma divisão de uma casa"}.`;

function limpaDivFoto(o, m) {
  const n = v => { const x = parseFloat(String(v).replace(',', '.')); return isFinite(x) ? Math.round(x * 100) / 100 : 0; };
  const TIP = ['sala', 'sala_cozinha', 'estudio', 'cozinha', 'quarto_casal', 'quarto', 'escritorio', 'hall', 'varanda', 'wc', 'lavandaria', 'outro'];
  let L = n(o.largura), C = n(o.comprimento);
  if (!(L >= 1 && L <= 20) || !(C >= 1 && C <= 20)) { L = L >= 1 && L <= 20 ? L : 3.5; C = C >= 1 && C <= 20 ? C : 3.5; }
  const PAR = ['cima', 'baixo', 'esq', 'dir'], comp = p => (p === 'cima' || p === 'baixo') ? L : C;
  const vao = v => { if (!v || !PAR.includes(v.parede)) return null; const len = comp(v.parede); let a = Math.max(0, Math.min(len - 0.3, n(v.inicio))), w = Math.max(0.3, Math.min(len - a, n(v.largura) || 0.8)); return { parede: v.parede, inicio: a, largura: Math.round(w * 100) / 100 }; };
  const portas = (Array.isArray(o.portas) ? o.portas : []).map(v => { const r = vao(v); if (r) r.abre = ['dentro', 'fora', 'correr', 'vao'].includes(v.abre) ? v.abre : 'dentro'; return r; }).filter(Boolean).slice(0, 4);
  const janelas = (Array.isArray(o.janelas) ? o.janelas : []).map(v => { const r = vao(v); if (r && v.porta) r.porta = true; return r; }).filter(Boolean).slice(0, 6);
  const pontos = (Array.isArray(o.pontos) ? o.pontos : []).filter(q => q && ['tv', 'tomada', 'rede', 'radiador', 'ac', 'luz_parede'].includes(q.tipo)).map(q => ({ x: Math.max(0, Math.min(L, n(q.x))), y: Math.max(0, Math.min(C, n(q.y))), tipo: q.tipo })).slice(0, 20);
  const fixos = (Array.isArray(o.fixos) ? o.fixos : []).map(f => { const x0 = Math.max(0, Math.min(n(f.x0), n(f.x1))), y0 = Math.max(0, Math.min(n(f.y0), n(f.y1))), x1 = Math.min(L, Math.max(n(f.x0), n(f.x1))), y1 = Math.min(C, Math.max(n(f.y0), n(f.y1))); return x1 - x0 > 0.1 && y1 - y0 > 0.1 ? { x: x0, y: y0, w: Math.round((x1 - x0) * 100) / 100, h: Math.round((y1 - y0) * 100) / 100, tipo: String(f.tipo || 'outro') } : null; }).filter(Boolean).slice(0, 10);
  if (!portas.length) portas.push({ parede: 'baixo', inicio: Math.max(0.1, L - 1.0), largura: 0.8, abre: 'dentro' });
  let fora = (Array.isArray(o.fora) ? o.fora : []).map(f => { const x0 = Math.max(0, Math.min(n(f.x0), n(f.x1))), y0 = Math.max(0, Math.min(n(f.y0), n(f.y1))), x1 = Math.min(L, Math.max(n(f.x0), n(f.x1))), y1 = Math.min(C, Math.max(n(f.y0), n(f.y1))); return x1 - x0 > 0.2 && y1 - y0 > 0.2 && (x1 - x0) * (y1 - y0) < L * C * 0.6 ? { x: x0, y: y0, w: Math.round((x1 - x0) * 100) / 100, h: Math.round((y1 - y0) * 100) / 100 } : null; }).filter(Boolean).slice(0, 4);
  // coerência: sem 'fora' em cima/à frente da cozinha e no máximo 30% da área
  const ovr = (a, b, mg) => a.x < b.x + b.w + mg && b.x < a.x + a.w + mg && a.y < b.y + b.h + mg && b.y < a.y + a.h + mg;
  fora = fora.filter(f => !fixos.some(x => (x.tipo === 'bancada' || x.tipo === 'ilha' || x.tipo === 'electrodomestico') && ovr(f, x, 0.5)));
  while (fora.length && fora.reduce((s, f) => s + f.w * f.h, 0) > L * C * 0.3) fora.sort((a, b) => a.w * a.h - b.w * b.h).pop();
  return { nome: String(o.nome || m.nome || 'Divisão').slice(0, 40), tipo: TIP.includes(o.tipo) ? o.tipo : (TIP.includes(m.tipo) ? m.tipo : 'outro'), largura: L, comprimento: C, area: Math.round((L * C) * 100) / 100,
    portas, janelas, pontos, fixos, fora, resumo: String(o.resumo || '').slice(0, 700), confianca: ['alta', 'media', 'baixa'].includes(o.confianca) ? o.confianca : 'baixa', como_medi: String(o.como_medi || '').slice(0, 220), estilo_visto: String(o.estilo_visto || '').slice(0, 80) };
}

const promptAntigo = (notas) => `És arquiteto de interiores numa empresa de remodelações em Portugal.
Estas imagens são páginas do projeto / planta de uma casa. Identifica cada divisão e as suas medidas interiores.
Responde APENAS com um objeto JSON, sem texto à volta:
{"casa":"descrição curta ou null","divisoes":[{"nome":"","tipo":um de ${TIPOS.join(', ')},"largura":m,"comprimento":m,
"portas":[{"parede":"cima|baixo|esq|dir","inicio":m,"largura":m}],"janelas":[{"parede":"cima|baixo|esq|dir","inicio":m,"largura":m}]}],"notas":null}
"inicio" mede-se a partir do canto superior esquerdo (cima/baixo: da esquerda para a direita; esq/dir: de cima para baixo).
${notas ? 'Informação dada pelo cliente: ' + notas : ''}`;

// ---------- limite por IP (por instância): 10 plantas por hora ----------
const VEZES = new Map();
function limite(req, conta) {
  const ip = String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || '?').split(',')[0].trim(), agora = Date.now();
  const L = (VEZES.get(ip) || []).filter(t => agora - t < 3600e3);
  if (L.length >= 10) { VEZES.set(ip, L); return false; }
  if (conta) L.push(agora);
  VEZES.set(ip, L);
  if (VEZES.size > 5000) VEZES.clear();
  return true;
}

// ---------- chamada ao modelo ----------
async function pergunta(model, blocks, texto, pensar, maxTok) {
  const corpo = { model, max_tokens: maxTok, messages: [{ role: 'user', content: [...blocks, { type: 'text', text: texto }] }] };
  if (pensar) corpo.thinking = { type: 'enabled', budget_tokens: pensar };
  let r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST', headers: { 'x-api-key': String(process.env.ANTHROPIC_API_KEY||'').replace(/^\s*ANTHROPIC_API_KEY\s*=\s*/,'').replace(/^[\s"']+|[\s"']+$/g,''), 'anthropic-version': '2023-06-01', 'content-type': 'application/json' }, body: JSON.stringify(corpo)
  });
  let j = await r.json();
  if (!r.ok && pensar && /thinking/i.test(JSON.stringify(j))) { delete corpo.thinking; corpo.max_tokens = Math.min(maxTok, 16000); r = await fetch('https://api.anthropic.com/v1/messages', { method: 'POST', headers: { 'x-api-key': String(process.env.ANTHROPIC_API_KEY||'').replace(/^\s*ANTHROPIC_API_KEY\s*=\s*/,'').replace(/^[\s"']+|[\s"']+$/g,''), 'anthropic-version': '2023-06-01', 'content-type': 'application/json' }, body: JSON.stringify(corpo) }); j = await r.json(); }
  if (!r.ok) throw new Error((j && j.error && j.error.message) || 'Erro na análise');
  const txt = (j.content || []).filter(c => c.type === 'text').map(c => c.text).join('');
  const r1 = lerJSON(txt);
  if (r1) return r1;
  // a resposta veio com JSON mal formado: pede só a correção (rápido e barato)
  const fx = await fetch('https://api.anthropic.com/v1/messages', { method: 'POST', headers: { 'x-api-key': String(process.env.ANTHROPIC_API_KEY||'').replace(/^\s*ANTHROPIC_API_KEY\s*=\s*/,'').replace(/^[\s"']+|[\s"']+$/g,''), 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
    body: JSON.stringify({ model: process.env.MOB_MODEL_RAPIDO || 'claude-sonnet-5-5', max_tokens: 16000, messages: [{ role: 'user', content: 'Corrige este JSON para ficar válido, sem mudar os dados. Responde só com o JSON corrigido.\n\n' + txt.slice(0, 120000) }] }) });
  const fj = await fx.json().catch(() => ({}));
  const r2 = lerJSON((fj.content || []).filter(c => c.type === 'text').map(c => c.text).join(''));
  if (r2) return r2;
  throw new Error('Não foi possível ler a planta. Tente outra vez.');
}
// lê o JSON da resposta e corrige os erros mais comuns (comentários, vírgulas a mais, decimais com vírgula)
function lerJSON(txt) {
  const a = txt.indexOf('{'), b = txt.lastIndexOf('}');
  if (a < 0 || b <= a) return null;
  let t = txt.slice(a, b + 1);
  const tenta = x => { try { return JSON.parse(x); } catch (e) { return null; } };
  let o = tenta(t); if (o) return o;
  t = t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:"\\])\/\/[^\n]*/g, '$1');
  t = t.replace(/,(\s*[\]}])/g, '$1');
  o = tenta(t); if (o) return o;
  t = t.replace(/(\[\s*-?\d+),(\d+)(\s*,\s*-?\d+),(\d+)(\s*\])/g, '$1.$2$3.$4$5').replace(/(:\s*-?\d+),(\d+)(\s*[,}])/g, '$1.$2$3');
  t = t.replace(/\bNaN\b|\bundefined\b/g, 'null').replace(/([{,]\s*)([A-Za-z_][\w]*)(\s*:)/g, '$1"$2"$3');
  return tenta(t);
}
const num = v => { const x = parseFloat(String(v).replace(',', '.')); return isFinite(x) ? x : NaN; };
const r2 = x => Math.round(x * 100) / 100;
const pt = p => Array.isArray(p) && p.length >= 2 && isFinite(num(p[0])) && isFinite(num(p[1])) ? [num(p[0]), num(p[1])] : null;

// ---------- geometria ----------
function areaPol(P) { let s = 0; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; s += a[0] * b[1] - b[0] * a[1]; } return Math.abs(s) / 2; }
function dentro(P, x, y) { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; }
// endireita o polígono: cantos quase alinhados passam a ter o mesmo x ou y (paredes direitas)
function endireita(P, tol) {
  P = P.slice(); const n = P.length;
  for (let k = 0; k < 2; k++) for (let i = 0; i < n; i++) {
    const a = P[i], b = P[(i + 1) % n];
    if (Math.abs(a[0] - b[0]) < tol && Math.abs(a[1] - b[1]) > tol) { const x = (a[0] + b[0]) / 2; P[i] = [x, a[1]]; P[(i + 1) % n] = [x, b[1]]; }
    else if (Math.abs(a[1] - b[1]) < tol && Math.abs(a[0] - b[0]) > tol) { const y = (a[1] + b[1]) / 2; P[i] = [a[0], y]; P[(i + 1) % n] = [b[0], y]; }
  }
  // tira pontos repetidos ou colineares
  const out = [];
  P.forEach((p, i) => { const a = P[(i - 1 + n) % n], b = P[(i + 1) % n]; if (Math.hypot(p[0] - a[0], p[1] - a[1]) < tol / 2) return; if ((Math.abs(a[0] - p[0]) < 1e-6 && Math.abs(b[0] - p[0]) < 1e-6) || (Math.abs(a[1] - p[1]) < 1e-6 && Math.abs(b[1] - p[1]) < 1e-6)) return; out.push(p); });
  return out.length >= 3 ? out : P;
}
// partes do retângulo envolvente que ficam fora do polígono (divisões em L, recortes)
function foraDe(P, L, C) {
  const xs = [...new Set(P.map(p => p[0]).concat([0, L]).map(r2))].sort((a, b) => a - b), ys = [...new Set(P.map(p => p[1]).concat([0, C]).map(r2))].sort((a, b) => a - b);
  const rows = [];
  for (let j = 0; j < ys.length - 1; j++) {
    let run = null; const row = [];
    for (let i = 0; i < xs.length - 1; i++) {
      const cx = (xs[i] + xs[i + 1]) / 2, cy = (ys[j] + ys[j + 1]) / 2, out = !dentro(P, cx, cy);
      if (out) { if (run) run.x1 = xs[i + 1]; else run = { x0: xs[i], x1: xs[i + 1] }; } else if (run) { row.push(run); run = null; }
    }
    if (run) row.push(run);
    rows.push(row.map(r => ({ x: r.x0, y: ys[j], w: r.x1 - r.x0, h: ys[j + 1] - ys[j] })));
  }
  // junta faixas iguais de linhas seguidas
  const res = [];
  rows.forEach(row => row.forEach(r => { const prev = res.find(q => Math.abs(q.x - r.x) < 1e-6 && Math.abs(q.w - r.w) < 1e-6 && Math.abs(q.y + q.h - r.y) < 1e-6); if (prev) prev.h += r.h; else res.push(Object.assign({}, r)); }));
  return res.filter(r => r.w * r.h > 0.04 && r.w > 0.05 && r.h > 0.05).map(r => ({ x: r2(r.x), y: r2(r.y), w: r2(r.w), h: r2(r.h) }));
}
// vão (segmento) → parede do retângulo envolvente + posição absoluta
function vao(a, b, L, C, larguraMin) {
  let x1 = a[0], y1 = a[1], x2 = b[0], y2 = b[1];
  const hor = Math.abs(x2 - x1) >= Math.abs(y2 - y1);
  if (hor) { const y = (y1 + y2) / 2; y1 = y2 = y; if (x2 < x1) [x1, x2] = [x2, x1]; } else { const x = (x1 + x2) / 2; x1 = x2 = x; if (y2 < y1) [y1, y2] = [y2, y1]; }
  let largura = hor ? x2 - x1 : y2 - y1; if (largura < 0.4) return null; largura = Math.max(largura, larguraMin || 0);
  let parede, inicio;
  if (hor) { parede = y1 < C / 2 ? 'cima' : 'baixo'; inicio = x1; } else { parede = x1 < L / 2 ? 'esq' : 'dir'; inicio = y1; }
  const naBorda = hor ? (y1 < 0.3 || y1 > C - 0.3) : (x1 < 0.3 || x1 > L - 0.3);
  return { parede, inicio: r2(Math.max(0, inicio)), largura: r2(largura), x1: r2(x1), y1: r2(y1), x2: r2(x2), y2: r2(y2), interior: !naBorda || undefined };
}

// ---------- conversão da resposta da fase "planta" para metros ----------
function converte(out, meta) {
  const D = (Array.isArray(out.divisoes) ? out.divisoes : []).slice(0, 30).map(d => {
    const P = (Array.isArray(d.poligono) ? d.poligono : []).map(pt).filter(Boolean);
    return P.length >= 3 ? Object.assign({}, d, { P }) : null;
  }).filter(Boolean);
  if (!D.length) return { divisoes: [] };
  // ---- escala: metros por unidade da grelha ----
  const est = [];
  (Array.isArray(out.cotas) ? out.cotas : []).forEach(c => { const a = pt(c && c.a), b = pt(c && c.b), m = num(c && c.metros); if (a && b && m > 0.3 && m < 40) { const u = Math.hypot(b[0] - a[0], b[1] - a[1]); if (u > 5) est.push(m / u); } });
  const med = v => { const s = v.slice().sort((a, b) => a - b); return s.length ? s[Math.floor(s.length / 2)] : NaN; };
  let mpu = NaN, fonte = '';
  const cotas = med(est), dada = num(meta.mpu);
  if (dada > 0) { mpu = dada; fonte = 'escala'; if (cotas > 0 && Math.abs(cotas / dada - 1) > 0.12 && est.length >= 2) { mpu = cotas; fonte = 'cotas'; } }
  else if (cotas > 0) { mpu = cotas; fonte = 'cotas'; }
  const areaTot = num(out.area_total_m2) || num(meta.area);
  if (!(mpu > 0) && areaTot > 10) { const su = D.reduce((s, d) => s + areaPol(d.P), 0); if (su > 0) { mpu = Math.sqrt(areaTot / su); fonte = 'area'; } }
  if (!(mpu > 0)) { const r = []; D.forEach(d => { const xs = d.P.map(p => p[0]), ys = d.P.map(p => p[1]), w = Math.max(...xs) - Math.min(...xs), h = Math.max(...ys) - Math.min(...ys), lw = num(d.largura_m), lc = num(d.comprimento_m); if (w > 5 && lw > 0.5) r.push(lw / w); if (h > 5 && lc > 0.5) r.push(lc / h); }); mpu = med(r); fonte = 'estimativa'; }
  // confirmações: a escala escrita pode não corresponder ao tamanho da folha (ex.: desenho A1 impresso em A3)
  if (mpu > 0 && fonte === 'escala' && areaTot > 10) { const su = D.reduce((s, d) => s + areaPol(d.P), 0) * mpu * mpu; const k = su / areaTot; if (k < 0.7 || k > 1.35) { mpu = Math.sqrt(areaTot / (su / mpu / mpu)); fonte = 'area'; } }
  if (mpu > 0 && fonte !== 'cotas') { const pw = []; D.forEach(d => (Array.isArray(d.portas) ? d.portas : []).forEach(v => { const a = pt(v && v.a), b = pt(v && v.b); if (a && b && v.abre !== 'vao' && v.abre !== 'correr') pw.push(Math.hypot(b[0] - a[0], b[1] - a[1])); })); if (pw.length >= 3) { const md = med(pw) * mpu; if (md < 0.5 || md > 1.3) { mpu = 0.8 / med(pw); fonte = 'portas'; } } }
  if (!(mpu > 0)) return { divisoes: [] };
  const tol = 0.12 / mpu; // 12 cm
  const divisoes = D.map(d => {
    const P0 = endireita(d.P, tol), xs = P0.map(p => p[0]), ys = P0.map(p => p[1]), mx = Math.min(...xs), my = Math.min(...ys);
    const M = p => [r2((p[0] - mx) * mpu), r2((p[1] - my) * mpu)];
    const P = P0.map(M), L = r2((Math.max(...xs) - mx) * mpu), C = r2((Math.max(...ys) - my) * mpu);
    if (!(L > 0.6 && C > 0.6 && L < 40 && C < 40)) return null;
    const fora = foraDe(P, L, C);
    const portas = (Array.isArray(d.portas) ? d.portas : []).slice(0, 10).map(v => { const a = pt(v && v.a), b = pt(v && v.b); if (!a || !b) return null; const o = vao(M(a), M(b), L, C, 0.6); if (o) o.abre = ['dentro', 'fora', 'correr', 'vao'].includes(v.abre) ? v.abre : 'dentro'; return o; }).filter(Boolean);
    const janelas = (Array.isArray(d.janelas) ? d.janelas : []).slice(0, 10).map(v => { const a = pt(v && v.a), b = pt(v && v.b); if (!a || !b) return null; const o = vao(M(a), M(b), L, C, 0.4); if (o && v.porta) o.porta = true; return o; }).filter(Boolean);
    const pontos = (Array.isArray(d.pontos) ? d.pontos : []).slice(0, 60).map(p => { const q = pt([p && p.x, p && p.y]); if (!q || !PONTOS.includes(p.tipo)) return null; const m = M(q); return { x: Math.min(L, Math.max(0, m[0])), y: Math.min(C, Math.max(0, m[1])), tipo: p.tipo }; }).filter(Boolean);
    const fixos = (Array.isArray(d.fixos) ? d.fixos : []).slice(0, 30).map(f => { const a = pt([f && f.x0, f && f.y0]), b = pt([f && f.x1, f && f.y1]); if (!a || !b) return null; const A = M(a), B = M(b); const x = Math.max(0, Math.min(A[0], B[0])), y = Math.max(0, Math.min(A[1], B[1])), w = Math.min(L, Math.max(A[0], B[0])) - x, h = Math.min(C, Math.max(A[1], B[1])) - y; if (w < 0.08 || h < 0.08) return null; const t = FIXOS.includes(f.tipo) ? f.tipo : 'outro'; return { x: r2(x), y: r2(y), w: r2(w), h: r2(h), tipo: t, alto: !!ALTOS[t] || undefined }; }).filter(Boolean);
    return {
      nome: String(d.nome || 'Divisão').slice(0, 40), tipo: TIPOS.includes(d.tipo) ? d.tipo : 'outro', largura: L, comprimento: C,
      poligono: P.length > 4 || fora.length ? P : undefined, fora: fora.length ? fora : undefined,
      portas, janelas, pontos: pontos.length ? pontos : undefined, fixos: fixos.length ? fixos : undefined,
      area: r2(areaPol(P)), ox: r2((mx) * mpu), oy: r2((my) * mpu)
    };
  }).filter(Boolean);
  return { divisoes, escala: fonte, mpu, notas: out.notas || null };
}

const HEX = v => /^#[0-9a-f]{6}$/i.test(String(v || '')) ? String(v) : null;
function limpaDesign(d) {
  if (!d || typeof d !== 'object') return null;
  const PL = ['oliveira', 'kentia', 'bonsai', 'ficus', 'monstera', 'pothos', 'strelitzia', 'sansevieria', 'cato', 'orquidea'], PD = ['liso', 'riscas', 'folhagem', 'tijolo', 'boiserie', 'cal', 'ripado'];
  const de = d.destaque && typeof d.destaque === 'object' ? d.destaque : null;
  return { parede: HEX(d.parede), parede_nome: String(d.parede_nome || '').slice(0, 40),
    destaque: de && ['papel', 'tinta', 'ripado', 'nenhum'].includes(de.tipo) ? { tipo: de.tipo, padrao: PD.includes(de.padrao) ? de.padrao : (de.tipo === 'ripado' ? 'ripado' : 'liso'), cor: HEX(de.cor), nome: String(de.nome || '').slice(0, 80) } : null,
    plantas: (Array.isArray(d.plantas) ? d.plantas : []).map(x => String(x).toLowerCase()).filter(x => PL.includes(x)).slice(0, 3),
    arte: ['linha', 'abstrato', 'geometrico', 'botanico', 'paisagem', 'fotografia'].includes(d.arte) ? d.arte : null };
}
module.exports = async (req, res) => {
  if (require('./_cors.js')(req, res)) return;
  if (req.method !== 'POST') return res.status(405).json({ erro: 'Método não permitido' });
  const { imagens, notas, fase, meta } = req.body || {};
  if (!limite(req, fase === 'fotos' ? !!(meta && meta.conta) : (fase !== 'zonas' && fase !== 'estilo'))) return res.status(429).json({ erro: 'Já analisou várias plantas na última hora. Tente mais tarde ou contacte-nos: +351 938 584 134.' });
  if (!process.env.ANTHROPIC_API_KEY) return res.status(500).json({ erro: 'Serviço ainda não configurado.' });
  if (!Array.isArray(imagens) || !imagens.length) return res.status(400).json({ erro: 'Envie pelo menos uma imagem da planta.' });
  const L = imagens.slice(0, 6).filter(s => typeof s === 'string' && s.length < 2_000_000 && /^[A-Za-z0-9+/=]+$/.test(s.slice(0, 200)));
  if (!L.length) return res.status(400).json({ erro: 'Imagens inválidas.' });
  const blocks = L.map(d => ({ type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: d } }));
  const nt = String(notas || '').slice(0, 600);
  const forte = process.env.MOB_MODEL || 'claude-opus-5-5', rapido = process.env.MOB_MODEL_RAPIDO || 'claude-sonnet-5-5';
  try {
    if (fase === 'zonas') {
      const out = await pergunta(rapido, blocks, promptZonas(L.length), 0, 2000);
      const z = (Array.isArray(out.zonas) ? out.zonas : []).slice(0, 6).map(o => { const c = (Array.isArray(o.caixa) ? o.caixa : []).map(num); if (c.length !== 4 || c.some(v => !isFinite(v))) return null; return { img: Math.max(0, Math.min(L.length - 1, parseInt(o.img) || 0)), caixa: [Math.min(c[0], c[2]), Math.min(c[1], c[3]), Math.max(c[0], c[2]), Math.max(c[1], c[3])].map(v => Math.max(0, Math.min(1000, v))), legenda: Array.isArray(o.legenda) && o.legenda.length === 4 && o.legenda.every(v => isFinite(num(v))) ? o.legenda.map(num) : null, piso: o.piso ? String(o.piso).slice(0, 30) : null, escala: o.escala ? String(o.escala).slice(0, 12) : null, area: num(o.area_m2) || null }; }).filter(o => o && o.caixa[2] - o.caixa[0] > 40 && o.caixa[3] - o.caixa[1] > 40);
      return res.status(200).json({ zonas: z });
    }
    if (fase === 'estilo') {
      const out = await pergunta(rapido, blocks.slice(0, 4), promptEstilo(nt), 0, 2500);
      if (out.erro) return res.status(200).json(out);
      const arr = (v, n) => (Array.isArray(v) ? v : []).slice(0, n || 10).map(x => String(x).toLowerCase().slice(0, 30));
      return res.status(200).json({ estilo: String(out.estilo || '').slice(0, 40), resumo: String(out.resumo || '').slice(0, 200), cores: (Array.isArray(out.cores) ? out.cores : []).filter(c => /^#[0-9a-f]{6}$/i.test(c)).slice(0, 6),
        madeira: ['clara', 'media', 'escura', 'nenhuma'].includes(out.madeira) ? out.madeira : null, metal: ['preto', 'dourado', 'inox', 'nenhum'].includes(out.metal) ? out.metal : null,
        tecidos: arr(out.tecidos), materiais: arr(out.materiais), formas: arr(out.formas), evitar: arr(out.evitar), design: limpaDesign(out.design) });
    }
    if (fase === 'fotos') {
      const mt = meta && typeof meta === 'object' ? meta : {};
      const M = { tipo: String(mt.tipo || '').slice(0, 30), nome: String(mt.nome || '').slice(0, 40), medidas: String(mt.medidas || '').slice(0, 120), descricao: String(mt.descricao || '').slice(0, 500) };
      const out = await pergunta(forte, blocks.slice(0, 5), promptFotos(M, nt), 8000, 20000);
      if (out.erro) return res.status(200).json(out);
      return res.status(200).json({ divisao: limpaDivFoto(out, M) });
    }
    if (fase === 'planta') {
      const mt = meta && typeof meta === 'object' ? meta : {};
      const M = { legenda: !!mt.legenda, W: Math.round(num(mt.W) || 1000), H: Math.round(num(mt.H) || 1000), escala: mt.escala ? String(mt.escala).slice(0, 12) : null, piso: mt.piso ? String(mt.piso).slice(0, 30) : null, mpu: num(mt.mpu), area: num(mt.area) };
      const out = await pergunta(forte, blocks, promptPlanta(M, nt), 6000, 24000);
      if (out.erro) return res.status(200).json(out);
      const r = converte(out, M);
      r.divisoes.forEach(d => { if (M.piso) d.piso = M.piso; });
      return res.status(200).json(r);
    }
    // modo antigo
    const out = await pergunta(process.env.MOB_MODEL_ANTIGO || rapido, blocks, promptAntigo(nt), 0, 6000);
    if (out.erro) return res.status(200).json(out);
    const n = v => { const x = num(v); return isFinite(x) ? r2(x) : 0; };
    const P = ['cima', 'baixo', 'esq', 'dir'];
    const vaos = a => (Array.isArray(a) ? a : []).slice(0, 8).map(p => ({ parede: P.includes(p && p.parede) ? p.parede : 'baixo', inicio: n(p && p.inicio), largura: n(p && p.largura) || 0.8 }));
    out.divisoes = (Array.isArray(out.divisoes) ? out.divisoes : []).slice(0, 20).map(d => ({ nome: String(d.nome || 'Divisão').slice(0, 40), tipo: TIPOS.includes(d.tipo) ? d.tipo : 'outro', largura: Math.min(30, n(d.largura)), comprimento: Math.min(30, n(d.comprimento)), portas: vaos(d.portas), janelas: vaos(d.janelas) })).filter(d => d.largura > 0.5 && d.comprimento > 0.5);
    return res.status(200).json(out);
  } catch (e) {
    return res.status(500).json({ erro: 'Não foi possível ler a planta: ' + (e && e.message) });
  }
};
module.exports.converte = converte;
module.exports.lerJSON = lerJSON;
