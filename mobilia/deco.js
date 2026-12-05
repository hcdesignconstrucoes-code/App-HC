// Morada — conhecimento de design de interiores e decoração automática de cada divisão.
// Corre depois de MOB.layout: recebe a divisão e os móveis já colocados e devolve
//   { itens: decoração colocada + serviços (pintura, papel de parede), acab: acabamentos das paredes, notas: explicação do designer }.
// Medidas em metros. x → direita (L), y → baixo (C). rot = para onde está virada a frente (0 cima, 90 dir, 180 baixo, 270 esq).
(function (G) {
  var M = G.MOB; if (!M) return;
  var CAT = M.CAT, PE = 2.6; // pé-direito usado nos cálculos

  // ---------- novos artigos (decoração e serviços) ----------
  function add(id, o) { o.deco = true; CAT[id] = CAT[id] || o; }
  add('planta', { nome: 'Planta de interior em vaso', curto: '', w: 0.5, d: 0.5, preco: 69, cor: '#8aa37a', redonda: true });
  add('planta_peq', { nome: 'Planta pequena em vaso', curto: '', w: 0.22, d: 0.22, preco: 24, cor: '#9bb487', redonda: true, sobre: true });
  add('candeeiro_mesa', { nome: 'Candeeiro de mesa', curto: '', w: 0.3, d: 0.3, preco: 59, cor: '#efe6d6', redonda: true, sobre: true });
  add('pendente', { nome: 'Candeeiro de teto', curto: '', w: 0.5, d: 0.5, preco: 119, cor: '#e9e1d2', redonda: true, teto: true });
  add('quadro', { nome: 'Quadro (arte de parede)', curto: '', w: 0.9, d: 0.04, preco: 79, cor: '#c9b79c', parede: true });
  add('cortina', { nome: 'Cortinados até ao chão (par, com calha)', curto: '', w: 1.6, d: 0.12, preco: 149, cor: '#efe9de', parede: true });
  add('almofadas', { nome: 'Almofadas decorativas (conjunto)', curto: '', w: 0.5, d: 0.2, preco: 49, cor: '#d9c7ae', sobre: true });
  add('manta', { nome: 'Manta', curto: '', w: 0.5, d: 0.4, preco: 39, cor: '#cdbba0', sobre: true });
  add('objetos', { nome: 'Objetos decorativos (jarra, livros, taça)', curto: '', w: 0.35, d: 0.2, preco: 39, cor: '#cbbfa8', sobre: true });
  add('papel_parede', { nome: 'Papel de parede (fornecido e aplicado)', curto: '', w: 0, d: 0, preco: 28, cor: '#d8cbb5', servico: true, un: 'm²' });
  add('ripado', { nome: 'Parede em ripado de madeira (fornecido e aplicado)', curto: '', w: 0, d: 0, preco: 95, cor: '#b88c5f', servico: true, un: 'm²' });
  add('tinta_destaque', { nome: 'Pintura da parede de destaque', curto: '', w: 0, d: 0, preco: 12, cor: '#b98a6a', servico: true, un: 'm²' });
  add('pintura', { nome: 'Pintura das paredes e teto', curto: '', w: 0, d: 0, preco: 9, cor: '#efeae1', servico: true, un: 'm²' });
  var ALT = { sofa: 0.82, sofa_canto: 0.8, cadeirao: 0.78, cama: 1.05, cama_solteiro: 0.95, aparador: 0.8, consola: 0.78, comoda: 0.85, secretaria: 0.75, movel_tv: 0.5, cabeceira: 0.55, estante: 1.8, roupeiro: 2.0, mesa: 0.4, mesa_jantar: 0.76, sapateira: 0.85, banco: 0.45, espelho: 1.8, candeeiro: 1.5, planta: 1.5, mesa_apoio: 0.5, puff: 0.42, cadeira: 0.8 };
  M.ALT_DECO = ALT;

  // ---------- conhecimento: estilos ----------
  // parede = cor base (60%), destaque = parede de destaque, arte = tema dos quadros, plantas por ordem de preferência
  var EST = {
    japandi: { nome: 'Japandi', parede: ['#ece6dc', 'Branco linho'], destaque: { tipo: 'ripado', padrao: 'ripado', cor: '#b38b62', nome: 'Ripado em carvalho natural' }, cortina: ['#e9e2d5', 'linho cru'], arte: 'linha', artCores: ['#2b2a28', '#b9a68b', '#efe9df'], plantas: ['oliveira', 'kentia', 'bonsai'], vaso: '#d8d0c2', almofadas: ['#d9cdb9', '#8c7a63', '#efe8dc'], metal: '#2b2b2b', madeira: '#b89068', luz: 'papel' },
    nordico: { nome: 'Nórdico', parede: ['#f1efea', 'Branco quente'], destaque: { tipo: 'tinta', padrao: 'liso', cor: '#c9d2cc', nome: 'Verde-acinzentado suave' }, cortina: ['#f3f1ec', 'algodão branco'], arte: 'botanico', artCores: ['#6f7f6a', '#d9c9b0', '#f4f1ea'], plantas: ['ficus', 'monstera', 'pothos'], vaso: '#f2f0ec', almofadas: ['#d7d9d4', '#a8b5a6', '#e9dfcf'], metal: '#c9a45c', madeira: '#d2b38c', luz: 'globo' },
    minimalista: { nome: 'Moderno minimalista', parede: ['#f2f1ee', 'Branco gelo'], destaque: { tipo: 'tinta', padrao: 'liso', cor: '#d6d2cb', nome: 'Greige claro' }, cortina: ['#e6e3dd', 'linho cinza-pérola'], arte: 'geometrico', artCores: ['#1f1f1f', '#bfb6a8', '#f2f0ec'], plantas: ['strelitzia', 'sansevieria', 'kentia'], vaso: '#2a2a2a', almofadas: ['#cfcac2', '#8e877c', '#ece9e3'], metal: '#1f1f1f', madeira: '#c4a27d', luz: 'cupula' },
    contemporaneo: { nome: 'Contemporâneo', parede: ['#efebe5', 'Off-white'], destaque: { tipo: 'papel', padrao: 'riscas', cor: '#c9bba8', nome: 'Papel de parede texturado em riscas finas' }, cortina: ['#e7e0d4', 'linho areia'], arte: 'abstrato', artCores: ['#c46a45', '#d8c3a5', '#2f3a35'], plantas: ['ficus', 'strelitzia', 'pothos'], vaso: '#e9e4db', almofadas: ['#d8c3a5', '#c46a45', '#efe8dc'], metal: '#b8955a', madeira: '#a97e57', luz: 'cupula' },
    industrial: { nome: 'Industrial', parede: ['#e9e6e1', 'Cinza claro'], destaque: { tipo: 'papel', padrao: 'tijolo', cor: '#a8644a', nome: 'Papel de parede efeito tijolo' }, cortina: ['#cfc9bf', 'linho pedra'], arte: 'fotografia', artCores: ['#2b2b2b', '#7d776d', '#d9d3c9'], plantas: ['monstera', 'sansevieria', 'cato'], vaso: '#5a5a58', almofadas: ['#7b6a58', '#3d3b38', '#c9bfae'], metal: '#1f1f1f', madeira: '#7a5a3d', luz: 'metal' },
    mediterranico: { nome: 'Mediterrânico', parede: ['#f3eee4', 'Branco cal'], destaque: { tipo: 'tinta', padrao: 'cal', cor: '#d9b79a', nome: 'Pintura efeito cal em terracota clara' }, cortina: ['#f1ebe0', 'linho natural'], arte: 'paisagem', artCores: ['#c77b52', '#6f8aa0', '#efe4d2'], plantas: ['oliveira', 'strelitzia', 'cato'], vaso: '#c98a62', almofadas: ['#d8b48f', '#6f8aa0', '#efe4d2'], metal: '#9c7a4a', madeira: '#b98c5c', luz: 'vime' },
    rustico: { nome: 'Rústico', parede: ['#ede6da', 'Creme'], destaque: { tipo: 'ripado', padrao: 'ripado', cor: '#8a6443', nome: 'Ripado em madeira escura' }, cortina: ['#e3d8c6', 'linho grosso'], arte: 'paisagem', artCores: ['#6d5a43', '#a8946f', '#ece3d2'], plantas: ['oliveira', 'ficus', 'pothos'], vaso: '#a9784f', almofadas: ['#b79a76', '#6d5a43', '#e8dccb'], metal: '#2b2b2b', madeira: '#8e6a47', luz: 'vime' },
    boho: { nome: 'Boho', parede: ['#efe6d8', 'Areia'], destaque: { tipo: 'papel', padrao: 'folhagem', cor: '#9fae8a', nome: 'Papel de parede com folhagem' }, cortina: ['#eadfcd', 'linho e algodão'], arte: 'abstrato', artCores: ['#c46a45', '#d9b47c', '#7e8f6b'], plantas: ['monstera', 'kentia', 'pothos'], vaso: '#c9a27a', almofadas: ['#c46a45', '#d9b47c', '#efe4d2'], metal: '#b38b4a', madeira: '#a8784c', luz: 'vime' },
    classico: { nome: 'Clássico contemporâneo', parede: ['#efebe4', 'Branco marfim'], destaque: { tipo: 'papel', padrao: 'boiserie', cor: '#e6ded1', nome: 'Molduras (boiserie) pintadas na cor da parede' }, cortina: ['#e5dccd', 'veludo leve champanhe'], arte: 'paisagem', artCores: ['#5f6f66', '#c8b48f', '#efe8dc'], plantas: ['kentia', 'ficus', 'orquidea'], vaso: '#efeae2', almofadas: ['#c8b48f', '#5f6f66', '#efe8dc'], metal: '#b8955a', madeira: '#7b5a3e', luz: 'cupula' }
  };
  M.ESTILOS = EST;
  var PLANTA_NOME = { oliveira: 'Oliveira em vaso', kentia: 'Palmeira kentia', bonsai: 'Bonsai', ficus: 'Ficus lyrata', monstera: 'Monstera deliciosa', pothos: 'Pothos (planta pendente)', strelitzia: 'Strelitzia (ave-do-paraíso)', sansevieria: 'Sansevieria (espada-de-são-jorge)', cato: 'Cato colunar', orquidea: 'Orquídea' };
  M.PLANTA_NOME = PLANTA_NOME;

  // regras que a "designer" segue (também usadas para explicar ao cliente)
  M.REGRAS = [
    'Paleta 60/30/10: 60% cor base (paredes e peças grandes), 30% cor secundária (madeira, têxteis), 10% apontamentos (almofadas, arte, vasos).',
    'Passagens livres de pelo menos 90 cm; 45 cm entre o sofá e a mesa de centro; 60 cm ao lado da cama para circular.',
    'Tapete da sala com as pernas da frente do sofá e cadeirões em cima; tapete do quarto por baixo de 2/3 da cama, a sair 50–60 cm de cada lado; tapete da sala de jantar 60 cm para além das cadeiras.',
    'Quadros com cerca de 2/3 da largura do móvel por baixo, base 20–25 cm acima do móvel e centro a cerca de 145–150 cm do chão.',
    'Cortinados do teto ao chão e 20–30 cm para cada lado da janela, para a janela parecer maior e entrar toda a luz.',
    'Três camadas de luz: geral (teto), de tarefa (leitura, secretária) e de ambiente (candeeiros de mesa e de pé).',
    'Candeeiro de teto da mesa de jantar a 75 cm do tampo; candeeiros de cabeceira à altura dos olhos quando se está sentado na cama.',
    'Plantas grandes junto às janelas, nos cantos livres; plantas pequenas a dar vida a aparadores, estantes e secretárias.',
    'Uma única parede de destaque por divisão, atrás do ponto focal (cama, sofá ou TV).',
    'Objetos decorativos em grupos ímpares (3) e com alturas diferentes.'
  ];

  function chave(nome) {
    var n = String(nome || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    if (/japand|japon|zen|wabi/.test(n)) return 'japandi';
    if (/nordic|escandin|scandi|hygge/.test(n)) return 'nordico';
    if (/industr|loft/.test(n)) return 'industrial';
    if (/mediterr|costeir|praia|alentej/.test(n)) return 'mediterranico';
    if (/rust|campo|country|farm/.test(n)) return 'rustico';
    if (/boho|bohem|etnic/.test(n)) return 'boho';
    if (/classic|neoclass|tradicion|elegant|luxo/.test(n)) return 'classico';
    if (/minimal/.test(n)) return 'minimalista';
    return 'contemporaneo';
  }
  M.estiloDe = function (E) {
    var k = chave(E && E.estilo), s = JSON.parse(JSON.stringify(EST[k])); s.k = k;
    if (E && E.madeira === 'escura') s.madeira = '#6e4d33'; else if (E && E.madeira === 'clara') s.madeira = '#d2b38c';
    if (E && E.metal === 'dourado') s.metal = '#b8955a'; else if (E && E.metal === 'preto') s.metal = '#1f1f1f'; else if (E && E.metal === 'inox') s.metal = '#a9adb0';
    var cs = (E && E.cores) || [];
    if (cs.length >= 2) { s.almofadas = [cs[0], cs[cs.length - 1], s.almofadas[2]]; s.artCores = [cs[cs.length - 1], cs[0], s.artCores[2]]; }
    if (E && E.design) { // decisões da IA (se vierem)
      var D = E.design;
      if (/^#[0-9a-f]{6}$/i.test(D.parede || '')) s.parede = [D.parede, D.parede_nome || 'Cor indicada'];
      if (D.destaque && ['papel', 'tinta', 'ripado', 'nenhum'].indexOf(D.destaque.tipo) >= 0) { s.destaque = { tipo: D.destaque.tipo, padrao: D.destaque.padrao || s.destaque.padrao, cor: /^#[0-9a-f]{6}$/i.test(D.destaque.cor || '') ? D.destaque.cor : s.destaque.cor, nome: D.destaque.nome || s.destaque.nome }; }
      if (Array.isArray(D.plantas) && D.plantas.length) s.plantas = D.plantas.filter(function (p) { return PLANTA_NOME[p]; }).concat(s.plantas).slice(0, 3);
      if (D.arte) s.arte = D.arte;
    }
    return s;
  };

  // ---------- geometria ----------
  function ov(a, b, m) { m = m || 0; return a.x < b.x + b.w + m && b.x < a.x + a.w + m && a.y < b.y + b.h + m && b.y < a.y + a.h + m; }
  function cen(r) { return { x: r.x + r.w / 2, y: r.y + r.h / 2 }; }
  function costas(rot) { return { 0: 'baixo', 90: 'esq', 180: 'cima', 270: 'dir' }[((rot || 0) % 360 + 360) % 360]; }
  function distParede(r, p, L, C) { return p === 'cima' ? r.y : p === 'baixo' ? C - (r.y + r.h) : p === 'esq' ? r.x : L - (r.x + r.w); }
  function hor(p) { return p === 'cima' || p === 'baixo'; }
  function vaosEm(d, p) { return (d.janelas || []).filter(function (v) { return !v.interior && v.parede === p; }).map(function (v) { return { a: v.inicio, b: v.inicio + v.largura, j: 1 }; })
    .concat((d.portas || []).filter(function (v) { return !v.interior && v.parede === p; }).map(function (v) { return { a: v.inicio, b: v.inicio + v.largura, porta: 1 }; })); }
  function zonasPortas(d) {
    return (d.portas || []).filter(function (v) { return !v.interior; }).map(function (v) {
      var dep = (v.abre === 'correr' || v.abre === 'vao' || v.abre === 'fora') ? 0.6 : Math.min(1.0, v.largura + 0.1), L = d.largura, C = d.comprimento;
      if (v.parede === 'cima') return { x: v.inicio - 0.1, y: 0, w: v.largura + 0.2, h: dep };
      if (v.parede === 'baixo') return { x: v.inicio - 0.1, y: C - dep, w: v.largura + 0.2, h: dep };
      if (v.parede === 'esq') return { x: 0, y: v.inicio - 0.1, w: dep, h: v.largura + 0.2 };
      return { x: L - dep, y: v.inicio - 0.1, w: dep, h: v.largura + 0.2 };
    }).concat((d.portas || []).filter(function (v) { return v.interior && v.x1 != null; }).map(function (v) { var x = Math.min(v.x1, v.x2), y = Math.min(v.y1, v.y2); return { x: x - 0.5, y: y - 0.5, w: Math.abs(v.x2 - v.x1) + 1, h: Math.abs(v.y2 - v.y1) + 1 }; }));
  }
  var FRENTE = { roupeiro: 0.75, comoda: 0.6, aparador: 0.5, estante: 0.5, movel_tv: 0.5, secretaria: 0.7, sapateira: 0.5, consola: 0.5, cama: 0.55, cama_solteiro: 0.55, sofa: 0.4, cadeirao: 0.3 };
  function frenteDe(it) {
    var dp = FRENTE[it.id]; if (!dp) return null; var r = ((it.rot || 0) % 360 + 360) % 360;
    if (r === 0) return { x: it.x, y: it.y - dp, w: it.w, h: dp };
    if (r === 180) return { x: it.x, y: it.y + it.h, w: it.w, h: dp };
    if (r === 90) return { x: it.x + it.w, y: it.y, w: dp, h: it.h };
    return { x: it.x - dp, y: it.y, w: dp, h: it.h };
  }

  // ---------- decorar ----------
  M.decorar = function (d, its, E) {
    var S = M.estiloDe(E), L = +d.largura, C = +d.comprimento, t = d.tipo, out = [], notas = [], A = L * C;
    var obst = (d.fora || []).concat(d.fixos || []).map(function (r) { return { x: +r.x, y: +r.y, w: +r.w, h: +r.h }; });
    var dz = zonasPortas(d), moveis = its.filter(function (q) { return !CAT[q.id].chao; }), tapetes = its.filter(function (q) { return CAT[q.id].chao; });
    var frentes = moveis.map(frenteDe).filter(Boolean);
    var acab = { parede: S.parede[0], paredeNome: S.parede[1], destaque: null, estilo: S.nome, k: S.k, madeira: S.madeira, metal: S.metal, cortina: S.cortina, almofadas: S.almofadas, artCores: S.artCores, arte: S.arte };
    function livre(r, m) { if (r.x < -0.001 || r.y < -0.001 || r.x + r.w > L + 0.001 || r.y + r.h > C + 0.001) return false; var all = obst.concat(moveis, dz, frentes, out.filter(function (q) { return !CAT[q.id].parede && !CAT[q.id].sobre && !CAT[q.id].teto && !CAT[q.id].servico && !CAT[q.id].chao; })); for (var i = 0; i < all.length; i++) if (ov(r, all[i], m || 0)) return false; return true; }
    function poe(id, r, o) { var it = { id: id, x: r.x, y: r.y, w: r.w, h: r.h, rot: r.rot || 0, deco: true }; if (CAT[id].redonda) it.redonda = true; if (o) for (var k in o) it[k] = o[k]; if (CAT[id].parede && it.parede) it.rot = { cima: 180, baixo: 0, esq: 90, dir: 270 }[it.parede]; out.push(it); return it; }
    function de(id) { return moveis.filter(function (q) { return q.id === id; }); }
    var habit = ['sala', 'sala_cozinha', 'estudio', 'quarto', 'quarto_casal', 'escritorio'].indexOf(t) >= 0;
    if (L < 1 || C < 1) return { itens: [], acab: acab, notas: [] };

    // 1) cortinados em todas as janelas das zonas de estar e de dormir
    if (habit) {
      var nc = 0;
      (d.janelas || []).forEach(function (v) {
        if (v.interior) return; var p = v.parede, len = hor(p) ? L : C, a = Math.max(0, v.inicio - 0.25), b = Math.min(len, v.inicio + v.largura + 0.25), dp = 0.12, r;
        if (p === 'cima') r = { x: a, y: 0, w: b - a, h: dp }; else if (p === 'baixo') r = { x: a, y: C - dp, w: b - a, h: dp }; else if (p === 'esq') r = { x: 0, y: a, w: dp, h: b - a }; else r = { x: L - dp, y: a, w: dp, h: b - a };
        poe('cortina', r, { parede: p, z: 0, alt: PE, cor: S.cortina[0], ja: v.inicio - a, jl: v.largura }); nc++;
      });
      if (nc) notas.push('Cortinados em ' + S.cortina[1] + ' do teto ao chão e mais largos do que a janela: a janela parece maior e, abertos, não tiram luz.');
    }

    // 2) tapetes que faltam: quarto (por baixo de 2/3 da cama) e sala de jantar
    de('cama').concat(de('cama_solteiro')).forEach(function (b) {
      if (tapetes.length) return; var r = ((b.rot || 0) % 360 + 360) % 360, casal = b.id === 'cama', sai = casal ? 0.55 : 0.45, prof = (r === 0 || r === 180 ? b.h : b.w) * 0.68 + 0.35, tr;
      if (r === 0) tr = { x: b.x - sai, y: b.y - 0.35, w: b.w + 2 * sai, h: prof }; else if (r === 180) tr = { x: b.x - sai, y: b.y + b.h + 0.35 - prof, w: b.w + 2 * sai, h: prof };
      else if (r === 90) tr = { x: b.x + b.w + 0.35 - prof, y: b.y - sai, w: prof, h: b.h + 2 * sai }; else tr = { x: b.x - 0.35, y: b.y - sai, w: prof, h: b.h + 2 * sai };
      tr.x = Math.max(0.08, tr.x); tr.y = Math.max(0.08, tr.y); tr.w = Math.min(L - 0.08, tr.x + tr.w) - tr.x; tr.h = Math.min(C - 0.08, tr.y + tr.h) - tr.y;
      if (tr.w > 1.2 && tr.h > 1.0 && !obst.some(function (o) { return ov(tr, o); })) { poe('tapete', tr, { rot: (r === 0 || r === 180) ? 0 : 90, deco: true, cor: S.almofadas[2] }); notas.push('Tapete de ' + Math.round(tr.w * 100) + ' × ' + Math.round(tr.h * 100) + ' cm por baixo de 2/3 da cama: os pés pousam em macio ao levantar.'); }
    });
    de('mesa_jantar').forEach(function (m) {
      if (t === 'cozinha' || t === 'sala_cozinha' || t === 'estudio') return;
      var cad = moveis.filter(function (q) { return q.id === 'cadeira' && Math.hypot(cen(q).x - cen(m).x, cen(q).y - cen(m).y) < 1.6; }), bx = { x: m.x, y: m.y, w: m.w, h: m.h };
      cad.forEach(function (q) { var x0 = Math.min(bx.x, q.x), y0 = Math.min(bx.y, q.y); bx = { x: x0, y: y0, w: Math.max(bx.x + bx.w, q.x + q.w) - x0, h: Math.max(bx.y + bx.h, q.y + q.h) - y0 }; });
      var tr = { x: m.x - 0.6 - (cad.length ? 0 : 0.2), y: m.y - 0.6, w: m.w + 1.2, h: m.h + 1.2 }; tr = { x: Math.min(tr.x, bx.x - 0.1), y: Math.min(tr.y, bx.y - 0.1), w: 0, h: 0, x1: Math.max(m.x + m.w + 0.6, bx.x + bx.w + 0.1), y1: Math.max(m.y + m.h + 0.6, bx.y + bx.h + 0.1) }; tr.w = tr.x1 - tr.x; tr.h = tr.y1 - tr.y;
      if (tr.x >= 0.12 && tr.y >= 0.12 && tr.x + tr.w <= L - 0.12 && tr.y + tr.h <= C - 0.12 && !tapetes.some(function (q) { return ov(q, tr); }) && !obst.some(function (o) { return ov(tr, o); })) {
        poe('tapete', { x: tr.x, y: tr.y, w: tr.w, h: tr.h }, { rot: 0, cor: S.almofadas[2] }); notas.push('Tapete da zona de jantar 60 cm para além das cadeiras, para não prenderem ao afastar.');
      }
    });

    // 3) luz: teto, pé e mesa (três camadas)
    var mj = de('mesa_jantar')[0];
    if (mj) poe('pendente', { x: cen(mj).x - 0.25, y: cen(mj).y - 0.25, w: 0.5, h: 0.5 }, { z: 0.76 + 0.75, var: S.luz, sobreMesa: true });
    var foco = de('mesa')[0] || de('cama')[0] || de('cama_solteiro')[0] || de('secretaria')[0];
    if (t !== 'wc' && t !== 'lavandaria' && t !== 'varanda') {
      var pc = foco && foco.id === 'mesa' ? cen(foco) : { x: L / 2, y: C / 2 };
      if (!mj || Math.hypot(pc.x - cen(mj).x, pc.y - cen(mj).y) > 1.8) poe('pendente', { x: pc.x - 0.25, y: pc.y - 0.25, w: 0.5, h: 0.5 }, { z: PE - 0.55, var: (t === 'sala' || t === 'sala_cozinha') ? S.luz : 'plafon' });
    }
    // candeeiros de mesa nas mesas de cabeceira, cómoda, aparador, consola, secretaria
    function sobre(id, base, onde, o) { var c0 = CAT[id], r = { x: 0, y: 0, w: c0.w, h: c0.d }, c = cen(base), rot = ((base.rot || 0) % 360 + 360) % 360, ao = onde || 0, hz = rot === 0 || rot === 180;
      var along = (hz ? base.w : base.h) / 2 - (hz ? c0.w : c0.d) / 2 - 0.05, off = ao * along, back = ((hz ? base.h : base.w) / 2 - (hz ? c0.d : c0.w) / 2 - 0.03) * (o && o.centro ? 0 : 1) * 0.5;
      var bx = hz ? c.x + off : c.x + (rot === 90 ? -back : back), by = hz ? c.y + (rot === 0 ? back : -back) : c.y + off;
      r.x = bx - r.w / 2; r.y = by - r.h / 2; var it = poe(id, r, o || {}); it.sobre = base.id; it.rot = base.rot || 0; return it; }
    var cabs = de('cabeceira'); cabs.forEach(function (b) { sobre('candeeiro_mesa', b, 0, { var: S.luz }); });
    de('comoda').forEach(function (b) { sobre('candeeiro_mesa', b, -1, { var: S.luz }); sobre('objetos', b, 0.6); });
    de('aparador').forEach(function (b) { sobre('candeeiro_mesa', b, -1, { var: S.luz }); sobre('objetos', b, 0.15); sobre('planta_peq', b, 1, { var: 'pothos' }); });
    de('consola').forEach(function (b) { sobre('objetos', b, -0.6); sobre('planta_peq', b, 0.8, { var: 'pothos' }); });
    de('secretaria').forEach(function (b) { sobre('candeeiro_mesa', b, -1, { var: 'tarefa' }); sobre('planta_peq', b, 1, { var: 'cato' }); });
    de('movel_tv').forEach(function (b) { sobre('objetos', b, -0.85); sobre('planta_peq', b, 0.9, { var: 'pothos' }); });
    de('estante').forEach(function (b) { sobre('planta_peq', b, 0.6, { var: 'pothos' }); });
    de('mesa').forEach(function (b) { sobre('objetos', b, 0, { centro: true, var: 'centro' }); });
    if (mj) sobre('objetos', mj, 0, { centro: true, var: 'jarra' });
    // candeeiro de pé ao lado do sofá, se ainda não houver
    if ((t === 'sala' || t === 'sala_cozinha' || t === 'estudio') && !de('candeeiro').length) {
      var sf = de('sofa')[0] || de('sofa_canto')[0];
      if (sf) { var rr = ((sf.rot || 0) % 360 + 360) % 360, hz2 = rr === 0 || rr === 180, cand = hz2 ? [{ x: sf.x - 0.38, y: sf.y + sf.h / 2 - 0.16 }, { x: sf.x + sf.w + 0.06, y: sf.y + sf.h / 2 - 0.16 }] : [{ x: sf.x + sf.w / 2 - 0.16, y: sf.y - 0.38 }, { x: sf.x + sf.w / 2 - 0.16, y: sf.y + sf.h + 0.06 }];
        cand.some(function (q) { var r = { x: q.x, y: q.y, w: 0.32, h: 0.32 }; if (livre(r)) { poe('candeeiro', r, { cor: '#efe8da' }); return true; } return false; }); }
    }
    if (habit) notas.push('Três camadas de luz: candeeiro de teto para luz geral, candeeiros de pé e de mesa para leitura e ambiente ao fim do dia.');
    if (mj) notas.push('Candeeiro suspenso centrado na mesa de jantar, a 75 cm do tampo.');

    // 4) almofadas e mantas em sofás e camas
    de('sofa').concat(de('sofa_canto')).forEach(function (s) { var a = poe('almofadas', { x: s.x, y: s.y, w: s.w, h: s.h }, { sobre: s.id, rot: s.rot || 0, n: s.w >= 2 || s.h >= 2 ? 4 : 3, cores: S.almofadas }); var m = poe('manta', { x: s.x, y: s.y, w: s.w, h: s.h }, { sobre: s.id, rot: s.rot || 0, cor: S.almofadas[1] }); });
    de('cadeirao').slice(0, 1).forEach(function (s) { poe('almofadas', { x: s.x, y: s.y, w: s.w, h: s.h }, { sobre: s.id, rot: s.rot || 0, n: 1, cores: [S.almofadas[1]] }); });
    de('cama').concat(de('cama_solteiro')).forEach(function (b) { poe('almofadas', { x: b.x, y: b.y, w: b.w, h: b.h }, { sobre: b.id, rot: b.rot || 0, n: b.id === 'cama' ? 3 : 2, cores: S.almofadas }); poe('manta', { x: b.x, y: b.y, w: b.w, h: b.h }, { sobre: b.id, rot: b.rot || 0, cor: S.almofadas[1], pe: true }); });

    // 5) arte de parede sobre o ponto focal (sofá, cama, aparador, consola, cómoda, secretaria)
    var nq = 0, tvs = (d.pontos || []).filter(function (q) { return q.tipo === 'tv'; });
    function quadroSobre(b, alturaMovel) {
      var p = costas(b.rot); if (distParede(b, p, L, C) > 0.35) return null;
      var bw = hor(p) ? b.w : b.h, w = Math.max(0.5, Math.min(1.6, bw * 0.66)), c = hor(p) ? cen(b).x : cen(b).y, a = c - w / 2, z0 = alturaMovel + 0.22, h = Math.min(0.85, Math.max(0.5, w * 0.62));
      if (z0 + h > PE - 0.25) h = PE - 0.25 - z0; if (h < 0.35) return null;
      var vz = vaosEm(d, p).some(function (v) { return v.a < a + w + 0.05 && v.b > a - 0.05; }); if (vz) return null;
      if (tvs.some(function (q) { return (hor(p) ? Math.abs(q.x - c) < w : Math.abs(q.y - c) < w) && (p === 'cima' ? q.y < 0.4 : p === 'baixo' ? q.y > C - 0.4 : p === 'esq' ? q.x < 0.4 : q.x > L - 0.4); })) return null;
      if (out.some(function (q) { return q.id === 'quadro' && q.parede === p && Math.abs((hor(p) ? cen(q).x : cen(q).y) - c) < w; })) return null;
      var r = p === 'cima' ? { x: a, y: 0, w: w, h: 0.04 } : p === 'baixo' ? { x: a, y: C - 0.04, w: w, h: 0.04 } : p === 'esq' ? { x: 0, y: a, w: 0.04, h: w } : { x: L - 0.04, y: a, w: 0.04, h: w };
      var tipo = bw >= 2.0 ? 'triptico' : bw >= 1.5 && (b.id === 'cama') ? 'par' : 'um';
      nq++; return poe('quadro', r, { parede: p, z: z0, alt: h, var: tipo, arte: S.arte, cores: S.artCores, seed: nq + Math.round(c * 10), sobreDe: b.id });
    }
    de('sofa').concat(de('sofa_canto')).forEach(function (b) { if (quadroSobre(b, ALT[b.id] || 0.82)) notas.push('Arte sobre o sofá com cerca de 2/3 da largura dele e a base 20–25 cm acima do encosto.'); });
    de('cama').concat(de('cama_solteiro')).forEach(function (b) { if (quadroSobre(b, ALT[b.id] || 1.0)) notas.push('Quadro centrado sobre a cabeceira da cama, mais estreito do que ela.'); });
    ['aparador', 'consola', 'comoda', 'secretaria'].forEach(function (id) { de(id).forEach(function (b) { quadroSobre(b, ALT[id]); }); });

    // 6) plantas grandes nos cantos livres, de preferência junto às janelas
    var np = t === 'sala' || t === 'sala_cozinha' || t === 'estudio' ? (A >= 14 ? 2 : 1) : (t === 'quarto' || t === 'quarto_casal' || t === 'escritorio') ? 1 : t === 'hall' && A >= 4 ? 1 : t === 'varanda' ? 2 : 0;
    if (np) {
      var P = 0.5, jan = (d.janelas || []).filter(function (v) { return !v.interior; }), cands = [];
      for (var x = 0.06; x <= L - P - 0.06 + 1e-6; x += 0.1) for (var y = 0.06; y <= C - P - 0.06 + 1e-6; y += 0.1) {
        var r = { x: x, y: y, w: P, h: P }, cx = x + P / 2, cy = y + P / 2;
        var dw = Math.min(cx, cy, L - cx, C - cy); if (dw > P / 2 + 0.12) continue; // junto a uma parede
        var canto = (Math.min(cx, L - cx) < P / 2 + 0.15) && (Math.min(cy, C - cy) < P / 2 + 0.15);
        var dj = jan.reduce(function (m, v) { var px, py; if (v.parede === 'cima') { px = Math.max(v.inicio, Math.min(cx, v.inicio + v.largura)); py = 0; } else if (v.parede === 'baixo') { px = Math.max(v.inicio, Math.min(cx, v.inicio + v.largura)); py = C; } else if (v.parede === 'esq') { px = 0; py = Math.max(v.inicio, Math.min(cy, v.inicio + v.largura)); } else { px = L; py = Math.max(v.inicio, Math.min(cy, v.inicio + v.largura)); } return Math.min(m, Math.hypot(px - cx, py - cy)); }, 9);
        cands.push({ r: r, sc: (canto ? 0 : 1.2) + Math.min(dj, 4) * (t === 'varanda' ? 0.1 : 0.8) });
      }
      cands.sort(function (a, b) { return a.sc - b.sc; });
      var postas = [];
      for (var i = 0; i < cands.length && postas.length < np; i++) {
        var q = cands[i].r; if (!livre(q, 0.04)) continue; if (postas.some(function (z) { return Math.hypot(z.x - q.x, z.y - q.y) < 1.5; })) continue;
        var tipo = S.plantas[postas.length % S.plantas.length]; postas.push(q); poe('planta', q, { var: tipo, vaso: S.vaso });
      }
      if (postas.length) notas.push((postas.length > 1 ? 'Plantas grandes (' : 'Planta grande (') + postas.map(function (z, k) { return PLANTA_NOME[S.plantas[k % S.plantas.length]]; }).join(' e ') + ') ' + (jan.length ? 'perto da janela, onde têm luz, ' : '') + 'num canto que não atrapalha a passagem.');
    }

    // 7) paredes: cor base e parede de destaque atrás do ponto focal
    var focal = null;
    if (t === 'quarto' || t === 'quarto_casal' || t === 'estudio') focal = de('cama')[0] || de('cama_solteiro')[0];
    else if (t === 'sala' || t === 'sala_cozinha') focal = de('sofa')[0] || de('sofa_canto')[0];
    else if (t === 'escritorio') focal = de('secretaria')[0];
    var destP = null;
    if (focal && S.destaque.tipo !== 'nenhum') { var pp = costas(focal.rot); if (distParede(focal, pp, L, C) <= 0.35) destP = pp; }
    if (!destP && S.destaque.tipo !== 'nenhum' && (t === 'sala' || t === 'sala_cozinha') && tvs.length) { var q0 = tvs[0]; destP = q0.y < 0.4 ? 'cima' : q0.y > C - 0.4 ? 'baixo' : q0.x < 0.4 ? 'esq' : q0.x > L - 0.4 ? 'dir' : null; }
    var abert = function (p) { return vaosEm(d, p).reduce(function (s, v) { return s + (v.b - v.a) * (v.porta ? 2.05 : 1.2); }, 0); };
    var areaParedes = ['cima', 'baixo', 'esq', 'dir'].reduce(function (s, p) { return s + (hor(p) ? L : C) * PE - abert(p); }, 0);
    if (habit || t === 'hall') {
      var serv = [];
      if (destP) {
        var ad = Math.max(0, (hor(destP) ? L : C) * PE - abert(destP)), sid = S.destaque.tipo === 'papel' ? 'papel_parede' : S.destaque.tipo === 'ripado' ? 'ripado' : 'tinta_destaque';
        if (sid === 'ripado' && t !== 'quarto_casal' && t !== 'sala' && t !== 'sala_cozinha' && t !== 'estudio') sid = 'tinta_destaque';
        acab.destaque = { parede: destP, tipo: sid === 'papel_parede' ? 'papel' : sid === 'ripado' ? 'ripado' : 'tinta', padrao: sid === 'tinta_destaque' && S.destaque.tipo !== 'tinta' ? 'liso' : S.destaque.padrao, cor: S.destaque.cor, nome: sid === 'tinta_destaque' && S.destaque.tipo !== 'tinta' ? 'Pintura em tom de destaque' : S.destaque.nome };
        serv.push({ id: sid, qtd: Math.round(ad * 10) / 10 });
        notas.push('Parede de destaque atrás ' + (focal ? (focal.id === 'secretaria' ? 'da secretária' : focal.id.indexOf('cama') === 0 ? 'da cama' : 'do sofá') : 'da TV') + ': ' + acab.destaque.nome.toLowerCase() + '. Só uma por divisão, para dar foco sem cansar.');
        areaParedes -= ad;
      }
      serv.push({ id: 'pintura', qtd: Math.round((areaParedes + L * C) * 10) / 10 });
      notas.unshift('Paleta ' + S.nome + ' (regra 60/30/10): paredes em ' + S.parede[1].toLowerCase() + ', madeira e têxteis em tons naturais e apontamentos de cor nas almofadas, na arte e nos vasos.');
      serv.forEach(function (s) { out.push({ id: s.id, qtd: s.qtd, servico: true, deco: true, x: 0, y: 0, w: 0, h: 0, rot: 0 }); });
    }
    if (moveis.some(function (q) { return q.sofaCama; })) notas.unshift('T0 pequeno: escolhemos um sofá-cama. De dia é sala, à noite abre em cama — assim nada fica encostado à janela e o espaço respira.');
    if (t === 'hall' && de('espelho').length) notas.push('Espelho na entrada: amplia o espaço e serve para a última olhadela antes de sair.');
    // tirar notas repetidas
    var vist = {}; notas = notas.filter(function (n) { if (vist[n]) return false; vist[n] = 1; return true; });
    return { itens: out, acab: acab, notas: notas };
  };

  // ---------- desenho 2D (símbolos de projeto) ----------
  function esc(s) { return String(s).replace(/[<>&"]/g, function (c) { return { '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c]; }); }
  M.svgDeco = function (it, s) {
    var x = it.x * s, y = it.y * s, w = it.w * s, h = it.h * s, cx = x + w / 2, cy = y + h / 2, o = '';
    if (it.id === 'planta') { var R = Math.min(w, h) / 2; o += '<circle cx="' + cx + '" cy="' + cy + '" r="' + R * 0.62 + '" fill="#efe9dd" stroke="#8a8170" stroke-width="1.5"/>';
      for (var k = 0; k < 9; k++) { var a = k * 0.698 + 0.3, ex = cx + Math.cos(a) * R * 0.95, ey = cy + Math.sin(a) * R * 0.95, mx = cx + Math.cos(a + 0.35) * R * 0.55, my = cy + Math.sin(a + 0.35) * R * 0.55; o += '<path d="M' + cx + ',' + cy + ' Q' + mx + ',' + my + ' ' + ex + ',' + ey + ' Q' + (cx + Math.cos(a - 0.35) * R * 0.55) + ',' + (cy + Math.sin(a - 0.35) * R * 0.55) + ' ' + cx + ',' + cy + 'Z" fill="#7f9b6c" fill-opacity=".85" stroke="#56704a" stroke-width="1"/>'; }
      return o; }
    if (it.id === 'planta_peq') { var r2 = Math.min(w, h) / 2; o += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r2 + '" fill="#9bb487" stroke="#56704a" stroke-width="1"/>'; for (var k2 = 0; k2 < 5; k2++) { var a2 = k2 * 1.256; o += '<line x1="' + cx + '" y1="' + cy + '" x2="' + (cx + Math.cos(a2) * r2) + '" y2="' + (cy + Math.sin(a2) * r2) + '" stroke="#56704a" stroke-width="1"/>'; } return o; }
    if (it.id === 'candeeiro_mesa' || it.id === 'candeeiro') { var r3 = Math.min(w, h) / 2 * (it.id === 'candeeiro' ? 0.9 : 0.8); return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r3 + '" fill="#fff8e6" stroke="#a16207" stroke-width="1.8"/><line x1="' + (cx - r3 * 0.7) + '" y1="' + (cy - r3 * 0.7) + '" x2="' + (cx + r3 * 0.7) + '" y2="' + (cy + r3 * 0.7) + '" stroke="#a16207" stroke-width="1.5"/><line x1="' + (cx + r3 * 0.7) + '" y1="' + (cy - r3 * 0.7) + '" x2="' + (cx - r3 * 0.7) + '" y2="' + (cy + r3 * 0.7) + '" stroke="#a16207" stroke-width="1.5"/>'; }
    if (it.id === 'pendente') { var r4 = Math.min(w, h) / 2 * 0.7; return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r4 + '" fill="none" stroke="#a16207" stroke-width="1.8" stroke-dasharray="5 4"/><circle cx="' + cx + '" cy="' + cy + '" r="' + r4 * 0.35 + '" fill="#a16207"/>'; }
    if (it.id === 'quadro') { var p = it.parede, t2 = 0.07 * s, col = (it.cores && it.cores[0]) || '#2f3a35'; if (p === 'cima') return '<rect x="' + x + '" y="' + (y + 0.06 * s) + '" width="' + w + '" height="' + t2 + '" fill="' + col + '"/>'; if (p === 'baixo') return '<rect x="' + x + '" y="' + (y - 0.06 * s - t2 + h) + '" width="' + w + '" height="' + t2 + '" fill="' + col + '"/>'; if (p === 'esq') return '<rect x="' + (x + 0.06 * s) + '" y="' + y + '" width="' + t2 + '" height="' + h + '" fill="' + col + '"/>'; return '<rect x="' + (x + w - 0.06 * s - t2) + '" y="' + y + '" width="' + t2 + '" height="' + h + '" fill="' + col + '"/>'; }
    if (it.id === 'cortina') { var hz = it.parede === 'cima' || it.parede === 'baixo', n = Math.max(6, Math.round((hz ? w : h) / (0.09 * s))), pth = '', amp = 0.035 * s, base = it.parede === 'cima' ? y + 0.09 * s : it.parede === 'baixo' ? y + h - 0.09 * s : it.parede === 'esq' ? x + 0.09 * s : x + w - 0.09 * s;
      for (var i = 0; i <= n * 2; i++) { var f = i / (n * 2), off = (i % 2 ? amp : -amp); if (hz) pth += (i ? ' L' : 'M') + (x + f * w) + ',' + (base + off); else pth += (i ? ' L' : 'M') + (base + off) + ',' + (y + f * h); }
      return '<path d="' + pth + '" fill="none" stroke="#b7a98f" stroke-width="2" stroke-linejoin="round"/>'; }
    if (it.id === 'objetos') { var r5 = Math.min(w, h) * 0.32; return '<circle cx="' + (cx - r5 * 0.6) + '" cy="' + cy + '" r="' + r5 + '" fill="#e9e1d2" stroke="#8a8170" stroke-width="1"/><rect x="' + (cx + r5 * 0.2) + '" y="' + (cy - r5 * 0.8) + '" width="' + r5 * 1.4 + '" height="' + r5 * 1.6 + '" fill="#cbbfa8" stroke="#8a8170" stroke-width="1"/>'; }
    if (it.id === 'almofadas') { var rot = ((it.rot || 0) % 360 + 360) % 360, nn = it.n || 3, cs = it.cores || ['#d9c7ae'], q = 0.16 * s, k3, o2 = ''; if (it.sobre === 'cama' || it.sobre === 'cama_solteiro') return '';
      for (k3 = 0; k3 < nn; k3++) { var f2 = (k3 + 0.5) / nn, px, py; if (rot === 0) { px = x + f2 * w; py = y + h - 0.2 * s; } else if (rot === 180) { px = x + f2 * w; py = y + 0.2 * s; } else if (rot === 90) { px = x + 0.2 * s; py = y + f2 * h; } else { px = x + w - 0.2 * s; py = y + f2 * h; } if (nn > 1 && (k3 === 0 || k3 === nn - 1)) { if (rot === 0 || rot === 180) px += (k3 === 0 ? 1 : -1) * 0.15 * s; else py += (k3 === 0 ? 1 : -1) * 0.15 * s; }
        o2 += '<rect x="' + (px - q / 2) + '" y="' + (py - q / 2) + '" width="' + q + '" height="' + q + '" rx="' + q * 0.25 + '" fill="' + cs[k3 % cs.length] + '" stroke="#8a8170" stroke-width="1" transform="rotate(12 ' + px + ' ' + py + ')"/>'; }
      return o2; }
    if (it.id === 'manta') { var rr = ((it.rot || 0) % 360 + 360) % 360; if (it.pe) { if (rr === 0) return '<rect x="' + x + '" y="' + (y + 0.05 * s) + '" width="' + w + '" height="' + 0.45 * s + '" fill="' + it.cor + '" fill-opacity=".75"/>'; if (rr === 180) return '<rect x="' + x + '" y="' + (y + h - 0.5 * s) + '" width="' + w + '" height="' + 0.45 * s + '" fill="' + it.cor + '" fill-opacity=".75"/>'; if (rr === 90) return '<rect x="' + (x + w - 0.5 * s) + '" y="' + y + '" width="' + 0.45 * s + '" height="' + h + '" fill="' + it.cor + '" fill-opacity=".75"/>'; return '<rect x="' + (x + 0.05 * s) + '" y="' + y + '" width="' + 0.45 * s + '" height="' + h + '" fill="' + it.cor + '" fill-opacity=".75"/>'; }
      if (rr === 0 || rr === 180) return '<rect x="' + (x + w - 0.42 * s) + '" y="' + y + '" width="' + 0.3 * s + '" height="' + h + '" fill="' + it.cor + '" fill-opacity=".7"/>'; return '<rect x="' + x + '" y="' + (y + h - 0.42 * s) + '" width="' + w + '" height="' + 0.3 * s + '" fill="' + it.cor + '" fill-opacity=".7"/>'; }
    return '';
  };
  // faixa de cor nas paredes (cor base e parede de destaque)
  M.svgParedes = function (acab, L, C, s) {
    if (!acab) return ''; var o = '', t = 0.09 * s;
    ['cima', 'baixo', 'esq', 'dir'].forEach(function (p) {
      var dest = acab.destaque && acab.destaque.parede === p, cor = dest ? acab.destaque.cor : acab.parede, tt = dest ? t * 1.6 : t * 0.7, r;
      if (p === 'cima') r = [0, 0, L * s, tt]; else if (p === 'baixo') r = [0, C * s - tt, L * s, tt]; else if (p === 'esq') r = [0, 0, tt, C * s]; else r = [L * s - tt, 0, tt, C * s];
      o += '<rect x="' + r[0] + '" y="' + r[1] + '" width="' + r[2] + '" height="' + r[3] + '" fill="' + cor + '"' + (dest && acab.destaque.tipo !== 'tinta' ? ' fill-opacity=".9"' : '') + '/>';
      if (dest && acab.destaque.tipo === 'ripado') for (var k = 0; k < (hor(p) ? L : C) * s; k += 0.06 * s) o += hor(p) ? '<line x1="' + k + '" y1="' + r[1] + '" x2="' + k + '" y2="' + (r[1] + r[3]) + '" stroke="#00000033" stroke-width="1"/>' : '<line x1="' + r[0] + '" y1="' + k + '" x2="' + (r[0] + r[2]) + '" y2="' + k + '" stroke="#00000033" stroke-width="1"/>';
    });
    return o;
  };
  // escala gráfica + norte
  M.svgEscala = function (L, C, s) {
    var y = C * s + 0.34 * s, o = '<g font-family="Inter,sans-serif" font-size="' + 0.12 * s + '" fill="#6b7280">';
    for (var i = 0; i < 4; i++) o += '<rect x="' + (i * 0.25 * s) + '" y="' + y + '" width="' + 0.25 * s + '" height="' + 0.05 * s + '" fill="' + (i % 2 ? '#fff' : '#1a1a1a') + '" stroke="#1a1a1a" stroke-width="1"/>';
    o += '<text x="0" y="' + (y - 0.04 * s) + '">0</text><text x="' + (1 * s) + '" y="' + (y - 0.04 * s) + '" text-anchor="middle">1 m</text></g>';
    return o;
  };

  // ---------- alçado da parede de destaque ----------
  M.alcado = function (d, its, acab) {
    if (!acab || !acab.destaque) return '';
    var p = acab.destaque.parede, L = +d.largura, C = +d.comprimento, len = hor(p) ? L : C, s = 100, H = PE, P = 0.35, W = (len + 2 * P) * s, HH = (H + 2 * P) * s;
    // posição ao longo da parede, vista de dentro da divisão (da esquerda para a direita de quem olha)
    function pos(it) { var a, b; if (p === 'cima') { a = it.x; b = it.x + it.w; } else if (p === 'baixo') { a = L - it.x - it.w; b = L - it.x; } else if (p === 'esq') { a = C - it.y - it.h; b = C - it.y; } else { a = it.y; b = it.y + it.h; } return [a, b]; }
    function encost(it, m) { return distParede(it, p, L, C) <= (m || 0.4); }
    var pat = '', fill = acab.destaque.cor, padrao = acab.destaque.padrao, id = 'pd' + Math.round(Math.random() * 1e6);
    if (padrao === 'ripado') pat = '<pattern id="' + id + '" width="7" height="10" patternUnits="userSpaceOnUse"><rect width="7" height="10" fill="' + fill + '"/><rect x="5.5" width="1.5" height="10" fill="#00000030"/></pattern>';
    else if (padrao === 'riscas') pat = '<pattern id="' + id + '" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill="' + fill + '"/><rect width="1.2" height="10" fill="#ffffff55"/></pattern>';
    else if (padrao === 'folhagem') pat = '<pattern id="' + id + '" width="60" height="60" patternUnits="userSpaceOnUse"><rect width="60" height="60" fill="#efe7d8"/><path d="M10 50 Q20 20 40 12 Q30 35 10 50Z M35 58 Q45 36 58 34 Q52 50 35 58Z" fill="' + fill + '" opacity=".75"/></pattern>';
    else if (padrao === 'tijolo') pat = '<pattern id="' + id + '" width="24" height="14" patternUnits="userSpaceOnUse"><rect width="24" height="14" fill="#d8cfc4"/><rect x="1" y="1" width="22" height="5.5" fill="' + fill + '"/><rect x="-11" y="7.5" width="22" height="5.5" fill="' + fill + '"/><rect x="13" y="7.5" width="22" height="5.5" fill="' + fill + '"/></pattern>';
    else if (padrao === 'boiserie') pat = '<pattern id="' + id + '" width="70" height="' + (H * s) + '" patternUnits="userSpaceOnUse"><rect width="70" height="' + (H * s) + '" fill="' + fill + '"/><rect x="8" y="' + (0.15 * s) + '" width="54" height="' + (0.55 * s) + '" fill="none" stroke="#00000022" stroke-width="2"/><rect x="8" y="' + (0.95 * s) + '" width="54" height="' + (1.4 * s) + '" fill="none" stroke="#00000022" stroke-width="2"/></pattern>';
    var o = '<svg class="plan alc" viewBox="0 0 ' + W + ' ' + HH + '" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Alçado da parede de destaque"><defs>' + pat + '</defs><g transform="translate(' + P * s + ',' + P * s + ')">';
    o += '<rect x="0" y="0" width="' + len * s + '" height="' + H * s + '" fill="' + (pat ? 'url(#' + id + ')' : fill) + '"/>';
    // vãos
    vaosEm(d, p).forEach(function (v) { var a = v.a, b = v.b; if (p === 'baixo' || p === 'esq') { var t0 = len - b; b = len - a; a = t0; } var top = v.porta ? H - 2.05 : H - 2.2, bot = v.porta ? H : H - 0.9; o += '<rect x="' + a * s + '" y="' + top * s + '" width="' + (b - a) * s + '" height="' + (bot - top) * s + '" fill="' + (v.porta ? '#faf9f6' : '#dbe9f7') + '" stroke="#8a8170" stroke-width="2"/>'; });
    // móveis encostados (silhueta) e decoração da parede
    var lista = its.filter(function (it) { return !it.servico && !CAT[it.id].chao && it.id !== 'almofadas' && it.id !== 'manta' && (CAT[it.id].parede ? it.parede === p : encost(it, it.id === 'planta' ? 0.25 : 0.4)) && !CAT[it.id].teto; });
    lista.sort(function (a, b) { return (CAT[a.id].parede ? 1 : 0) - (CAT[b.id].parede ? 1 : 0); });
    lista.forEach(function (it) {
      var ab = pos(it), a = ab[0], b = ab[1], c0 = CAT[it.id];
      if (it.id === 'quadro') { var z = it.z, h = it.alt, n = it.var === 'triptico' ? 3 : it.var === 'par' ? 2 : 1, gap = 0.06, ww = ((b - a) - gap * (n - 1)) / n; for (var k = 0; k < n; k++) { var xx = a + k * (ww + gap); o += '<rect x="' + xx * s + '" y="' + (H - z - h) * s + '" width="' + ww * s + '" height="' + h * s + '" fill="#f6f2ea" stroke="#3b342a" stroke-width="3"/><rect x="' + (xx + 0.05) * s + '" y="' + (H - z - h + 0.05) * s + '" width="' + (ww - 0.1) * s + '" height="' + (h - 0.1) * s + '" fill="' + ((it.cores || [])[k % 3] || '#c9b79c') + '" fill-opacity=".55"/>'; }
        o += '<line x1="' + (b + 0.12) * s + '" y1="' + H * s + '" x2="' + (b + 0.12) * s + '" y2="' + (H - z - h / 2) * s + '" stroke="#c46a45" stroke-width="1.5" stroke-dasharray="4 3"/><text x="' + (b + 0.16) * s + '" y="' + (H - z - h / 2 + 4) + '" font-size="' + 0.11 * s + '" fill="#c46a45" font-family="Inter,sans-serif">' + Math.round((z + h / 2) * 100) + ' cm</text>'; return; }
      if (it.id === 'cortina') { var ja = it.ja || 0, jl = it.jl || (b - a); o += '<rect x="' + a * s + '" y="' + 0.04 * s + '" width="' + (b - a) * s + '" height="' + 0.03 * s + '" fill="#6b665c"/>'; [[a, a + 0.32], [b - 0.32, b]].forEach(function (q) { o += '<rect x="' + q[0] * s + '" y="' + 0.07 * s + '" width="' + (q[1] - q[0]) * s + '" height="' + (H - 0.08) * s + '" fill="' + (it.cor || '#efe9de') + '" stroke="#b7a98f" stroke-width="1.5"/>'; for (var f = q[0] + 0.06; f < q[1]; f += 0.08) o += '<line x1="' + f * s + '" y1="' + 0.08 * s + '" x2="' + f * s + '" y2="' + (H - 0.02) * s + '" stroke="#00000014" stroke-width="2"/>'; }); return; }
      var hh = it.id === 'planta' ? 1.5 : it.id === 'candeeiro' ? 1.55 : (ALT[it.id] || 0.8), z0 = 0;
      if (c0.sobre) { var base = its.filter(function (q) { return q.id === it.sobre; })[0]; z0 = ALT[it.sobre] || 0.75; hh = it.id === 'candeeiro_mesa' ? 0.5 : it.id === 'planta_peq' ? 0.3 : 0.22; if (it.sobre === 'cabeceira') z0 = 0.55; }
      var col = it.id === 'planta' || it.id === 'planta_peq' ? '#8aa37a' : it.id.indexOf('candeeiro') === 0 ? '#efe2c4' : '#e5dccd';
      if (it.id === 'planta' || it.id === 'planta_peq') { var cw = (b - a), cxp = (a + b) / 2; o += '<rect x="' + (cxp - cw * 0.3) * s + '" y="' + (H - z0 - hh * 0.25) * s + '" width="' + cw * 0.6 * s + '" height="' + hh * 0.25 * s + '" fill="#cdbfa9" stroke="#8a8170" stroke-width="1.5"/><ellipse cx="' + cxp * s + '" cy="' + (H - z0 - hh * 0.62) * s + '" rx="' + cw * 0.55 * s + '" ry="' + hh * 0.38 * s + '" fill="' + col + '" stroke="#56704a" stroke-width="1.5"/>'; return; }
      if (it.id === 'candeeiro_mesa' || it.id === 'candeeiro') { var cx2 = (a + b) / 2; o += '<line x1="' + cx2 * s + '" y1="' + (H - z0) * s + '" x2="' + cx2 * s + '" y2="' + (H - z0 - hh * 0.7) * s + '" stroke="#6b665c" stroke-width="3"/><path d="M' + (cx2 - 0.13) * s + ',' + (H - z0 - hh * 0.62) * s + ' L' + (cx2 + 0.13) * s + ',' + (H - z0 - hh * 0.62) * s + ' L' + (cx2 + 0.09) * s + ',' + (H - z0 - hh) * s + ' L' + (cx2 - 0.09) * s + ',' + (H - z0 - hh) * s + 'Z" fill="' + col + '" stroke="#a16207" stroke-width="1.5"/>'; return; }
      o += '<rect x="' + a * s + '" y="' + (H - z0 - hh) * s + '" width="' + (b - a) * s + '" height="' + hh * s + '" rx="6" fill="' + (c0.cor || col) + '" stroke="#5e5444" stroke-width="2"/>';
      var nm = c0.curto || ''; if (nm && (b - a) > 0.5) o += '<text x="' + (a + b) / 2 * s + '" y="' + (H - z0 - hh / 2 + 0.05) * s + '" text-anchor="middle" font-size="' + 0.13 * s + '" font-weight="600" fill="#3d382f" font-family="Inter,sans-serif">' + esc(nm) + '</text>';
    });
    o += '<line x1="-20" y1="' + H * s + '" x2="' + (len * s + 20) + '" y2="' + H * s + '" stroke="#1a1a1a" stroke-width="5"/><line x1="-20" y1="0" x2="' + (len * s + 20) + '" y2="0" stroke="#1a1a1a" stroke-width="2"/>';
    o += '<text x="' + len * s / 2 + '" y="' + (H * s + 0.25 * s) + '" text-anchor="middle" font-size="' + 0.15 * s + '" fill="#6b7280" font-family="Inter,sans-serif">' + String(Math.round(len * 100) / 100).replace('.', ',') + ' m</text>';
    o += '<text transform="translate(' + (-0.15 * s) + ',' + H * s / 2 + ') rotate(-90)" text-anchor="middle" font-size="' + 0.15 * s + '" fill="#6b7280" font-family="Inter,sans-serif">2,60 m</text>';
    return o + '</g></svg>';
  };

  // ---------- painel de materiais e cores ----------
  M.painel = function (acab) {
    if (!acab) return '';
    var sw = [[acab.parede, 'Paredes', acab.paredeNome]];
    if (acab.destaque) sw.push([acab.destaque.cor, 'Destaque', acab.destaque.nome]);
    sw.push([acab.madeira, 'Madeira', 'Madeira ' + (acab.madeira === '#6e4d33' || acab.madeira === '#7a5a3d' || acab.madeira === '#7b5a3e' || acab.madeira === '#8e6a47' ? 'escura' : 'natural')]);
    sw.push([acab.cortina[0], 'Cortinados', acab.cortina[1]]);
    (acab.almofadas || []).slice(0, 2).forEach(function (c, i) { sw.push([c, i ? 'Apontamento' : 'Têxteis', i ? 'Cor de apontamento' : 'Almofadas e mantas']); });
    sw.push([acab.metal, 'Metal', 'Acabamento metálico']);
    return '<div class="pal">' + sw.map(function (q) { return '<div class="sw"><i style="background:' + q[0] + '"></i><b>' + esc(q[1]) + '</b><span>' + esc(q[2]) + '</span></div>'; }).join('') + '</div>';
  };
})(window);

// ---------- símbolos de arquiteto para os móveis (planta 2D) ----------
(function (G) {
  var M = G.MOB; if (!M) return;
  var K = '#4a4338', SW = 1.6;
  function R(x, y, w, h, f, o) { o = o || {}; return '<rect x="' + x + '" y="' + y + '" width="' + Math.max(0, w) + '" height="' + Math.max(0, h) + '" rx="' + (o.rx || 0) + '" fill="' + (f || 'none') + '" stroke="' + (o.st || K) + '" stroke-width="' + (o.sw || SW) + '"' + (o.da ? ' stroke-dasharray="' + o.da + '"' : '') + (o.op ? ' fill-opacity="' + o.op + '"' : '') + '/>'; }
  function Ln(x1, y1, x2, y2, o) { o = o || {}; return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + (o.st || K) + '" stroke-width="' + (o.sw || 1.2) + '"' + (o.da ? ' stroke-dasharray="' + o.da + '"' : '') + '/>'; }
  function Ci(x, y, r, f, o) { o = o || {}; return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + (f || 'none') + '" stroke="' + (o.st || K) + '" stroke-width="' + (o.sw || SW) + '"/>'; }
  function El(x, y, rx, ry, f) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="' + f + '" stroke="' + K + '" stroke-width="' + SW + '"/>'; }
  function claro(h, k) { var m = /^#?([0-9a-f]{6})$/i.exec(h || ''); if (!m) return h; var n = parseInt(m[1], 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255; r = Math.round(r + (255 - r) * k); g = Math.round(g + (255 - g) * k); b = Math.round(b + (255 - b) * k); return 'rgb(' + r + ',' + g + ',' + b + ')'; }
  // desenha no referencial local: largura W (x), profundidade D (y), costas em y=-D/2, frente em y=+D/2
  function local(id, W, D, s, cor, it) {
    var x0 = -W / 2, y0 = -D / 2, o = '', c = cor || '#ddd', cl = claro(c, 0.25), u = s / 100; // u = 1 cm
    switch (id) {
      case 'sofa': case 'sofa_canto': {
        var bk = Math.min(D * 0.24, 20 * u), ar = Math.min(W * 0.09, 16 * u);
        o += R(x0, y0, W, D, c, { rx: 8 * u });
        o += R(x0 + ar, y0 + bk, W - 2 * ar, D - bk, cl, { rx: 5 * u });
        var n = W > 230 * u ? 3 : 2, cw = (W - 2 * ar) / n; for (var i = 1; i < n; i++) o += Ln(x0 + ar + i * cw, y0 + bk + 3 * u, x0 + ar + i * cw, y0 + D - 3 * u);
        if (id === 'sofa_canto' && D > 120 * u) o += R(x0 + ar, y0 + bk, 80 * u, D - bk, claro(c, 0.15), { rx: 5 * u });
        return o; }
      case 'cadeirao': { var bk2 = D * 0.25, ar2 = W * 0.17; o += R(x0, y0, W, D, c, { rx: 10 * u }); o += R(x0 + ar2, y0 + bk2, W - 2 * ar2, D - bk2 - 2 * u, cl, { rx: 6 * u }); return o; }
      case 'puff': return R(x0, y0, W, D, c, { rx: Math.min(W, D) * 0.3 }) + Ci(0, 0, 1.6 * u, K, { sw: 0 });
      case 'cadeira': case 'cadeira_ext': return R(x0 + 2 * u, y0 + 6 * u, W - 4 * u, D - 6 * u, cl, { rx: 6 * u }) + R(x0, y0, W, 7 * u, c, { rx: 3 * u });
      case 'cadeira_escritorio': { var rr = Math.min(W, D) / 2; var st = ''; for (var k = 0; k < 5; k++) { var a = k * 1.2566 + 0.3; st += Ln(0, 0, Math.cos(a) * rr, Math.sin(a) * rr, { sw: 1.5 }); } return st + Ci(0, 2 * u, rr * 0.62, cl) + '<path d="M' + (-rr * 0.7) + ',' + (-rr * 0.35) + ' Q0,' + (-rr * 1.05) + ' ' + (rr * 0.7) + ',' + (-rr * 0.35) + '" fill="none" stroke="' + K + '" stroke-width="' + 5 * u + '" stroke-linecap="round"/>'; }
      case 'mesa': case 'mesa_apoio': case 'mesa_jantar': case 'varanda': {
        var red = it && it.redonda, ins = Math.min(W, D) * 0.07;
        if (red) return El(0, 0, W / 2, D / 2, c) + '<ellipse cx="0" cy="0" rx="' + (W / 2 - ins) + '" ry="' + (D / 2 - ins) + '" fill="none" stroke="' + K + '" stroke-width="0.8" stroke-opacity=".5"/>';
        return R(x0, y0, W, D, c, { rx: 3 * u }) + R(x0 + ins, y0 + ins, W - 2 * ins, D - 2 * ins, 'none', { sw: 0.8, st: 'rgba(0,0,0,.35)', rx: 2 * u }); }
      case 'cama': case 'cama_solteiro': {
        var hb = 8 * u, pw = (W - 16 * u) / (id === 'cama' ? 2 : 1), ph = 30 * u, fold = y0 + hb + ph + 22 * u;
        o += R(x0, y0, W, D, '#f6f3ee', { rx: 4 * u });
        o += R(x0, y0, W, hb, c, { rx: 3 * u });
        for (var p = 0; p < (id === 'cama' ? 2 : 1); p++) o += R(x0 + 6 * u + p * (pw + 4 * u), y0 + hb + 6 * u, pw - (id === 'cama' ? 2 * u : 0), ph, '#ffffff', { rx: 7 * u, sw: 1.2 });
        o += R(x0 + 1 * u, fold, W - 2 * u, y0 + D - fold - 1 * u, cl, { rx: 3 * u, sw: 1.2 });
        o += '<path d="M' + (x0 + W - 2 * u) + ',' + fold + ' L' + (x0 + W - 32 * u) + ',' + fold + ' L' + (x0 + W - 2 * u) + ',' + (fold + 30 * u) + 'Z" fill="#fff" stroke="' + K + '" stroke-width="1"/>';
        return o; }
      case 'cabeceira': return R(x0, y0, W, D, c, { rx: 2 * u }) + Ln(x0 + 3 * u, y0 + D - 6 * u, x0 + W - 3 * u, y0 + D - 6 * u, { sw: 1 });
      case 'roupeiro': { o += R(x0, y0, W, D, c, { rx: 1 }); o += Ln(x0 + 4 * u, 0, x0 + W - 4 * u, 0, { da: (6 * u) + ' ' + (4 * u) }); var nd = Math.max(2, Math.round(W / (50 * u))); for (var q = 1; q < nd; q++) o += Ln(x0 + q * W / nd, y0 + D - 4 * u, x0 + q * W / nd, y0 + D, { sw: 1.4 }); o += Ln(x0, y0 + D - 4 * u, x0 + W, y0 + D - 4 * u, { sw: 1 }); return o; }
      case 'comoda': case 'aparador': case 'sapateira': case 'consola': case 'secretaria': case 'movel_tv': {
        o += R(x0, y0, W, D, c, { rx: 2 * u }); if (id !== 'secretaria' && id !== 'consola') { o += Ln(x0, y0 + D - 3 * u, x0 + W, y0 + D - 3 * u, { sw: 1 }); var nd2 = Math.max(2, Math.round(W / (45 * u))); for (var j = 1; j < nd2; j++) o += Ln(x0 + j * W / nd2, y0 + D - 3 * u, x0 + j * W / nd2, y0 + D, { sw: 1 }); }
        if (id === 'movel_tv') o += R(-Math.min(W * 0.4, 70 * u), y0 + 4 * u, Math.min(W * 0.8, 140 * u), 4 * u, '#2b2b2b', { sw: 0 });
        if (id === 'secretaria') o += R(x0 + W * 0.3, y0 + 4 * u, W * 0.4, 3 * u, '#2b2b2b', { sw: 0 });
        return o; }
      case 'estante': { o += R(x0, y0, W, D, c, { rx: 1 }); var nv = Math.max(2, Math.round(W / (35 * u))); for (var e = 1; e < nv; e++) o += Ln(x0 + e * W / nv, y0, x0 + e * W / nv, y0 + D, { sw: 1 }); return o; }
      case 'tapete': { o += R(x0, y0, W, D, c, { rx: 2 * u, st: '#b9ad97', sw: 1.2, op: 0.85 }); o += R(x0 + 8 * u, y0 + 8 * u, W - 16 * u, D - 16 * u, 'none', { st: '#b9ad97', sw: 1, da: (4 * u) + ' ' + (3 * u) }); for (var f = x0 + 2 * u; f < x0 + W; f += 4 * u) { o += Ln(f, y0, f, y0 - 4 * u, { st: '#b9ad97', sw: 0.8 }); o += Ln(f, y0 + D, f, y0 + D + 4 * u, { st: '#b9ad97', sw: 0.8 }); } return o; }
      case 'espelho': return R(x0, y0, W, D, '#dfe9ee', { st: '#7a8a92' }) + Ln(x0 + 3 * u, y0 + D / 2, x0 + W - 3 * u, y0 + D / 2, { st: '#ffffff', sw: 1.5 });
      case 'banco': { o += R(x0, y0, W, D, c, { rx: 3 * u }); for (var b = 1; b < 6; b++) o += Ln(x0 + 3 * u, y0 + b * D / 6, x0 + W - 3 * u, y0 + b * D / 6, { sw: 0.7 }); return o; }
      case 'banco_bar': return Ci(0, 0, Math.min(W, D) / 2, cl) + Ci(0, 0, Math.min(W, D) / 2 - 4 * u, 'none', { sw: 0.8 });
      default: return R(x0, y0, W, D, c, { rx: 4 * u });
    }
  }
  M.svgMovel = function (it, s, cor) {
    var r = ((it.rot || 0) % 360 + 360) % 360, sw = r === 90 || r === 270, W = (sw ? it.h : it.w) * s, D = (sw ? it.w : it.h) * s, cx = (it.x + it.w / 2) * s, cy = (it.y + it.h / 2) * s;
    if (it.id === 'candeeiro' && M.svgDeco) return M.svgDeco(it, s);
    return '<g transform="translate(' + cx + ',' + cy + ') rotate(' + (r + 180) + ')">' + local(it.id, W, D, s, cor, it) + '</g>';
  };
})(window);
