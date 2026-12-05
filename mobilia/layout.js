// Catálogo base e disposição automática da mobília (vista de cima). Medidas em metros.
// Convenção: x para a direita (largura L), y para baixo (comprimento C). Paredes: cima (y=0), baixo (y=C), esq (x=0), dir (x=L).
// rot = para onde está virada a frente do móvel: 0 = para cima, 90 = direita, 180 = baixo, 270 = esquerda.
(function (G) {
  var CAT = {
    sofa:          { nome: 'Sofá 3 lugares', curto: 'Sofá', w: 2.2, d: 0.9, preco: 649, cor: '#d9cbb8' },
    cadeirao:      { nome: 'Cadeirão', curto: 'Cadeirão', w: 0.75, d: 0.8, preco: 299, cor: '#c8925e' },
    mesa:          { nome: 'Mesa de centro', curto: 'Mesa centro', w: 0.9, d: 0.9, preco: 179, cor: '#e6dccb', redonda: true },
    movel_tv:      { nome: 'Móvel de TV', curto: 'Móvel TV', w: 1.8, d: 0.4, preco: 249, cor: '#d8b98f' },
    tapete:        { nome: 'Tapete', curto: 'Tapete', w: 2.3, d: 1.6, preco: 159, cor: '#efe8dc', chao: true },
    mesa_jantar:   { nome: 'Mesa de jantar', curto: 'Mesa jantar', w: 1.8, d: 0.9, preco: 459, cor: '#d8b98f' },
    cadeira:       { nome: 'Cadeira de jantar', curto: 'Cadeira', w: 0.48, d: 0.52, preco: 79, cor: '#e3aaa6' },
    cama:          { nome: 'Cama de casal 160 × 200', curto: 'Cama', w: 1.7, d: 2.15, preco: 549, cor: '#dcdad6' },
    cabeceira:     { nome: 'Mesa de cabeceira', curto: 'Cab.', w: 0.45, d: 0.4, preco: 89, cor: '#d8b98f' },
    comoda:        { nome: 'Cómoda', curto: 'Cómoda', w: 1.2, d: 0.45, preco: 289, cor: '#f2f0ec' },
    cama_solteiro: { nome: 'Cama de solteiro 90 × 190', curto: 'Cama', w: 1.0, d: 2.05, preco: 299, cor: '#dcdad6' },
    roupeiro:      { nome: 'Roupeiro', curto: 'Roupeiro', w: 1.0, d: 0.55, preco: 499, cor: '#e9dcc6', alto: true },
    secretaria:    { nome: 'Secretária', curto: 'Secretária', w: 1.2, d: 0.5, preco: 199, cor: '#d8b98f' },
    estante:       { nome: 'Estante', curto: 'Estante', w: 0.8, d: 0.35, preco: 229, cor: '#c9a57a', alto: true },
    aparador:      { nome: 'Aparador', curto: 'Aparador', w: 1.5, d: 0.4, preco: 399, cor: '#b98a5e' },
    varanda:       { nome: 'Conjunto de varanda', curto: 'Mesa', w: 0.7, d: 0.7, preco: 149, cor: '#d8b98f' },
    cadeira_ext:   { nome: 'Cadeira de exterior (incluída)', curto: '', w: 0.45, d: 0.5, preco: 0, cor: '#d8b98f', parte: true },
    mesa_apoio:    { nome: 'Mesa de apoio', curto: '', w: 0.4, d: 0.4, preco: 99, cor: '#cfc7ba', redonda: true },
    candeeiro:     { nome: 'Candeeiro de pé', curto: '', w: 0.32, d: 0.32, preco: 89, cor: '#efe8da', redonda: true },
    puff:          { nome: 'Puff', curto: 'Puff', w: 0.55, d: 0.55, preco: 99, cor: '#e3d9c5' },
    banco_bar:     { nome: 'Banco alto', curto: '', w: 0.45, d: 0.5, preco: 109, cor: '#b49a7c' },
    sofa_canto:    { nome: 'Sofá de canto', curto: 'Sofá', w: 2.8, d: 1.6, preco: 899, cor: '#d9cbb8' },
    consola:       { nome: 'Consola de entrada', curto: 'Consola', w: 1.1, d: 0.38, preco: 199, cor: '#b98a5e' },
    sapateira:     { nome: 'Sapateira', curto: 'Sapat.', w: 0.8, d: 0.35, preco: 99, cor: '#d8b98f' },
    espelho:       { nome: 'Espelho', curto: '', w: 0.8, d: 0.08, preco: 159, cor: '#cfd6da', alto: true },
    banco:         { nome: 'Banco', curto: 'Banco', w: 1.4, d: 0.4, preco: 199, cor: '#e3d9c5' },
    cadeira_escritorio: { nome: 'Cadeira de escritório', curto: '', w: 0.6, d: 0.6, preco: 119, cor: '#3a3a3a' }
  };
  var TIPOS = [['sala', 'Sala'], ['sala_cozinha', 'Sala e cozinha (open space)'], ['estudio', 'T0 / estúdio (tudo junto)'], ['cozinha', 'Cozinha'], ['quarto_casal', 'Quarto de casal / suite'], ['quarto', 'Quarto de solteiro'], ['escritorio', 'Escritório'], ['wc', 'Casa de banho'], ['hall', 'Hall / corredor'], ['lavandaria', 'Lavandaria'], ['varanda', 'Varanda / terraço'], ['outro', 'Outro']];
  var EPS = 0.02, cur = {}, OPT = null, SOFA_CAMA = false;

  // ---------- medidas do modelo em uso ----------
  function D(id) { return cur[id] || CAT[id]; }
  function cands(id, pequenos) {
    var L = OPT && OPT.modelos ? (OPT.modelos(id) || []) : [];
    if (id === 'sofa' && SOFA_CAMA && OPT && OPT.sofaCama) { var sc = OPT.sofaCama() || []; if (sc.length) L = sc; }
    if (!L.length) return [null];
    if (pequenos) { var f = L[0]; L = L.slice(1).sort(function (a, b) { return a.w * a.d - b.w * b.d; }); L.unshift(f); }
    return L;
  }
  function tem(id) { return !(OPT && OPT.modelos) || (OPT.modelos(id) || []).length > 0; }
  function usa(id, m) { if (m) cur[id] = { w: m.w, d: m.d, redonda: m.redonda, m: m.id }; else delete cur[id]; }
  // tenta o modelo escolhido e, se não couber, os outros modelos da mesma categoria
  function tenta(id, fn, pequenos) {
    var L = cands(id, pequenos);
    for (var i = 0; i < L.length; i++) { usa(id, L[i]); var r = fn(); if (r) return r; }
    usa(id, L[0]); return null;
  }

  // ---------- geometria ----------
  function ov(a, b) { return a.x < b.x + b.w - EPS && b.x < a.x + a.w - EPS && a.y < b.y + b.h - EPS && b.y < a.y + a.h - EPS; }
  function inside(r, Z) { return r.x >= -EPS && r.y >= -EPS && r.x + r.w <= Z.L + EPS && r.y + r.h <= Z.C + EPS; }
  function wallLen(Z, p) { return p === 'cima' || p === 'baixo' ? Z.L : Z.C; }
  function perpLen(Z, p) { return p === 'cima' || p === 'baixo' ? Z.C : Z.L; }
  function onWall(Z, p, a, len, dep) {
    if (p === 'cima') return { x: a, y: 0, w: len, h: dep };
    if (p === 'baixo') return { x: a, y: Z.C - dep, w: len, h: dep };
    if (p === 'esq') return { x: 0, y: a, w: dep, h: len };
    return { x: Z.L - dep, y: a, w: dep, h: len };
  }
  function opp(p) { return { cima: 'baixo', baixo: 'cima', esq: 'dir', dir: 'esq' }[p]; }
  function rotOf(p) { return { cima: 180, baixo: 0, esq: 90, dir: 270 }[p]; }
  function frente(r, rot, dep) {
    if (rot === 0) return { x: r.x, y: r.y - dep, w: r.w, h: dep };
    if (rot === 180) return { x: r.x, y: r.y + r.h, w: r.w, h: dep };
    if (rot === 90) return { x: r.x + r.w, y: r.y, w: dep, h: r.h };
    return { x: r.x - dep, y: r.y, w: dep, h: r.h };
  }
  function cen(r) { return { x: r.x + r.w / 2, y: r.y + r.h / 2 }; }
  function dist(a, b) { var p = cen(a), q = cen(b); return Math.hypot(p.x - q.x, p.y - q.y); }
  function doorZones(Z) {
    var L = (Z.portas || []).map(function (d) { var dep = d.abre === 'correr' || d.abre === 'vao' || d.abre === 'fora' ? 0.6 : (d.largura > 1.2 ? 0.9 : Math.max(0.9, d.largura)); return onWall(Z, d.parede, d.inicio - 0.05, d.largura + 0.1, dep); });
    // portas em paredes interiores (divisões em L): reserva o espaço dos dois lados do vão
    (Z.vaosInt || []).forEach(function (v) { var hor = Math.abs(v.y2 - v.y1) < Math.abs(v.x2 - v.x1), w = hor ? v.x2 - v.x1 : v.y2 - v.y1, k = v.abre === 'vao' || v.abre === 'correr' || w > 1.2 ? 0.6 : 0.9; L.push(hor ? { x: v.x1 - 0.05, y: v.y1 - k, w: w + 0.1, h: 2 * k } : { x: v.x1 - k, y: v.y1 - 0.05, w: 2 * k, h: w + 0.1 }); });
    return L;
  }
  // zonas ocupadas que não são móveis: fora da forma real da divisão, pilares, bancadas, lareira, escada…
  function bloq(Z, r) { var B = Z.obst || []; for (var i = 0; i < B.length; i++) if (ov(r, B[i])) return true; return false; }
  // pontos (TV, tomadas, rede) junto a uma parede: devolve as posições ao longo dessa parede
  function pontosParede(Z, p, tipos, tol) {
    tol = tol || 0.45;
    return (Z.pontos || []).filter(function (q) { if (tipos.indexOf(q.tipo) < 0) return false; return p === 'cima' ? q.y < tol : p === 'baixo' ? q.y > Z.C - tol : p === 'esq' ? q.x < tol : q.x > Z.L - tol; })
      .map(function (q) { return p === 'cima' || p === 'baixo' ? q.x : q.y; });
  }
  function temFixo(Z, tipos) { return (Z.fixosT || []).some(function (t) { return tipos.indexOf(t) >= 0; }); }
  function temPonto(Z, tipos) { return (Z.pontos || []).some(function (q) { return tipos.indexOf(q.tipo) >= 0; }); }
  function distPonto(Z, r, tipos) { var c = cen(r), d = 1e9; (Z.pontos || []).forEach(function (q) { if (tipos.indexOf(q.tipo) >= 0) d = Math.min(d, Math.hypot(q.x - c.x, q.y - c.y)); }); return d; }
  function paredes(Z) { return ['cima', 'baixo', 'esq', 'dir'].filter(function (p) { return (Z.abertas || []).indexOf(p) < 0; }); }
  function temVao(Z, p, a, len, lista) { return (lista || []).some(function (v) { return v.parede === p && v.inicio < a + len - 0.02 && v.inicio + v.largura > a + 0.02; }); }

  // ---------- estado da divisão ----------
  function novo(Z) { return { Z: Z, its: [], livres: (Z.zk || []).slice() }; }
  function cabe(P, r, chao) {
    var Z = P.Z; if (!inside(r, Z)) return false;
    if (bloq(Z, r)) return false;
    if (!chao) {
      var dz = doorZones(Z); for (var i = 0; i < dz.length; i++) if (ov(r, dz[i])) return false;
      for (var k = 0; k < P.livres.length; k++) if (ov(r, P.livres[k])) return false;
    }
    for (var j = 0; j < P.its.length; j++) { var q = P.its[j]; if (chao || CAT[q.id].chao) continue; if (ov(r, q)) return false; }
    return true;
  }
  // zona livre à frente (passagem): tem de estar dentro da divisão e sem móveis
  function passagemOk(P, z) {
    if (!z) return true;
    var c = { x: Math.max(0, z.x), y: Math.max(0, z.y), w: 0, h: 0 }; c.w = Math.min(P.Z.L, z.x + z.w) - c.x; c.h = Math.min(P.Z.C, z.y + z.h) - c.y;
    if (c.w < z.w - 0.05 || c.h < z.h - 0.05) return false;
    if (bloq(P.Z, c)) return false;
    return !P.its.some(function (q) { return !CAT[q.id].chao && ov(z, q); });
  }
  function poe(P, id, r, rot, pass, extra) {
    var chao = !!CAT[id].chao, z = pass ? frente(r, rot, pass) : null;
    if (!cabe(P, r, chao) || !passagemOk(P, z)) return null;
    var it = { id: id, x: r.x, y: r.y, w: r.w, h: r.h, rot: rot || 0, m: (cur[id] && cur[id].m) || null };
    if (D(id).redonda) it.redonda = true;
    if (extra) for (var k in extra) it[k] = extra[k];
    if (chao) P.its.unshift(it); else P.its.push(it);
    if (z) P.livres.push(z);
    return it;
  }
  function snap(P) { return { its: P.its.slice(), liv: P.livres.slice() }; }
  function volta(P, sn) { P.its = sn.its; P.livres = sn.liv; }
  function vazio(P, z) { return inside(z, P.Z) && !bloq(P.Z, z) && !P.its.some(function (q) { return !CAT[q.id].chao && ov(z, q); }); }
  function tira(P, its) { P.its = P.its.filter(function (q) { return its.indexOf(q) < 0; }); }

  // melhor lugar encostado a uma parede. o.score(r, p, a) menor = melhor
  function naParede(P, id, o) {
    o = o || {}; var Z = P.Z, d = D(id), len = d.w, dep = d.d, best = null, alto = CAT[id].alto || o.alto;
    (o.paredes || paredes(Z)).forEach(function (p) {
      var Lw = wallLen(Z, p); if (perpLen(Z, p) < dep + (o.pass || 0)) return;
      for (var a = 0; a <= Lw - len + 1e-6; a += 0.05) {
        if (alto && temVao(Z, p, a, len, Z.janelas)) continue;
        var r = onWall(Z, p, a, len, dep), rot = rotOf(p), z = o.pass ? frente(r, rot, o.pass) : null;
        if (!cabe(P, r) || !passagemOk(P, z)) continue;
        var sc = o.score ? o.score(r, p, a) : Math.abs(a + len / 2 - Lw / 2);
        if (!best || sc < best.sc - 1e-9) best = { sc: sc, r: r, p: p, a: a };
      }
    });
    if (!best) return null;
    var it = poe(P, id, best.r, rotOf(best.p), o.pass); if (it) { it.parede = best.p; it.a = best.a; }
    return it;
  }
  function longeDe(alvos) { return function (r) { return -alvos.reduce(function (s, q) { return s + Math.min(4, dist(r, q)); }, 0); }; }

  // ---------- zona de estar ----------
  function estar(P) { return !!tenta('sofa', function () { var sn = snap(P); var ok = estar1(P); if (!ok) volta(P, sn); return ok; }, true); }
  function estar1(P) {
    var Z = P.Z, best = null, S = D('sofa'), T = D('movel_tv');
    [['cima', 'baixo'], ['baixo', 'cima'], ['esq', 'dir'], ['dir', 'esq']].forEach(function (pr) {
      var s = pr[0], t = pr[1], prof = perpLen(Z, s), Ls = wallLen(Z, s);
      if (prof < S.d + 2.0 || Ls < S.w + 0.2) return;
      if ((Z.abertas || []).indexOf(t) >= 0) return; // a TV encosta sempre a uma parede
      var sofaAberto = (Z.abertas || []).indexOf(s) >= 0;
      // posição da TV ao longo da parede (sem janelas), alinhada com o sofá
      var tvA = null, tvd = 1e9, ptv = pontosParede(Z, t, ['tv']), alvo = ptv.length ? ptv : [Ls / 2], semPonto = temPonto(Z, ['tv']) && !ptv.length;
      for (var a = 0; a <= Ls - T.w + 1e-6; a += 0.05) {
        if (temVao(Z, t, a, T.w, Z.janelas)) continue;
        var tr = onWall(Z, t, a, T.w, T.d); if (!cabe(P, tr)) continue;
        var dd = Math.min.apply(null, alvo.map(function (q) { return Math.abs(a + T.w / 2 - q); })); if (dd < tvd) { tvd = dd; tvA = a; }
      }
      if (tvA == null) return;
      if (ptv.length) tvd *= 2;
      var sofaA = Math.min(Math.max(tvA + T.w / 2 - S.w / 2, 0), Ls - S.w);
      var ver = Math.min(Math.max(prof - S.d - T.d, 0), 3.2); // distância sofá-TV desejada (≤ 3,2 m)
      var sc = Math.abs(ver - 2.8) + tvd * 0.3 + (sofaAberto ? 0.3 : 0) + (temVao(Z, s, sofaA, S.w, Z.portas) ? 5 : 0) + (temVao(Z, t, tvA, T.w, Z.portas) ? 5 : 0);
      if (ver < 1.9) sc += 4;
      if (semPonto) sc += 6;
      if (!best || sc < best.sc) best = { sc: sc, s: s, t: t, tvA: tvA, sofaA: sofaA, ver: ver, prof: prof };
    });
    if (!best) return false;
    var s = best.s, t = best.t, hor = s === 'cima' || s === 'baixo';
    var tv = poe(P, 'movel_tv', onWall(Z, t, best.tvA, T.w, T.d), rotOf(t), 0.9);
    // sofá: encostado ou a flutuar para ficar a ~2,8 m da TV
    var flut = Math.max(0, best.prof - S.d - T.d - best.ver), sr = onWall(Z, s, best.sofaA, S.w, S.d);
    if (s === 'cima') sr.y += flut; else if (s === 'baixo') sr.y -= flut; else if (s === 'esq') sr.x += flut; else sr.x -= flut;
    var sofa = poe(P, 'sofa', sr, rotOf(s));
    if (!sofa) return false;
    var dir = { cima: [0, 1], baixo: [0, -1], esq: [1, 0], dir: [-1, 0] }[s];
    var c = cen(sr), fr = { x: c.x + dir[0] * S.d / 2, y: c.y + dir[1] * S.d / 2 };
    // mesa de centro a 45 cm do sofá
    var mesa = tenta('mesa', function () {
      var M = D('mesa'), mw = hor ? M.w : M.d, mh = hor ? M.d : M.w, off = 0.45 + (hor ? mh : mw) / 2;
      var mc = { x: fr.x + dir[0] * off, y: fr.y + dir[1] * off };
      var r = { x: mc.x - mw / 2, y: mc.y - mh / 2, w: mw, h: mh };
      if (tv && Math.abs(hor ? (cen(r).y - cen(tv).y) : (cen(r).x - cen(tv).x)) - (hor ? mh : mw) / 2 - T.d / 2 < 0.8) return null;
      return poe(P, 'mesa', r, 0);
    }, true);
    // tapete centrado na mesa, a apanhar as pernas da frente do sofá
    var T2 = D('tapete'), tw = hor ? T2.w : T2.d, th = hor ? T2.d : T2.w;
    var tc = mesa ? cen(mesa) : { x: fr.x + dir[0] * 0.8, y: fr.y + dir[1] * 0.8 };
    tc.x -= dir[0] * 0.15; tc.y -= dir[1] * 0.15;
    var tr2 = { x: tc.x - tw / 2, y: tc.y - th / 2, w: tw, h: th };
    var dz = doorZones(Z);
    if (inside(tr2, Z) && !dz.some(function (q) { return ov(tr2, q); }) && !(tv && ov(tr2, tv))) poe(P, 'tapete', tr2, hor ? 0 : 90);
    // cadeirão ao lado da mesa, virado para ela
    if (mesa) {
      var C = D('cadeirao'), mc2 = cen(mesa), half = (hor ? mesa.w : mesa.h) / 2, lados = [1, -1];
      var porta = (Z.portas || [])[0];
      if (porta) { var pc = cen(onWall(Z, porta.parede, porta.inicio, porta.largura, 0.1)); if ((hor ? pc.x : pc.y) > (hor ? mc2.x : mc2.y)) lados = [-1, 1]; }
      lados.some(function (sg) {
        var off = half + 0.35 + C.d / 2, r;
        if (hor) r = { x: mc2.x + sg * off - C.d / 2, y: mc2.y - C.w / 2, w: C.d, h: C.w };
        else r = { x: mc2.x - C.w / 2, y: mc2.y + sg * off - C.d / 2, w: C.w, h: C.d };
        return !!poe(P, 'cadeirao', r, hor ? (sg > 0 ? 270 : 90) : (sg > 0 ? 0 : 180));
      });
    }
    // mesa de apoio num topo do sofá e candeeiro de pé no outro
    var topos = [1, -1], feitos = [];
    topos.forEach(function (sg) {
      var id = feitos.indexOf('mesa_apoio') < 0 ? 'mesa_apoio' : 'candeeiro';
      tenta(id, function () {
        var A = D(id), r = hor ? { x: sg > 0 ? sr.x + sr.w + 0.04 : sr.x - 0.04 - A.w, y: c.y - A.d / 2 - dir[1] * (S.d / 2 - A.d / 2 - 0.05), w: A.w, h: A.d }
          : { x: c.x - A.w / 2 - dir[0] * (S.d / 2 - A.w / 2 - 0.05), y: sg > 0 ? sr.y + sr.h + 0.04 : sr.y - 0.04 - A.d, w: A.w, h: A.d };
        var it = poe(P, id, r, rotOf(s)); if (it) feitos.push(id); return it;
      }, true);
    });
    // puff em frente ao cadeirão, do outro lado da mesa (salas com espaço)
    if (mesa && P.its.some(function (q) { return q.id === 'cadeirao'; }) && Z.L * Z.C >= 18) tenta('puff', function () {
      var cad = P.its.filter(function (q) { return q.id === 'cadeirao'; })[0], K = D('puff'), mc3 = cen(mesa), cc = cen(cad), r;
      if (hor) { var sx = cc.x > mc3.x ? -1 : 1, off = (mesa.w / 2) + 0.3 + K.w / 2; r = { x: mc3.x + sx * off - K.w / 2, y: mc3.y - K.d / 2, w: K.w, h: K.d }; }
      else { var sy2 = cc.y > mc3.y ? -1 : 1, off2 = (mesa.h / 2) + 0.3 + K.d / 2; r = { x: mc3.x - K.w / 2, y: mc3.y + sy2 * off2 - K.d / 2, w: K.w, h: K.d }; }
      return poe(P, 'puff', r, 0);
    }, true);
    // estante numa parede lateral livre
    tenta('estante', function () { return naParede(P, 'estante', { pass: 0.6, score: longeDe([sofa]) }); });
    return true;
  }

  // ---------- zona de estar a partir do ponto de TV (TV na parede, sobre a lareira ou num móvel fixo) ----------
  function estarFoco(P) {
    var Z = P.Z, tvs = (Z.pontos || []).filter(function (q) { return q.tipo === 'tv'; });
    if (!tvs.length) return false;
    var sn0 = snap(P);
    var ok = tenta('sofa', function () {
      var S = D('sofa'), best = null;
      tvs.forEach(function (q) {
        // perto de bancadas/ilha = TV da cozinha (menos provável para a zona de estar)
        var cozinha = (Z.fixosR || []).some(function (f) { return (f.tipo === 'bancada' || f.tipo === 'ilha') && Math.hypot(Math.max(f.x - q.x, 0, q.x - f.x - f.w), Math.max(f.y - q.y, 0, q.y - f.y - f.h)) < 1.2; });
        [[0, 1, 0], [0, -1, 180], [1, 0, 270], [-1, 0, 90]].forEach(function (dv) {
          var pr = { x: q.x + dv[0] * 0.35 - 0.2, y: q.y + dv[1] * 0.35 - 0.2, w: 0.4, h: 0.4 };
          if (!inside(pr, Z) || bloq(Z, pr)) return;
          var hor = dv[1] !== 0, sw = hor ? S.w : S.d, sh = hor ? S.d : S.w;
          for (var dd = 3.1; dd >= 2.1; dd -= 0.1) {
            var cx = q.x + dv[0] * (dd + S.d / 2), cy = q.y + dv[1] * (dd + S.d / 2), r = { x: cx - sw / 2, y: cy - sh / 2, w: sw, h: sh };
            if (!cabe(P, r)) continue;
            // corredor livre entre o sofá e a TV
            var meio = hor ? { x: q.x - Math.min(0.5, sw / 2), y: Math.min(q.y, r.y + (dv[1] < 0 ? r.h : 0)) + (dv[1] > 0 ? 0.3 : 0), w: Math.min(1, sw), h: dd - 0.3 } : { x: Math.min(q.x, r.x + (dv[0] < 0 ? r.w : 0)) + (dv[0] > 0 ? 0.3 : 0), y: q.y - Math.min(0.5, sh / 2), w: dd - 0.3, h: Math.min(1, sh) };
            if (!vazio(P, meio)) continue;
            var sc = Math.abs(dd - 2.7) + (cozinha ? 3 : 0);
            if (!best || sc < best.sc) best = { sc: sc, r: r, rot: dv[2], dv: dv, q: q, dd: dd, hor: hor };
            break;
          }
        });
      });
      if (!best) return null;
      var sofa = poe(P, 'sofa', best.r, best.rot); if (!sofa) return null;
      best.sofa = sofa; P._foco = best; return sofa;
    }, true);
    if (!ok) { volta(P, sn0); return false; }
    var b = P._foco, dv = b.dv, q = b.q, hor = b.hor, sr = b.sofa, c = cen(sr);
    var fr = { x: c.x - dv[0] * sr.w / 2 * (hor ? 0 : 1) - dv[0] * 0, y: 0 };
    var frente0 = hor ? { x: c.x, y: dv[1] > 0 ? sr.y : sr.y + sr.h } : { x: dv[0] > 0 ? sr.x : sr.x + sr.w, y: c.y };
    // móvel de TV encostado ao ponto (não à frente da lareira)
    var lareira = (Z.fixosR || []).some(function (f) { return f.tipo === 'lareira' && q.x >= f.x - 0.3 && q.x <= f.x + f.w + 0.3 && q.y >= f.y - 0.3 && q.y <= f.y + f.h + 0.3; });
    var tv = null;
    if (!lareira) tenta('movel_tv', function () { var T = D('movel_tv'), w = hor ? T.w : T.d, h = hor ? T.d : T.w; var r = { x: q.x - w / 2 + (hor ? 0 : (dv[0] > 0 ? w / 2 : -w / 2)), y: q.y - h / 2 + (hor ? (dv[1] > 0 ? h / 2 : -h / 2) : 0), w: w, h: h }; tv = poe(P, 'movel_tv', r, (b.rot + 180) % 360); return tv; }, true);
    // mesa de centro a 45 cm do sofá, virada para a TV
    var mesa = tenta('mesa', function () {
      var M = D('mesa'), mw = hor ? M.w : M.d, mh = hor ? M.d : M.w, off = 0.45 + (hor ? mh : mw) / 2;
      var mc = { x: frente0.x - dv[0] * off, y: frente0.y - dv[1] * off }, r = { x: mc.x - mw / 2, y: mc.y - mh / 2, w: mw, h: mh };
      var lim = Math.hypot(mc.x - q.x, mc.y - q.y) - (hor ? mh : mw) / 2; if (lim < 0.9) return null;
      return poe(P, 'mesa', r, 0);
    }, true);
    // tapete
    var T2 = D('tapete'), tw = hor ? T2.w : T2.d, th = hor ? T2.d : T2.w, tc = mesa ? cen(mesa) : { x: frente0.x - dv[0] * 0.8, y: frente0.y - dv[1] * 0.8 };
    tc.x += dv[0] * 0.15; tc.y += dv[1] * 0.15;
    var tr = { x: tc.x - tw / 2, y: tc.y - th / 2, w: tw, h: th };
    if (inside(tr, Z) && !bloq(Z, tr) && !doorZones(Z).some(function (z) { return ov(tr, z); })) poe(P, 'tapete', tr, hor ? 0 : 90);
    // cadeirão ao lado da mesa
    if (mesa) { var C = D('cadeirao'), m2 = cen(mesa), half = (hor ? mesa.w : mesa.h) / 2;
      [1, -1].some(function (sg) { var off = half + 0.35 + C.d / 2, r = hor ? { x: m2.x + sg * off - C.d / 2, y: m2.y - C.w / 2, w: C.d, h: C.w } : { x: m2.x - C.w / 2, y: m2.y + sg * off - C.d / 2, w: C.w, h: C.d }; return !!poe(P, 'cadeirao', r, hor ? (sg > 0 ? 270 : 90) : (sg > 0 ? 0 : 180)); }); }
    // mesa de apoio e candeeiro nos topos do sofá
    var feitos = [];
    [1, -1].forEach(function (sg) {
      var id = feitos.indexOf('mesa_apoio') < 0 ? 'mesa_apoio' : 'candeeiro';
      tenta(id, function () { var A = D(id), r = hor ? { x: sg > 0 ? sr.x + sr.w + 0.04 : sr.x - 0.04 - A.w, y: c.y - A.d / 2, w: A.w, h: A.d } : { x: c.x - A.w / 2, y: sg > 0 ? sr.y + sr.h + 0.04 : sr.y - 0.04 - A.d, w: A.w, h: A.d }; var it = poe(P, id, r, b.rot); if (it) feitos.push(id); return it; }, true);
    });
    tenta('estante', function () { return naParede(P, 'estante', { pass: 0.6, score: longeDe([sr]) }); });
    delete P._foco;
    return true;
  }

  // ---------- zona de jantar ----------
  function cadeirasAVolta(P, mesa, hor, idCad) {
    var K = D(idCad || 'cadeira'), tw = mesa.w, th = mesa.h, lado = hor ? tw : th, topo = hor ? th : tw, n = 0;
    var nLong = Math.max(1, Math.min(3, Math.floor((lado + 0.05) / 0.6)));
    var quad = lado / topo < 1.3;
    if (idCad === 'cadeira_ext') nLong = 1;
    function sp(k, m) { return m === 1 ? 0 : (k - (m - 1) / 2) * ((lado - 0.5) / (m - 1)); }
    [1, -1].forEach(function (sg) {
      for (var k = 0; k < nLong; k++) {
        var o = sp(k, nLong), c = cen(mesa), r;
        if (hor) r = { x: c.x + o - K.w / 2, y: sg > 0 ? mesa.y + th + 0.05 : mesa.y - 0.05 - K.d, w: K.w, h: K.d };
        else r = { x: sg > 0 ? mesa.x + tw + 0.05 : mesa.x - 0.05 - K.d, y: c.y + o - K.w / 2, w: K.d, h: K.w };
        if (poe(P, idCad || 'cadeira', r, hor ? (sg > 0 ? 0 : 180) : (sg > 0 ? 270 : 90), 0, idCad === 'cadeira_ext' ? { parte: true } : null)) n++;
      }
    });
    if (quad && idCad !== 'cadeira_ext' && topo >= 0.9) [1, -1].forEach(function (sg) {
      var c = cen(mesa), r;
      if (hor) r = { x: sg > 0 ? mesa.x + tw + 0.05 : mesa.x - 0.05 - K.d, y: c.y - K.w / 2, w: K.d, h: K.w };
      else r = { x: c.x - K.w / 2, y: sg > 0 ? mesa.y + th + 0.05 : mesa.y - 0.05 - K.d, w: K.w, h: K.d };
      if (poe(P, idCad || 'cadeira', r, hor ? (sg > 0 ? 270 : 90) : (sg > 0 ? 0 : 180))) n++;
    });
    return n;
  }
  // mesa + cadeiras no melhor sítio livre da zona (afastado do que já existe)
  function mesaLivre(P, idMesa, idCad, pequenos, longe, o) {
    var Z = P.Z; o = o || {};
    return tenta(idMesa, function () {
      var sn = snap(P), T = D(idMesa), hor = Z.L >= Z.C, tw = hor ? T.w : T.d, th = hor ? T.d : T.w, K = D(idCad), m = 0.05 + K.d + (o.recuo == null ? 0.35 : o.recuo), ins = o.inset || 0;
      var best = null;
      for (var x = m + ins; x <= Z.L - tw - m - ins + 1e-6; x += 0.1) for (var y = m + ins; y <= Z.C - th - m - ins + 1e-6; y += 0.1) {
        var r = { x: x, y: y, w: tw, h: th }, caixa = { x: x - m, y: y - m, w: tw + 2 * m, h: th + 2 * m };
        if (!cabe(P, caixa)) continue;
        var c = cen(r), sc = Math.hypot(c.x - Z.L / 2, c.y - Z.C / 2) * 0.4;
        if (longe && longe.length) sc -= longe.reduce(function (s, q) { return s + Math.min(3, dist(r, q)); }, 0);
        if (!best || sc < best.sc) best = { sc: sc, r: r };
      }
      if (!best) return null;
      var mesa = poe(P, idMesa, best.r, 0); if (!mesa) return null;
      var n = cadeirasAVolta(P, mesa, hor, idCad === 'cadeira' ? null : idCad);
      if (n < 2) { volta(P, sn); return null; }
      return mesa;
    }, pequenos);
  }
  function jantar(P, comAparador) {
    var mesa = mesaLivre(P, 'mesa_jantar', 'cadeira', false, P.its.filter(function (q) { return q.id === 'sofa' || q.id === 'movel_tv'; }));
    if (mesa && comAparador) tenta('aparador', function () { return naParede(P, 'aparador', { pass: 0.5, score: function (r) { return dist(r, mesa) < 1.2 ? 9 : dist(r, mesa); } }); }, true);
    return mesa;
  }

  // ---------- quartos ----------
  function cama(P, id, casal) {
    var Z = P.Z;
    return tenta(id, function () {
      var B = D(id), N = D('cabeceira'), best = null, relax = false;
      function corre() {
      paredes(Z).forEach(function (p) {
        var Lw = wallLen(Z, p); if (perpLen(Z, p) < B.d + 0.6) return;
        for (var a = 0; a <= Lw - B.w + 1e-6; a += 0.05) {
          var r = onWall(Z, p, a, B.w, B.d); if (!cabe(P, r)) continue;
          var rot = rotOf(p), pe = frente(r, rot, 0.6);
          if (!vazio(P, pe)) continue;
          // passagens dos lados (60 cm)
          var lados = [], hor = p === 'cima' || p === 'baixo';
          [-1, 1].forEach(function (sg) {
            var z = hor ? { x: sg < 0 ? r.x - 0.6 : r.x + r.w, y: r.y, w: 0.6, h: r.h } : { x: r.x, y: sg < 0 ? r.y - 0.6 : r.y + r.h, w: r.w, h: 0.6 };
            lados.push(vazio(P, z));
          });
          var nl = lados.filter(Boolean).length; if ((casal && !relax) ? nl < 2 : nl < 1) continue;
          var naJanela = temVao(Z, p, a - 0.1, B.w + 0.2, Z.janelas); if (relax && naJanela) continue;
          var nc = 0;[a - 0.05 - N.w, a + B.w + 0.05].forEach(function (b) { if (cabe(P, onWall(Z, p, b, N.w, N.d))) nc++; });
          var canto = Math.min(a, Lw - a - B.w);
          // tomadas e luzes de leitura junto à cabeceira (dos dois lados da cama)
          var pc = pontosParede(Z, p, ['tomada', 'luz_leitura', 'luz_parede'], 0.4), ladosP = 0;
          [[a - 0.75, a + 0.05], [a + B.w - 0.05, a + B.w + 0.75]].forEach(function (iv) { if (pc.some(function (q) { return q >= iv[0] && q <= iv[1]; })) ladosP++; });
          var sc = (temVao(Z, p, a - 0.1, B.w + 0.2, Z.janelas) ? 12 : 0) + (temVao(Z, p, 0, Lw, Z.portas) ? 1.5 : 0)
            + (casal ? (2 - nc) * 1.0 + Math.abs(a + B.w / 2 - Lw / 2) * 0.3 : (1 - Math.min(1, nc)) * 0.8 + canto * 0.4);
          // longe da porta (a porta deve ver o pé ou o lado da cama, não a cabeceira encostada à porta)
          (Z.portas || []).forEach(function (d) { var dc = cen(onWall(Z, d.parede, d.inicio, d.largura, 0.1)); if (Math.hypot(dc.x - cen(r).x, dc.y - cen(r).y) < 1.2) sc += 1; });
          sc -= ladosP * 1.1;
          if (relax) sc += 3;
          if (!best || sc < best.sc - 1e-9) best = { sc: sc, p: p, a: a, r: r, lados: lados, janela: naJanela };
        }
      });
      }
      corre();
      if (!best || best.janela) { var b0 = best; best = null; relax = true; corre(); if (!best) best = b0; }
      if (!best) return null;
      var it = poe(P, id, best.r, rotOf(best.p)); if (!it) return null;
      it.parede = best.p; it.a = best.a; it.lados = best.lados;
      // passagens dos lados e aos pés ficam reservadas
      var hor = best.p === 'cima' || best.p === 'baixo', r = best.r;
      [-1, 1].forEach(function (sg, i) { if (!best.lados[i]) return; P.livres.push(hor ? { x: sg < 0 ? r.x - 0.6 : r.x + r.w, y: r.y + N.d + 0.02, w: 0.6, h: r.h - N.d - 0.02 } : { x: r.x + N.d + 0.02, y: sg < 0 ? r.y - 0.6 : r.y + r.h, w: r.w - N.d - 0.02, h: 0.6 }); });
      P.livres.push(frente(r, rotOf(best.p), 0.6));
      return it;
    });
  }
  function cabeceiras(P, b, ambas) {
    var Z = P.Z, N = D('cabeceira'), n = 0, B = { w: b.parede === 'cima' || b.parede === 'baixo' ? b.w : b.h };
    var ordem = [-1, 1];
    if (!ambas) { var Lw = wallLen(Z, b.parede); ordem = (b.a > Lw - b.a - B.w) ? [-1] : [1]; }
    ordem.forEach(function (sg) {
      var a = sg < 0 ? b.a - 0.03 - N.w : b.a + B.w + 0.03, r = onWall(Z, b.parede, a, N.w, N.d);
      // as passagens laterais deixam lugar à mesa de cabeceira
      var sv = P.livres; P.livres = sv.filter(function (z) { return !ov(z, r); });
      var ok = poe(P, 'cabeceira', r, rotOf(b.parede)); P.livres = sv; if (ok) n++;
    });
    return n;
  }
  function quartoCasal(P) {
    var b = cama(P, 'cama', true); if (!b) b = cama(P, 'cama', false); if (!b) { quartoSolteiro(P); return; }
    cabeceiras(P, b, true);
    if (!temFixo(P.Z, ['roupeiro', 'armario'])) tenta('roupeiro', function () { return naParede(P, 'roupeiro', { pass: 0.75, score: function (r, p, a) { return (p === b.parede ? 2 : 0) + Math.min(a, wallLen(P.Z, p) - a - r.w - 0) * 0.3; } }); }, true);
    tenta('comoda', function () { return naParede(P, 'comoda', { pass: 0.7, score: function (r, p) { return (p === opp(b.parede) ? 0 : 1) + Math.abs(dist(r, b) - 2) * 0.2; } }); }, true);
    if (tem('banco')) bancoPe(P, b);
    if (tem('espelho') && P.Z.L * P.Z.C >= 11) tenta('espelho', function () { return naParede(P, 'espelho', { pass: 0.8 }); }, true);
  }
  // banco aos pés da cama
  function bancoPe(P, b) {
    return tenta('banco', function () {
      var K = D('banco'); if (K.w > b.w + 0.02) return null; var c = cen(b), r, rot = b.rot;
      if (rot === 0) r = { x: c.x - K.w / 2, y: b.y - 0.06 - K.d, w: K.w, h: K.d };
      else if (rot === 180) r = { x: c.x - K.w / 2, y: b.y + b.h + 0.06, w: K.w, h: K.d };
      else if (rot === 90) r = { x: b.x + b.w + 0.06, y: c.y - K.w / 2, w: K.d, h: K.w };
      else r = { x: b.x - 0.06 - K.d, y: c.y - K.w / 2, w: K.d, h: K.w };
      var sv = P.livres; P.livres = sv.filter(function (z) { return !ov(z, r); }); var it = poe(P, 'banco', r, rot, 0.55); P.livres = it ? P.livres : sv; return it;
    }, true);
  }
  function secretariaCom(P, cadeiraId) {
    var Z = P.Z; if (!cadeiraId && tem('cadeira_escritorio')) cadeiraId = 'cadeira_escritorio';
    var s = tenta('secretaria', function () {
      return naParede(P, 'secretaria', { pass: 0.85, score: function (r, p, a) { var w = temVao(Z, p, a, r.w > r.h ? r.w : r.h, Z.janelas) ? -2 : 0; var rd = temPonto(Z, ['rede']) ? Math.min(3, distPonto(Z, r, ['rede'])) * 1.2 : (temPonto(Z, ['tomada']) ? Math.min(2, distPonto(Z, r, ['tomada'])) * 0.4 : 0); return w + rd + (P.its.some(function (q) { return q.id === 'sofa' && dist(q, r) < 2; }) ? 2 : 0); } });
    }, true);
    if (!s) return null;
    var K = D(cadeiraId || 'cadeira'), c = cen(s), r, rot = s.rot;
    if (rot === 0) r = { x: c.x - K.w / 2, y: s.y - 0.02 - K.d, w: K.w, h: K.d };
    else if (rot === 180) r = { x: c.x - K.w / 2, y: s.y + s.h + 0.02, w: K.w, h: K.d };
    else if (rot === 90) r = { x: s.x + s.w + 0.02, y: c.y - K.w / 2, w: K.d, h: K.w };
    else r = { x: s.x - 0.02 - K.d, y: c.y - K.w / 2, w: K.d, h: K.w };
    var sv = P.livres; P.livres = sv.filter(function (z) { return !ov(z, r); });
    var cad = poe(P, cadeiraId || 'cadeira', r, (rot + 180) % 360, 0, { secretaria: true }); P.livres = sv;
    return s;
  }
  function quartoSolteiro(P) {
    var Z = P.Z, A = Z.L * Z.C;
    var b = null;
    if (A >= 11.5 && Math.min(Z.L, Z.C) >= 3.0) { b = cama(P, 'cama', true); if (b) { cabeceiras(P, b, true); } }
    if (!b) { b = cama(P, 'cama_solteiro', false); if (b) cabeceiras(P, b, false); }
    if (!b) return;
    if (!temFixo(P.Z, ['roupeiro', 'armario'])) tenta('roupeiro', function () { return naParede(P, 'roupeiro', { pass: 0.75, score: function (r, p, a) { return Math.min(a, wallLen(Z, p) - a - (p === 'cima' || p === 'baixo' ? r.w : r.h)) * 0.3; } }); }, true);
    secretariaCom(P);
    if (b.id === 'cama') tenta('comoda', function () { return naParede(P, 'comoda', { pass: 0.7 }); }, true);
  }
  function escritorio(P) {
    var Z = P.Z;
    secretariaCom(P);
    tenta('estante', function () { return naParede(P, 'estante', { pass: 0.6 }); }, true);
    if (Z.L * Z.C >= 9) {
      var C = D('cadeirao'), best = null;
      paredes(Z).forEach(function (p) {
        var Lw = wallLen(Z, p);
        [0.15, Lw - C.w - 0.15].forEach(function (a) { var r = onWall(Z, p, a, C.w, C.d); if (cabe(P, r) && (!best)) best = { r: r, p: p }; });
      });
      if (best) { var cz = poe(P, 'cadeirao', best.r, rotOf(best.p)); if (cz) tenta('candeeiro', function () { var A = D('candeeiro'); var cands = [onWall(Z, best.p, Math.max(0, (best.p === 'cima' || best.p === 'baixo' ? cz.x : cz.y) - A.w - 0.05), A.w, A.d), onWall(Z, best.p, (best.p === 'cima' || best.p === 'baixo' ? cz.x + cz.w : cz.y + cz.h) + 0.05, A.w, A.d)]; for (var i = 0; i < 2; i++) { var it = poe(P, 'candeeiro', cands[i], rotOf(best.p)); if (it) return it; } return null; }, true); }
    }
    if (Z.L * Z.C >= 12) tenta('aparador', function () { return naParede(P, 'aparador', { pass: 0.5 }); }, true);
  }
  function hall(P) {
    var Z = P.Z, estreito = Math.min(Z.L, Z.C), A = Z.L * Z.C, ok = null;
    if (estreito < 1.1) return;
    function centro(id) { var d = D(id); return function (r, p, a) { return -wallLen(Z, p) * 0.2 + Math.abs(a + d.w / 2 - wallLen(Z, p) / 2) * 0.1; }; }
    if (tem('consola') && (estreito < 1.7 || !tem('aparador'))) ok = tenta('consola', function () { var d = D('consola'); if (estreito - d.d < 0.8) return null; return naParede(P, 'consola', { pass: 0.8, score: centro('consola') }); }, true);
    if (!ok && estreito >= 1.25) ok = tenta('aparador', function () { var d = D('aparador'); if (estreito - d.d < 0.9) return null; return naParede(P, 'aparador', { pass: 0.85, score: centro('aparador') }); }, true);
    if (tem('sapateira') && A >= 3) tenta('sapateira', function () { var d = D('sapateira'); if (estreito - d.d < 0.8) return null; return naParede(P, 'sapateira', { pass: 0.8 }); }, true);
    if (tem('espelho')) tenta('espelho', function () { return naParede(P, 'espelho', { pass: 0.8 }); }, true);
    if (tem('banco') && A >= 5) tenta('banco', function () { var d = D('banco'); if (estreito - d.d < 0.9) return null; return naParede(P, 'banco', { pass: 0.9 }); }, true);
  }
  function varanda(P) {
    var Z = P.Z; if (Math.min(Z.L, Z.C) < 1.15 || Z.L * Z.C < 2.4) return;
    tenta('varanda', function () {
      var T = D('varanda'), K = D('cadeira_ext'), best = null;
      [Z.L >= Z.C, Z.L < Z.C].forEach(function (hor) {
        var caixa = hor ? { w: T.w + 2 * (K.d + 0.03), h: Math.max(T.d, K.w) } : { w: Math.max(T.w, K.w), h: T.d + 2 * (K.d + 0.03) };
        for (var x = 0.03; x <= Z.L - caixa.w - 0.03 + 1e-6; x += 0.05) for (var y = 0.03; y <= Z.C - caixa.h - 0.03 + 1e-6; y += 0.05) {
          var bx = { x: x, y: y, w: caixa.w, h: caixa.h }; if (!cabe(P, bx)) continue;
          var sc = Math.abs(cen(bx).x - Z.L / 2) * 0.5 + Math.abs(cen(bx).y - Z.C / 2) * 0.5 + (hor === (Z.L >= Z.C) ? 0 : 0.5); if (!best || sc < best.sc) best = { sc: sc, b: bx, hor: hor };
        }
      });
      if (!best) return null;
      var bx = best.b, hor = best.hor, r = hor ? { x: bx.x + K.d + 0.03, y: bx.y + (bx.h - T.d) / 2, w: T.w, h: T.d } : { x: bx.x + (bx.w - T.w) / 2, y: bx.y + K.d + 0.03, w: T.w, h: T.d };
      var mesa = poe(P, 'varanda', r, 0); if (!mesa) return null;
      [1, -1].forEach(function (sg) {
        var c = cen(mesa), q = hor ? { x: sg > 0 ? mesa.x + mesa.w + 0.03 : mesa.x - 0.03 - K.d, y: c.y - K.w / 2, w: K.d, h: K.w } : { x: c.x - K.w / 2, y: sg > 0 ? mesa.y + mesa.h + 0.03 : mesa.y - 0.03 - K.d, w: K.w, h: K.d };
        poe(P, 'cadeira_ext', q, hor ? (sg > 0 ? 270 : 90) : (sg > 0 ? 0 : 180), 0, { parte: true });
      });
      return mesa;
    }, true);
  }

  // ---------- divisões grandes: zona de estar + zona de jantar ----------
  function sub(Z, x0, y0, x1, y1) {
    function vao(v) {
      var o = { parede: v.parede, inicio: v.inicio, largura: v.largura };
      if (v.parede === 'cima' && y0 > 0 || v.parede === 'baixo' && y1 < Z.C || v.parede === 'esq' && x0 > 0 || v.parede === 'dir' && x1 < Z.L) return null;
      var s = (v.parede === 'cima' || v.parede === 'baixo') ? x0 : y0, e = (v.parede === 'cima' || v.parede === 'baixo') ? x1 : y1;
      if (v.inicio + v.largura <= s || v.inicio >= e) return null;
      o.inicio = Math.max(0, v.inicio - s); o.largura = Math.min(e, v.inicio + v.largura) - Math.max(s, v.inicio); return o;
    }
    var ab = []; if (y0 > 0) ab.push('cima'); if (y1 < Z.C) ab.push('baixo'); if (x0 > 0) ab.push('esq'); if (x1 < Z.L) ab.push('dir');
    var cx = function (r) { var a = Math.max(x0, r.x), b = Math.max(y0, r.y), c = Math.min(x1, r.x + r.w), d = Math.min(y1, r.y + r.h); return c - a > 0.02 && d - b > 0.02 ? { x: a - x0, y: b - y0, w: c - a, h: d - b } : null; };
    return { L: x1 - x0, C: y1 - y0, ox: x0, oy: y0, abertas: ab, portas: (Z.portas || []).map(vao).filter(Boolean), janelas: (Z.janelas || []).map(vao).filter(Boolean),
      obst: (Z.obst || []).map(cx).filter(Boolean), pontos: (Z.pontos || []).filter(function (q) { return q.x >= x0 - 0.3 && q.x <= x1 + 0.3 && q.y >= y0 - 0.3 && q.y <= y1 + 0.3; }).map(function (q) { return { x: q.x - x0, y: q.y - y0, tipo: q.tipo }; }),
      zk: (Z.zk || []).map(cx).filter(Boolean), fixosT: Z.fixosT, vaosInt: (Z.vaosInt || []).map(function (v) { return { x1: v.x1 - x0, y1: v.y1 - y0, x2: v.x2 - x0, y2: v.y2 - y0 }; }) };
  }
  function shift(list, z) { return list.map(function (i) { var o = {}; for (var k in i) o[k] = i[k]; o.x += z.ox; o.y += z.oy; return o; }); }

  // T0 / estúdio: zona de dormir longe da entrada, zona de estar (e refeições) do lado da porta
  function estudio(P) {
    var Z = P.Z, hor = Z.L >= Z.C, longo = hor ? Z.L : Z.C, A = Z.L * Z.C, pt = (Z.portas || [])[0], pc = longo / 2, melhor = null;
    if (pt) { var meio = pt.inicio + pt.largura / 2; pc = hor ? (pt.parede === 'esq' ? 0 : pt.parede === 'dir' ? Z.L : meio) : (pt.parede === 'cima' ? 0 : pt.parede === 'baixo' ? Z.C : meio); }
    [0.4, 0.5, 0.6].forEach(function (k) { [0, 1].forEach(function (troca) {
      var cut = longo * k, za = hor ? sub(Z, 0, 0, cut, Z.C) : sub(Z, 0, 0, Z.L, cut), zb = hor ? sub(Z, cut, 0, Z.L, Z.C) : sub(Z, 0, cut, Z.L, Z.C);
      var zq = troca ? zb : za, ze = troca ? za : zb, Pq = novo(zq), Pe = novo(ze);
      var b = cama(Pq, 'cama', true) || cama(Pq, 'cama', false) || cama(Pq, 'cama_solteiro', false);
      if (b) cabeceiras(Pq, b, b.id === 'cama');
      if (!(temPonto(ze, ['tv']) && estarFoco(Pe))) estar(Pe);
      if (A >= 24) mesaLivre(Pe, 'mesa_jantar', 'cadeira', true, Pe.its.filter(function (q) { return q.id === 'sofa' || q.id === 'movel_tv' || q.id === 'mesa'; }));
      var tem = function (L, id) { return L.some(function (q) { return q.id === id; }); }, all = Pq.its.concat(Pe.its);
      var sc = (b ? 10 : 0) + (b && b.id === 'cama' ? 2 : 0) + (tem(all, 'sofa') || tem(all, 'sofa_canto') ? 8 : 0) + (tem(all, 'movel_tv') ? 2 : 0) + (tem(all, 'mesa') ? 1 : 0) + (tem(all, 'mesa_jantar') ? 1 : 0) + (tem(all, 'cadeirao') ? 0.5 : 0);
      if (b && temVao(zq, b.parede, b.a - 0.1, (b.parede === 'cima' || b.parede === 'baixo' ? b.w : b.h) + 0.2, zq.janelas)) sc -= 20;
      var portaNaCama = troca ? pc >= cut : pc < cut; if (!portaNaCama) sc += 1.5;
      if (!melhor || sc > melhor.sc) melhor = { sc: sc, its: shift(Pq.its, zq).concat(shift(Pe.its, ze)) };
    }); });
    // variantes na divisão inteira: cama primeiro ou zona de estar primeiro
    [0, 1].forEach(function (ordem) {
      var Pt = novo(Z), b = null;
      function fazCama() { b = cama(Pt, 'cama', true) || cama(Pt, 'cama', false) || cama(Pt, 'cama_solteiro', false); if (b) cabeceiras(Pt, b, b.id === 'cama'); }
      function fazEstar() { if (!(temPonto(Z, ['tv']) && estarFoco(Pt))) estar(Pt); }
      if (ordem) { fazEstar(); fazCama(); } else { fazCama(); fazEstar(); }
      var tem = function (id) { return Pt.its.some(function (q) { return q.id === id; }); };
      var sc = (b ? 10 : 0) + (b && b.id === 'cama' ? 2 : 0) + (tem('sofa') || tem('sofa_canto') ? 8 : 0) + (tem('movel_tv') ? 2 : 0) + (tem('mesa') ? 1 : 0) + (tem('cadeirao') ? 0.5 : 0);
      if (b && temVao(Z, b.parede, b.a - 0.1, (b.parede === 'cima' || b.parede === 'baixo' ? b.w : b.h) + 0.2, Z.janelas)) sc -= 20;
      if (!melhor || sc > melhor.sc) melhor = { sc: sc, its: Pt.its.slice() };
    });
    // variante sofá-cama (T0 pequeno): sala completa e o sofá abre em cama
    (function () {
      SOFA_CAMA = true; var Pt = novo(Z); if (!(temPonto(Z, ['tv']) && estarFoco(Pt))) estar(Pt); SOFA_CAMA = false;
      var s1 = Pt.its.filter(function (q) { return q.id === 'sofa'; })[0];
      if (s1 && OPT && OPT.sofaCama && (OPT.sofaCama() || []).length) { s1.sofaCama = true; var sc = 16 + (Pt.its.some(function (q) { return q.id === 'movel_tv'; }) ? 2 : 0) + (Pt.its.some(function (q) { return q.id === 'mesa'; }) ? 1 : 0); if (!melhor || sc > melhor.sc) melhor = { sc: sc, its: Pt.its.slice() }; }
    })();
    // T0 pequeno: se não coube sofá, põe um sofá solto (a servir de divisória), virado para a TV ou para a janela
    if (melhor && !melhor.its.some(function (q) { return q.id === 'sofa' || q.id === 'sofa_canto'; })) {
      var Ps = novo(Z); Ps.its = melhor.its.slice();
      var tv = (Z.pontos || []).filter(function (q) { return q.tipo === 'tv'; })[0], jan = (Z.janelas || [])[0];
      var sf = tenta('sofa', function () {
        var S = D('sofa'), best = null;
        [0, 90, 180, 270].forEach(function (rot) {
          var w = (rot === 0 || rot === 180) ? S.w : S.d, h = (rot === 0 || rot === 180) ? S.d : S.w;
          for (var x = 0.05; x <= Z.L - w - 0.05 + 1e-6; x += 0.1) for (var y = 0.05; y <= Z.C - h - 0.05 + 1e-6; y += 0.1) {
            var r = { x: x, y: y, w: w, h: h }; if (!cabe(Ps, r)) continue;
            var fz = frente(r, rot, 0.85); if (!passagemOk(Ps, fz)) continue;
            var tras = frente(r, (rot + 180) % 360, 0.9), encostado = (rot === 0 && Z.C - (r.y + r.h) < 0.12) || (rot === 180 && r.y < 0.12) || (rot === 90 && r.x < 0.12) || (rot === 270 && Z.L - (r.x + r.w) < 0.12);
            if (!encostado && !passagemOk(Ps, tras)) continue;
            var hz = rot === 0 || rot === 180, ladoA = hz ? { x: r.x - 0.75, y: r.y, w: 0.75, h: r.h } : { x: r.x, y: r.y - 0.75, w: r.w, h: 0.75 }, ladoB = hz ? { x: r.x + r.w, y: r.y, w: 0.75, h: r.h } : { x: r.x, y: r.y + r.h, w: r.w, h: 0.75 };
            if (!passagemOk(Ps, ladoA) && !passagemOk(Ps, ladoB)) continue;
            var c = cen(r), fx = c.x + (rot === 90 ? 1 : rot === 270 ? -1 : 0), fy = c.y + (rot === 0 ? -1 : rot === 180 ? 1 : 0);
            var alvo = tv ? { x: tv.x, y: tv.y } : jan ? cen(onWall(Z, jan.parede, jan.inicio, jan.largura, 0.1)) : { x: Z.L / 2, y: Z.C / 2 };
            var d0 = Math.hypot(alvo.x - c.x, alvo.y - c.y), d1 = Math.hypot(alvo.x - fx, alvo.y - fy);
            var sc = (d1 < d0 ? 0 : 3) + Math.abs(d0 - 2.2) * 0.6 + Math.min(c.x, Z.L - c.x, c.y, Z.C - c.y) * 0.1;
            if (!best || sc < best.sc) best = { sc: sc, r: r, rot: rot };
          }
        });
        return best ? poe(Ps, 'sofa', best.r, best.rot, 0.85) : null;
      }, true);
      if (sf) {
        tenta('mesa', function () { var K = D('mesa'), c = cen(sf), r, rot = sf.rot, g = 0.42;
          if (rot === 0) r = { x: c.x - K.w / 2, y: sf.y - g - K.d, w: K.w, h: K.d }; else if (rot === 180) r = { x: c.x - K.w / 2, y: sf.y + sf.h + g, w: K.w, h: K.d };
          else if (rot === 90) r = { x: sf.x + sf.w + g, y: c.y - K.w / 2, w: K.d, h: K.w }; else r = { x: sf.x - g - K.d, y: c.y - K.w / 2, w: K.d, h: K.w };
          var sv = Ps.livres; Ps.livres = []; var m = poe(Ps, 'mesa', r, 0); Ps.livres = sv; return m; }, true);
        melhor.its = Ps.its;
      }
    }
    return melhor ? melhor.its : [];
  }
  function layout(room, opt) {
    OPT = opt || null; cur = {};
    for (var kk in CAT) { var L0 = cands(kk); if (L0[0]) usa(kk, L0[0]); }
    var ext = function (v) { return !v.interior; }, intr = function (v) { return v.interior && v.x1 != null; };
    var Z = { L: +room.largura || 0, C: +room.comprimento || 0, portas: (room.portas || []).filter(ext), janelas: (room.janelas || []).filter(ext),
      vaosInt: (room.portas || []).filter(intr), obst: (room.fora || []).concat(room.fixos || []).map(function (r) { return { x: +r.x, y: +r.y, w: +r.w, h: +r.h }; }), pontos: room.pontos || [], fixosT: (room.fixos || []).map(function (f) { return f.tipo; }), fixosR: room.fixos || [] };
    // zona de trabalho à frente da cozinha (90 cm): não se põem móveis
    Z.zk = (room.fixos || []).filter(function (f) { return f.tipo === 'bancada' || f.tipo === 'ilha'; }).map(function (f) {
      var x = +f.x, y = +f.y, w = +f.w, h = +f.h, d = [['esq', x], ['dir', Z.L - (x + w)], ['cima', y], ['baixo', Z.C - (y + h)]].sort(function (a, b) { return a[1] - b[1]; })[0][0];
      return d === 'esq' ? { x: x + w, y: y, w: 0.9, h: h } : d === 'dir' ? { x: x - 0.9, y: y, w: 0.9, h: h } : d === 'cima' ? { x: x, y: y + h, w: w, h: 0.9 } : { x: x, y: y - 0.9, w: w, h: 0.9 };
    });
    var A = Z.L * Z.C - (room.fora || []).reduce(function (s, r) { return s + r.w * r.h; }, 0), t = room.tipo;
    if (Z.L < 1 || Z.C < 1) return [];
    var P = novo(Z), out;
    if ((t === 'sala' || t === 'sala_cozinha') && temPonto(Z, ['tv']) && estarFoco(P)) {
      if (A >= 14) mesaLivre(P, 'mesa_jantar', 'cadeira', A < 22, P.its.filter(function (q) { return q.id === 'sofa' || q.id === 'movel_tv' || q.id === 'mesa'; }));
      if (t === 'sala' && A >= 22) { var mj = P.its.filter(function (q) { return q.id === 'mesa_jantar'; })[0]; if (mj) tenta('aparador', function () { return naParede(P, 'aparador', { pass: 0.5, score: function (r) { return dist(r, mj) < 1.2 ? 9 : dist(r, mj); } }); }, true); }
      out = P.its;
    } else if (t === 'sala' || t === 'sala_cozinha') {
      var longo = Math.max(Z.L, Z.C);
      if (longo >= 6 && A >= (t === 'sala' ? 22 : 26)) {
        var hor = Z.L >= Z.C, k = t === 'sala' ? 0.56 : 0.52, cut = longo * k;
        var winA = Z.janelas.filter(function (j) { return j.parede === (hor ? 'esq' : 'cima'); }).length, winB = Z.janelas.filter(function (j) { return j.parede === (hor ? 'dir' : 'baixo'); }).length;
        var ep = winA >= winB, za, zb;
        if (hor) { za = ep ? sub(Z, 0, 0, cut, Z.C) : sub(Z, Z.L - cut, 0, Z.L, Z.C); zb = ep ? sub(Z, cut, 0, Z.L, Z.C) : sub(Z, 0, 0, Z.L - cut, Z.C); }
        else { za = ep ? sub(Z, 0, 0, Z.L, cut) : sub(Z, 0, Z.C - cut, Z.L, Z.C); zb = ep ? sub(Z, 0, cut, Z.L, Z.C) : sub(Z, 0, 0, Z.L, Z.C - cut); }
        var Pa = novo(za), Pb = novo(zb); estar(Pa); jantar(Pb, t === 'sala');
        out = shift(Pa.its, za).concat(shift(Pb.its, zb));
      } else {
        estar(P);
        if (A >= 15) mesaLivre(P, 'mesa_jantar', 'cadeira', true, P.its.filter(function (q) { return q.id === 'sofa' || q.id === 'movel_tv'; }));
        out = P.its;
      }
    } else if (t === 'estudio') { out = estudio(P); }
    else if (t === 'quarto_casal') { quartoCasal(P); out = P.its; }
    else if (t === 'quarto') { quartoSolteiro(P); out = P.its; }
    else if (t === 'escritorio') { escritorio(P); out = P.its; }
    else if (t === 'cozinha') { if (A >= 8) mesaLivre(P, 'mesa_jantar', 'cadeira', true, null, { inset: 0.6, recuo: 0 }); out = P.its; }
    else if (t === 'hall') { hall(P); out = P.its; }
    else if (t === 'varanda') { varanda(P); out = P.its; }
    else out = [];
    // tapetes primeiro (ficam por baixo)
    out.sort(function (a, b) { return (CAT[b.id].chao ? 1 : 0) - (CAT[a.id].chao ? 1 : 0); });
    OPT = null; cur = {};
    return out;
  }
  G.MOB = { CAT: CAT, TIPOS: TIPOS, layout: layout };
})(typeof window !== 'undefined' ? window : globalThis);
