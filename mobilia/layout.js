// Catálogo e disposição automática da mobília (vista de cima). Medidas em metros, preços com IVA.
(function (G) {
  var CAT = {
    sofa:        { nome: 'Sofá 3 lugares em veludo champanhe', curto: 'Sofá', w: 2.2, d: 0.9, preco: 649, cor: '#d9cbb8' },
    cadeirao:    { nome: 'Cadeirão anos 50 em pele e nogueira', curto: 'Cadeirão', w: 0.75, d: 0.8, preco: 299, cor: '#c8925e' },
    mesa:        { nome: 'Mesa de centro em travertino Ø90', curto: 'Mesa centro', w: 0.9, d: 0.9, preco: 179, cor: '#e6dccb', redonda: true },
    movel_tv:    { nome: 'Móvel de TV em carvalho canelado 180 cm', curto: 'Móvel TV', w: 1.8, d: 0.4, preco: 249, cor: '#d8b98f' },
    tapete:      { nome: 'Tapete de lã natural 200 × 290 cm', curto: 'Tapete', w: 2.9, d: 2.0, preco: 159, cor: '#efe8dc', chao: true },
    mesa_jantar: { nome: 'Mesa de jantar em carvalho 180 × 90', curto: 'Mesa jantar', w: 1.8, d: 0.9, preco: 459, cor: '#d8b98f' },
    cadeira:     { nome: 'Cadeira de jantar em veludo rosa', curto: 'Cadeira', w: 0.48, d: 0.52, preco: 79, cor: '#e3aaa6' },
    cama:        { nome: 'Cama de casal 160 × 200 com base estofada', curto: 'Cama', w: 1.7, d: 2.15, preco: 549, cor: '#dcdad6' },
    cabeceira:   { nome: 'Mesa de cabeceira em carvalho', curto: 'Cab.', w: 0.45, d: 0.4, preco: 89, cor: '#d8b98f' },
    comoda:      { nome: 'Cómoda branca com tampo de carvalho 120 cm', curto: 'Cómoda', w: 1.2, d: 0.45, preco: 289, cor: '#f2f0ec' }
  };
  var TIPOS = [['sala', 'Sala'], ['sala_cozinha', 'Sala e cozinha (open space)'], ['cozinha', 'Cozinha'], ['quarto_casal', 'Quarto de casal / suite'], ['quarto', 'Quarto'], ['escritorio', 'Escritório'], ['wc', 'Casa de banho'], ['hall', 'Hall / corredor'], ['lavandaria', 'Lavandaria'], ['varanda', 'Varanda'], ['outro', 'Outro']];
  var EPS = 0.02;
  function ov(a, b) { return a.x < b.x + b.w - EPS && b.x < a.x + a.w - EPS && a.y < b.y + b.h - EPS && b.y < a.y + a.h - EPS; }
  function inside(r, Z) { return r.x >= -EPS && r.y >= -EPS && r.x + r.w <= Z.L + EPS && r.y + r.h <= Z.C + EPS; }
  function wallLen(Z, p) { return p === 'cima' || p === 'baixo' ? Z.L : Z.C; }
  // retângulo encostado a uma parede: a = posição ao longo da parede, len ao longo, dep para dentro
  function onWall(Z, p, a, len, dep) {
    if (p === 'cima') return { x: a, y: 0, w: len, h: dep };
    if (p === 'baixo') return { x: a, y: Z.C - dep, w: len, h: dep };
    if (p === 'esq') return { x: 0, y: a, w: dep, h: len };
    return { x: Z.L - dep, y: a, w: dep, h: len };
  }
  function opp(p) { return { cima: 'baixo', baixo: 'cima', esq: 'dir', dir: 'esq' }[p]; }
  function doorZones(Z) { return (Z.portas || []).map(function (d) { var dep = Math.max(0.9, d.largura); return onWall(Z, d.parede, d.inicio - 0.05, d.largura + 0.1, dep); }); }
  function blocked(Z, p, wins) {
    var b = [];
    (Z.portas || []).forEach(function (d) { if (d.parede === p) b.push([d.inicio - 0.1, d.inicio + d.largura + 0.1]); });
    if (wins) (Z.janelas || []).forEach(function (d) { if (d.parede === p) b.push([d.inicio, d.inicio + d.largura]); });
    return b;
  }
  function segs(Z, p, wins) {
    var L = wallLen(Z, p), b = blocked(Z, p, wins).sort(function (a, c) { return a[0] - c[0]; }), out = [], s = 0;
    b.forEach(function (x) { if (x[0] > s) out.push([s, Math.min(L, x[0])]); s = Math.max(s, x[1]); });
    if (s < L) out.push([s, L]);
    return out.filter(function (x) { return x[1] - x[0] > 0.05; });
  }
  // melhor posição ao longo da parede (perto de "alvo") para um objeto de comprimento len
  function spot(Z, p, len, alvo, wins) {
    var best = null;
    segs(Z, p, wins).forEach(function (s) {
      if (s[1] - s[0] < len - EPS) return;
      var a = Math.min(Math.max(alvo - len / 2, s[0]), s[1] - len), dist = Math.abs(a + len / 2 - alvo);
      if (!best || dist < best.dist) best = { a: a, dist: dist };
    });
    return best;
  }
  function livre(r, Z, placed, ignoreChao) {
    if (!inside(r, Z)) return false;
    var dz = doorZones(Z);
    for (var i = 0; i < dz.length; i++) if (ov(r, dz[i])) return false;
    for (var j = 0; j < placed.length; j++) { if (ignoreChao && CAT[placed[j].id].chao) continue; if (ov(r, placed[j])) return false; }
    return true;
  }
  function item(id, r, rot) { return { id: id, x: r.x, y: r.y, w: r.w, h: r.h, rot: rot || 0 }; }
  function rotOf(p) { return { cima: 180, baixo: 0, esq: 90, dir: 270 }[p]; } // para onde "olha" o móvel encostado à parede

  // ---- zona de estar ----
  function estar(Z) {
    var S = CAT.sofa, T = CAT.movel_tv, best = null;
    [['cima', 'baixo'], ['baixo', 'cima'], ['esq', 'dir'], ['dir', 'esq']].forEach(function (pr) {
      var s = pr[0], t = pr[1], dist = (s === 'cima' || s === 'baixo') ? Z.C : Z.L, Ls = wallLen(Z, s);
      if (dist < 2.3) return;
      var sp = spot(Z, s, S.w, Ls / 2, false); if (!sp) return;
      var tvAberta = (Z.abertas || []).indexOf(t) >= 0;
      var tp = tvAberta ? null : (spot(Z, t, T.w, sp.a + S.w / 2, true) || spot(Z, t, T.w, sp.a + S.w / 2, false));
      var sc = Math.abs(dist - 3.4) + (tp ? 0 : 3) + (blocked(Z, s, true).length > blocked(Z, s, false).length ? 0.4 : 0) + sp.dist * 0.3 + (tp ? tp.dist * 0.3 : 0);
      if (!best || sc < best.sc) best = { sc: sc, s: s, t: t, sp: sp, tp: tp, dist: dist };
    });
    if (!best) return [];
    var placed = [], s = best.s, t = best.t;
    var dep = Math.min(best.dist > 4.8 ? (best.dist - 3.6) : 0, best.dist - 2.3); // sofá a flutuar se a sala for muito funda
    var sr = onWall(Z, s, best.sp.a, S.w, S.d);
    if (dep > 0) { if (s === 'cima') sr.y += dep; else if (s === 'baixo') sr.y -= dep; else if (s === 'esq') sr.x += dep; else sr.x -= dep; }
    if (!livre(sr, Z, placed)) return [];
    placed.push(item('sofa', sr, rotOf(s)));
    var tr = null;
    if (best.tp) { tr = onWall(Z, t, best.tp.a, T.w, T.d); if (livre(tr, Z, placed)) placed.push(item('movel_tv', tr, rotOf(t))); else tr = null; }
    // mesa de centro entre o sofá e a TV
    var hor = (s === 'cima' || s === 'baixo'), cx = sr.x + sr.w / 2, cy = sr.y + sr.h / 2, M = CAT.mesa;
    var front = s === 'cima' ? sr.y + sr.h : s === 'baixo' ? sr.y : s === 'esq' ? sr.x + sr.w : sr.x;
    var dirv = (s === 'cima' || s === 'esq') ? 1 : -1;
    var mc = front + dirv * (0.42 + M.d / 2);
    var mr = hor ? { x: cx - M.w / 2, y: mc - M.d / 2, w: M.w, h: M.d } : { x: mc - M.w / 2, y: cy - M.d / 2, w: M.w, h: M.d };
    var tvFront = tr ? (t === 'cima' ? tr.y + tr.h : t === 'baixo' ? tr.y : t === 'esq' ? tr.x + tr.w : tr.x) : null;
    var gapOk = tvFront == null || Math.abs(tvFront - (mc + dirv * M.d / 2)) >= 1.0;
    var temMesa = false;
    if (gapOk && livre(mr, Z, placed)) { placed.push(item('mesa', mr)); temMesa = true; }
    // tapete por baixo da mesa, paralelo ao sofá
    var TP = CAT.tapete, tcx = temMesa ? mr.x + mr.w / 2 : cx, tcy = temMesa ? mr.y + mr.h / 2 : cy;
    if (hor) tcy -= dirv * 0.15; else tcx -= dirv * 0.15;
    var trp = hor ? { x: tcx - TP.w / 2, y: tcy - TP.d / 2, w: TP.w, h: TP.d } : { x: tcx - TP.d / 2, y: tcy - TP.w / 2, w: TP.d, h: TP.w };
    var dz = doorZones(Z), tok = inside(trp, Z) && !dz.some(function (q) { return ov(trp, q); }) && !(tr && ov(trp, tr));
    if (tok && temMesa) placed.unshift(item('tapete', trp, hor ? 0 : 90));
    // cadeirão ao lado da mesa
    if (temMesa) {
      var C = CAT.cadeirao, off = M.w / 2 + 0.35 + C.w / 2;
      [1, -1].some(function (sg) {
        var r = hor ? { x: cx + sg * off - C.w / 2, y: mc - C.d / 2, w: C.w, h: C.d } : { x: mc - C.d / 2, y: cy + sg * off - C.w / 2, w: C.d, h: C.w };
        if (livre(r, Z, placed, true)) { placed.push(item('cadeirao', r, hor ? (sg > 0 ? 270 : 90) : (sg > 0 ? 180 : 0))); return true; }
        return false;
      });
    }
    return placed;
  }
  // ---- zona de jantar ----
  function jantar(Z, seis) {
    var T = CAT.mesa_jantar, K = CAT.cadeira, hor = Z.L >= Z.C;
    var tw = hor ? T.w : T.d, th = hor ? T.d : T.w, need = 0.85;
    if ((hor ? Z.C : Z.L) < T.d + 2 * need || (hor ? Z.L : Z.C) < T.w + 0.5) return [];
    var r = { x: Z.L / 2 - tw / 2, y: Z.C / 2 - th / 2, w: tw, h: th };
    var placed = [];
    if (!livre(r, Z, placed)) { // tenta encostar um pouco para fugir de portas
      var ok = false;[-0.6, 0.6, -1.2, 1.2].some(function (d) { var q = hor ? { x: r.x + d, y: r.y, w: tw, h: th } : { x: r.x, y: r.y + d, w: tw, h: th }; if (livre(q, Z, placed)) { r = q; ok = true; return true; } return false; }); if (!ok) return [];
    }
    placed.push(item('mesa_jantar', r, hor ? 0 : 90));
    var pos = seis ? [-0.6, 0, 0.6] : [-0.42, 0.42];
    pos.forEach(function (o) {
      [1, -1].forEach(function (sg) {
        var c = hor ? { x: r.x + tw / 2 + o - K.w / 2, y: sg > 0 ? r.y + th + 0.08 : r.y - 0.08 - K.d, w: K.w, h: K.d }
          : { x: sg > 0 ? r.x + tw + 0.08 : r.x - 0.08 - K.d, y: r.y + th / 2 + o - K.w / 2, w: K.d, h: K.w };
        if (livre(c, Z, placed)) placed.push(item('cadeira', c, hor ? (sg > 0 ? 180 : 0) : (sg > 0 ? 90 : 270)));
      });
    });
    return placed;
  }
  // ---- quarto ----
  function quarto(Z, casal) {
    var B = CAT.cama, N = CAT.cabeceira, O = CAT.comoda, best = null;
    ['cima', 'esq', 'dir', 'baixo'].forEach(function (p) {
      var perp = (p === 'cima' || p === 'baixo') ? Z.C : Z.L; if (perp < B.d + 0.6) return;
      var Lw = wallLen(Z, p);
      for (var a = 0; a <= Lw - B.w + 1e-6; a += 0.05) {
        var r = onWall(Z, p, a, B.w, B.d); if (!livre(r, Z, [])) continue;
        var nc = 0;[a - 0.05 - N.w, a + B.w + 0.05].forEach(function (b) { var q = onWall(Z, p, b, N.w, N.d); if (livre(q, Z, [r])) nc++; });
        var win = (Z.janelas || []).some(function (j) { return j.parede === p && j.inicio < a + B.w && j.inicio + j.largura > a; });
        var sc = (2 - nc) * 0.9 + (win ? 0.8 : 0) + Math.abs(a + B.w / 2 - Lw / 2) * 0.25 + (blocked(Z, p, false).length ? 0.3 : 0);
        if (!best || sc < best.sc - 1e-9) best = { sc: sc, p: p, a: a, r: r };
      }
    });
    if (!best) return [];
    var placed = [item('cama', best.r, rotOf(best.p))], p = best.p;
    [-1, 1].forEach(function (sg) {
      var a = sg < 0 ? best.a - 0.05 - N.w : best.a + B.w + 0.05, r = onWall(Z, p, a, N.w, N.d);
      if (livre(r, Z, placed)) placed.push(item('cabeceira', r, rotOf(p)));
    });
    // cómoda: parede em frente à cama (com passagem) ou paredes laterais
    var cands = [];
    var o = opp(p), perp = (p === 'cima' || p === 'baixo') ? Z.C : Z.L;
    if (perp - B.d >= O.d + 0.7) cands.push([o, best.a + B.w / 2]);
    [p === 'cima' || p === 'baixo' ? 'esq' : 'cima', p === 'cima' || p === 'baixo' ? 'dir' : 'baixo'].forEach(function (w) { cands.push([w, wallLen(Z, w) / 2]); });
    cands.some(function (c) {
      var L = wallLen(Z, c[0]);
      for (var k = 0; k < 9; k++) {
        var alvo = Math.min(L - O.w / 2, Math.max(O.w / 2, c[1] + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.4));
        var sp = spot(Z, c[0], O.w, alvo, false); if (!sp) continue;
        var r = onWall(Z, c[0], sp.a, O.w, O.d), lado = { x: r.x - 0.5, y: r.y - 0.5, w: r.w + 1, h: r.h + 1 };
        if (livre(r, Z, placed) && !placed.some(function (q) { return q.id === 'cama' && ov(lado, q); })) { placed.push(item('comoda', r, rotOf(c[0]))); return true; }
      }
      return false;
    });
    return placed;
  }
  function sub(Z, x0, y0, x1, y1) {
    function vao(v) {
      var o = { parede: v.parede, inicio: v.inicio, largura: v.largura };
      if (v.parede === 'cima' && y0 > 0 || v.parede === 'baixo' && y1 < Z.C || v.parede === 'esq' && x0 > 0 || v.parede === 'dir' && x1 < Z.L) return null;
      var s = (v.parede === 'cima' || v.parede === 'baixo') ? x0 : y0, e = (v.parede === 'cima' || v.parede === 'baixo') ? x1 : y1;
      if (v.inicio + v.largura <= s || v.inicio >= e) return null;
      o.inicio = Math.max(0, v.inicio - s); o.largura = Math.min(e, v.inicio + v.largura) - Math.max(s, v.inicio); return o;
    }
    var ab = []; if (y0 > 0) ab.push('cima'); if (y1 < Z.C) ab.push('baixo'); if (x0 > 0) ab.push('esq'); if (x1 < Z.L) ab.push('dir');
    return { L: x1 - x0, C: y1 - y0, ox: x0, oy: y0, abertas: ab, portas: (Z.portas || []).map(vao).filter(Boolean), janelas: (Z.janelas || []).map(vao).filter(Boolean) };
  }
  function shift(list, z) { return list.map(function (i) { return Object.assign({}, i, { x: i.x + z.ox, y: i.y + z.oy }); }); }
  function layout(room) {
    var Z = { L: +room.largura || 0, C: +room.comprimento || 0, portas: room.portas || [], janelas: room.janelas || [] }, A = Z.L * Z.C, t = room.tipo;
    if (Z.L < 1 || Z.C < 1) return [];
    if (t === 'sala' || t === 'sala_cozinha') {
      var longo = Math.max(Z.L, Z.C);
      if (longo >= 6 && A >= (t === 'sala' ? 22 : 26)) {
        var hor = Z.L >= Z.C, k = t === 'sala' ? 0.58 : 0.55, cut = longo * k;
        // estar do lado com mais janela
        var winA = Z.janelas.filter(function (j) { return j.parede === (hor ? 'esq' : 'cima'); }).length, winB = Z.janelas.filter(function (j) { return j.parede === (hor ? 'dir' : 'baixo'); }).length;
        var estarPrimeiro = winA >= winB;
        var za, zb;
        if (hor) { za = estarPrimeiro ? sub(Z, 0, 0, cut, Z.C) : sub(Z, Z.L - cut, 0, Z.L, Z.C); zb = estarPrimeiro ? sub(Z, cut, 0, Z.L, Z.C) : sub(Z, 0, 0, Z.L - cut, Z.C); }
        else { za = estarPrimeiro ? sub(Z, 0, 0, Z.L, cut) : sub(Z, 0, Z.C - cut, Z.L, Z.C); zb = estarPrimeiro ? sub(Z, 0, cut, Z.L, Z.C) : sub(Z, 0, 0, Z.L, Z.C - cut); }
        return shift(estar(za), za).concat(shift(jantar(zb, zb.L * zb.C >= 14), zb));
      }
      return estar(Z);
    }
    if (t === 'quarto_casal' || t === 'quarto') return quarto(Z, t === 'quarto_casal');
    if (t === 'cozinha' && A >= 11 && Math.min(Z.L, Z.C) >= 2.8) {
      // mesa de jantar ao centro só se couber com passagens
      return jantar(Z, false);
    }
    return [];
  }
  G.MOB = { CAT: CAT, TIPOS: TIPOS, layout: layout };
})(typeof window !== 'undefined' ? window : globalThis);
