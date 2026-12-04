// 3D da mobília (three.js r128): cada modelo do catálogo com as suas medidas reais (largura, profundidade, altura), cor e forma.
// window.MOB3D.abrir(divisao, itens, modeloDe)  -> vista 3D da divisão
// window.MOB3D.ficha(elemento, modelo)          -> móvel sozinho a rodar (ficha do produto); devolve função para fechar
// window.MOB3D.miniatura(modelo, px)            -> Promise<dataURL> (imagem do móvel para o catálogo)
(function (G) {
  var URLS = ['https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js', 'https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/controls/OrbitControls.js'];
  var pr = null;
  function libs() {
    if (pr) return pr;
    function um(u) { return new Promise(function (ok, ko) { var s = document.createElement('script'); s.src = u; s.onload = ok; s.onerror = function () { pr = null; ko(); }; document.head.appendChild(s); }); }
    pr = (G.THREE ? Promise.resolve() : um(URLS[0])).then(function () { return G.THREE.OrbitControls ? null : um(URLS[1]); });
    return pr;
  }
  var T;
  var ALT = { sofa: 82, sofa_canto: 80, cadeirao: 75, mesa: 38, mesa_apoio: 50, movel_tv: 50, tapete: 1, mesa_jantar: 76, cadeira: 80, banco_bar: 90, cama: 100, cama_solteiro: 95, cabeceira: 55, comoda: 85, roupeiro: 190, secretaria: 75, estante: 180, aparador: 80, varanda: 72, cadeira_ext: 80, puff: 42, candeeiro: 150 };

  // ---------- materiais ----------
  // ---------- texturas procedimentais (tecido, madeira, pedra, metal) ----------
  var TEX = {}, CTX = { tec: 'tecido', mad: 'liso' };
  function rnd(seed) { var a = seed || 1; return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function textura2(tipo) {
    if (TEX[tipo]) return TEX[tipo];
    var N = 256, cv = document.createElement('canvas'); cv.width = cv.height = N; var x = cv.getContext('2d'), r = rnd(tipo.length * 977 + 13), i, k;
    x.fillStyle = '#ffffff'; x.fillRect(0, 0, N, N);
    function ruido(a, n) { for (i = 0; i < n; i++) { x.fillStyle = 'rgba(0,0,0,' + (r() * a) + ')'; x.fillRect(r() * N, r() * N, 1 + r() * 2, 1 + r() * 2); } }
    if (tipo === 'boucle') { x.lineWidth = 1.2; for (i = 0; i < 2600; i++) { x.strokeStyle = 'rgba(0,0,0,' + (0.03 + r() * 0.06) + ')'; x.beginPath(); x.arc(r() * N, r() * N, 1.2 + r() * 2.4, 0, 6.3); x.stroke(); } ruido(0.05, 3000); }
    else if (tipo === 'chenille') { for (k = 0; k < N; k += 2) { x.fillStyle = 'rgba(0,0,0,' + (0.015 + r() * 0.04) + ')'; x.fillRect(k, 0, 1, N); } ruido(0.04, 3000); }
    else if (tipo === 'linho') { for (k = 0; k < N; k += 3) { x.fillStyle = 'rgba(0,0,0,' + (0.02 + r() * 0.06) + ')'; x.fillRect(0, k, N, 1); x.fillStyle = 'rgba(0,0,0,' + (0.02 + r() * 0.05) + ')'; x.fillRect(k, 0, 1, N); } ruido(0.04, 2000); }
    else if (tipo === 'veludo') { for (i = 0; i < 60; i++) { var g = x.createRadialGradient(r() * N, r() * N, 0, r() * N, r() * N, 30 + r() * 50); g.addColorStop(0, 'rgba(255,255,255,.18)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, N, N); } ruido(0.03, 1500); }
    else if (tipo === 'juta') { for (var a = 0; a < N; a += 6) for (var b = 0; b < N; b += 6) { x.fillStyle = 'rgba(0,0,0,' + (((a + b) / 6) % 2 ? 0.14 : 0.04 + r() * 0.05) + ')'; x.fillRect(a, b, 5, 5); } }
    else if (tipo === 'madeira') { for (k = 0; k < 70; k++) { var y0 = r() * N, amp = 2 + r() * 6, al = 0.03 + r() * 0.1; x.strokeStyle = 'rgba(60,30,10,' + al + ')'; x.lineWidth = 0.6 + r() * 1.8; x.beginPath(); for (var q = 0; q <= N; q += 8) x.lineTo(q, y0 + Math.sin(q / (20 + k % 7 * 6) + k) * amp); x.stroke(); } for (k = 0; k < 4; k++) { x.strokeStyle = 'rgba(60,30,10,.18)'; x.beginPath(); x.ellipse(r() * N, r() * N, 6 + r() * 8, 2 + r() * 3, 0, 0, 6.3); x.stroke(); } }
    else if (tipo === 'pedra') { for (k = 0; k < 40; k++) { x.fillStyle = 'rgba(120,100,70,' + (0.03 + r() * 0.07) + ')'; x.fillRect(0, r() * N, N, 1 + r() * 4); } for (i = 0; i < 260; i++) { x.fillStyle = 'rgba(90,70,50,' + (0.1 + r() * 0.2) + ')'; x.beginPath(); x.ellipse(r() * N, r() * N, 0.6 + r() * 2.2, 0.4 + r(), 0, 0, 6.3); x.fill(); } }
    else if (tipo === 'marmore') { x.lineWidth = 1; for (k = 0; k < 14; k++) { x.strokeStyle = 'rgba(255,255,255,' + (0.15 + r() * 0.3) + ')'; x.beginPath(); var px = r() * N, py = r() * N; x.moveTo(px, py); for (var t = 0; t < 12; t++) { px += (r() - 0.3) * 40; py += (r() - 0.5) * 30; x.lineTo(px, py); } x.stroke(); } ruido(0.05, 1500); }
    else if (tipo === 'metal') { for (k = 0; k < N; k++) { x.fillStyle = 'rgba(0,0,0,' + (r() * 0.06) + ')'; x.fillRect(0, k, N, 1); } }
    else ruido(0.04, 2500);
    var tx = new T.CanvasTexture(cv); tx.wrapS = tx.wrapT = T.RepeatWrapping; var rep = { boucle: 6, chenille: 5, linho: 5, veludo: 1, juta: 4, madeira: 2, pedra: 1, marmore: 1, metal: 1 }[tipo] || 3; tx.repeat.set(rep, rep);
    if (T.sRGBEncoding) tx.encoding = T.sRGBEncoding; tx.anisotropy = 8; return (TEX[tipo] = tx);
  }
  function tecidoDe(m) { var n = ((m && (m.nome + ' ' + (m.desc || ''))) || '').toLowerCase(); if (/bouclé|boucle|ovelha|tosquia|pelo de carneiro/.test(n)) return 'boucle'; if (/chenille|pelúcia|cotelê/.test(n)) return 'chenille'; if (/veludo/.test(n)) return 'veludo'; if (/linho|algodão/.test(n)) return 'linho'; if (/polipele|pele/.test(n)) return 'pele'; if (/juta|vime|rattan|fibra/.test(n)) return 'juta'; return 'tecido'; }
  function madeiraDe(m) { var n = ((m && (m.nome + ' ' + (m.desc || ''))) || '').toLowerCase(); if (/mármore|marmore/.test(n)) return 'marmore'; if (/travertino|pedra|cimento|dolomit/.test(n)) return 'pedra'; if (/madeira|manga|carvalho|acácia|mindi|nogueira|teca|pinho|olmo|freixo|seringueira|borracha|bambu/.test(n)) return 'madeira'; if (/inox|aço|ferro|alumínio|metal/.test(n)) return 'metal'; if (/vidro/.test(n)) return 'vidro'; return 'liso'; }
  // material do corpo do móvel conforme o material do modelo
  function corpo(cor) { var t = CTX.mad; if (t === 'metal') return mat(cor, { r: 0.32, m: 0.75, tex: 'metal' }); if (t === 'vidro') return mat(cor, { r: 0.08, op: 0.7 }); if (t === 'liso') return mat(cor, { r: 0.55 }); return mat(cor, { r: t === 'marmore' ? 0.3 : 0.7, tex: t }); }
  function lin(c) { var k = (c && c.isColor) ? c.clone() : new T.Color(c || '#cccccc'); return k.convertSRGBToLinear(); }
  var cacheMat = {};
  function mat(cor, o) {
    o = o || {}; var key = (cor && cor.isColor ? '#' + cor.getHexString() : cor) + '|' + (o.r == null ? '' : o.r) + '|' + (o.m || '') + '|' + (o.op || '') + '|' + (o.em || '') + '|' + (o.tex || '');
    if (cacheMat[key]) return cacheMat[key];
    var m = new T.MeshStandardMaterial({ color: lin(cor), roughness: o.r == null ? 0.8 : o.r, metalness: o.m || 0, transparent: !!o.op, opacity: o.op || 1 });
    if (o.tex && o.tex !== 'tecido' && o.tex !== 'pele' && o.tex !== 'liso') { var tx = textura2(o.tex); m.map = tx; m.bumpMap = tx; m.bumpScale = /juta/.test(o.tex) ? 0.003 : /boucle/.test(o.tex) ? 0.0012 : 0.0008; }
    else if (o.tex === 'tecido') { var t2 = textura2('ruido'); m.map = t2; m.bumpMap = t2; m.bumpScale = 0.002; }
    m.envMapIntensity = o.m ? 1 : 0.45;
    if (o.em) { m.emissive = lin(o.em); m.emissiveIntensity = 0.5; }
    return (cacheMat[key] = m);
  }
  function tom(hex, f) { var c = new T.Color(hex || '#cccccc'); c.multiplyScalar(f); return c; }
  function sombra(m) { m.castShadow = true; m.receiveShadow = true; return m; }
  function caixa(g, w, h, d, cor, x, y, z, o) { var m = sombra(new T.Mesh(new T.BoxGeometry(Math.max(w, 0.005), Math.max(h, 0.005), Math.max(d, 0.005)), cor && cor.isMaterial ? cor : mat(cor, o))); m.position.set(x || 0, (y || 0) + h / 2, z || 0); g.add(m); return m; }
  function cil(g, r, h, cor, x, y, z, o, seg, r2) { var m = sombra(new T.Mesh(new T.CylinderGeometry(r, r2 == null ? r : r2, Math.max(h, 0.004), seg || 40), cor && cor.isMaterial ? cor : mat(cor, o))); m.position.set(x || 0, (y || 0) + h / 2, z || 0); g.add(m); return m; }
  function elip(g, w, d, h, cor, x, y, z, o) { var m = cil(g, 0.5, h, cor, x, y, z, o); m.scale.set(w, 1, d); return m; }
  // caixa com cantos arredondados (estofos)
  function almofada(g, w, h, d, cor, x, y, z, r) {
    r = Math.min(r == null ? 0.05 : r, w / 2.2, h / 2.2, d / 2.2);
    var s = new T.Shape(), a = -w / 2, b = -h / 2;
    s.moveTo(a + r, b); s.lineTo(a + w - r, b); s.quadraticCurveTo(a + w, b, a + w, b + r); s.lineTo(a + w, b + h - r); s.quadraticCurveTo(a + w, b + h, a + w - r, b + h);
    s.lineTo(a + r, b + h); s.quadraticCurveTo(a, b + h, a, b + h - r); s.lineTo(a, b + r); s.quadraticCurveTo(a, b, a + r, b);
    var geo = new T.ExtrudeGeometry(s, { depth: Math.max(d - 2 * r, 0.01), bevelEnabled: true, bevelThickness: r, bevelSize: r * 0.9, bevelSegments: 3, curveSegments: 6 });
    geo.translate(0, 0, -Math.max(d - 2 * r, 0.01) / 2);
    var tt = CTX.tec, m = sombra(new T.Mesh(geo, mat(cor, tt === 'pele' ? { r: 0.45 } : { r: 0.95, tex: tt }))); m.position.set(x || 0, (y || 0) + h / 2, z || 0); g.add(m); return m;
  }
  // encosto em concha: arco de parede grossa que envolve as costas e os lados
  function concha(g, R, H, y, cor, abre, z) {
    abre = abre || 1.25; var th = 0.07, start = Math.PI / 2 - abre * Math.PI / 2 + Math.PI, len = abre * Math.PI;
    var mt = mat(cor, CTX.tec === 'pele' ? { r: 0.45 } : { r: 0.95, tex: CTX.tec }), mt2 = mat(tom(cor, 0.93), { r: 0.95, tex: CTX.tec });
    var out = sombra(new T.Mesh(new T.CylinderGeometry(R, R, H, 40, 1, true, start, len), mt)); out.material.side = T.DoubleSide;
    var inn = sombra(new T.Mesh(new T.CylinderGeometry(R - th, R - th, H, 40, 1, true, start, len), mt2));
    var topo = sombra(new T.Mesh(new T.RingGeometry(R - th, R, 40, 1, start - Math.PI / 2, len), mt)); topo.rotation.x = -Math.PI / 2; topo.rotation.z = 0; topo.position.y = H / 2; topo.material.side = T.DoubleSide;
    var gg = new T.Group(); gg.add(out); gg.add(inn); gg.add(topo); gg.position.set(0, y + H / 2, z || 0); g.add(gg); return gg;
  }
  function pernas(g, w, d, h, cor, r, ins, o) {
    ins = ins == null ? 0.05 : ins; r = r || 0.02;
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (s) { cil(g, r, h, cor, s[0] * (w / 2 - ins), 0, s[1] * (d / 2 - ins), o, 12, r * 0.8); });
  }
  function corPes(m, def) { var p = m.pes || ''; if (/^#/.test(p)) return p; if (p === 'metal' || m.metal) return '#9a9c9e'; if (m.madeira && /^#/.test(m.madeira)) return m.madeira; return def || '#5a3f2c'; }
  function metalO(m) { return (m.pes === 'metal' || m.metal) ? { r: 0.35, m: 0.45 } : null; }

  // ---------- construtores (frente para +z; W ao longo da frente, D em profundidade, H altura; metros) ----------
  var MOV = {};
  MOV.sofa = function (g, W, D, H, m) {
    var c = m.cor || '#cdbfa8', pes = m.pes || 'escondidos', leg = pes === 'escondidos' ? 0.04 : 0.13, br = m.braco || 'largo', baixo = H < 0.78;
    if (baixo && br !== 'madeira') br = 'redondo';
    var aw = br === 'fino' ? 0.1 : br === 'madeira' ? 0.07 : br === 'redondo' ? (baixo ? 0.27 : 0.24) : 0.2, aH = baixo ? H - 0.02 : Math.min(H, 0.66);
    if (pes === 'escondidos') caixa(g, W - 0.04, leg, D - 0.06, tom(c, 0.55), 0, 0, 0);
    else pernas(g, W, D, leg, corPes(m, '#4a3426'), 0.022, 0.1);
    var baseH = 0.22; almofada(g, W, baseH, D, tom(c, 0.92), 0, leg, 0, 0.04);
    var sy = leg + baseH, sd = D - 0.26, n = W > 2 ? 3 : 2, iw = W - 2 * aw, cw = iw / n;
    for (var i = 0; i < n; i++) { almofada(g, cw - 0.015, 0.14, sd, c, -iw / 2 + cw * (i + 0.5), sy - 0.02, 0.1, 0.06); caixa(g, cw - 0.06, 0.006, 0.006, tom(c, 0.85), -iw / 2 + cw * (i + 0.5), sy + 0.05, 0.1 + sd / 2 + 0.002); }
    var bh = Math.max(H - sy + 0.02, 0.3);
    almofada(g, W - 0.02, bh, baixo ? 0.3 : 0.24, tom(c, 0.96), 0, sy - 0.04, -D / 2 + (baixo ? 0.15 : 0.13), baixo ? 0.13 : 0.08);
    if (!baixo) for (var j = 0; j < n; j++) almofada(g, cw - 0.03, Math.min(bh * 0.7, 0.42), 0.16, tom(c, 1.03), -iw / 2 + cw * (j + 0.5), sy + 0.08, -D / 2 + 0.3, 0.07);
    if (br === 'madeira') [-1, 1].forEach(function (s) { caixa(g, aw, aH - leg, D - 0.04, corPes(m, '#a87a4f'), s * (W / 2 - aw / 2), leg); });
    else [-1, 1].forEach(function (s) { almofada(g, aw, aH - leg, D, c, s * (W / 2 - aw / 2), leg, 0, br === 'redondo' ? aw * 0.45 : 0.05); });
    if (baixo) [-1, 1].forEach(function (s) { almofada(g, 0.42, 0.36, 0.12, tom(c, 1.06), s * (W / 2 - aw - 0.26), sy + 0.06, -D / 2 + 0.36, 0.06); });
  };
  MOV.sofa_canto = function (g, W, D, H, m) {
    var prof = Math.min(1.0, D * 0.55), cw = 0.95, esq = m.chaise !== 'dir';
    var gs = new T.Group(); MOV.sofa(gs, W, prof, H, Object.assign({}, m, { braco: m.braco || 'largo' })); gs.position.z = -D / 2 + prof / 2; g.add(gs);
    var c = m.cor || '#cdbfa8', x = (esq ? -1 : 1) * (W / 2 - cw / 2), len = D - prof + 0.05, z = -D / 2 + prof + len / 2 - 0.05;
    caixa(g, cw, 0.04, len, tom(c, 0.55), x, 0, z);
    almofada(g, cw, 0.22, len, tom(c, 0.92), x, 0.04, z, 0.04);
    almofada(g, cw - 0.06, 0.14, len - 0.04, c, x, 0.24, z, 0.06);
    almofada(g, 0.2, 0.42, len, c, x + (esq ? -1 : 1) * (cw / 2 - 0.1), 0.04, z, 0.06);
  };
  MOV.cadeirao = function (g, W, D, H, m) {
    var c = m.cor || '#c8925e', f = m.forma || 'pernas', wood = m.madeira || '#8a6240';
    if (/jolie|evani|matilda|liara|sernin|tatiana|amanda/i.test(m.nome || '')) {
      var R = Math.min(W, D) / 2, gir = f === 'giratoria' || /girat/i.test(m.nome || '');
      if (gir) { cil(g, R * 0.6, 0.025, '#3a3a3a', 0, 0, 0, { r: 0.35, m: 0.6 }); cil(g, 0.04, 0.2, '#3a3a3a', 0, 0.025, 0, { r: 0.35, m: 0.6 }); }
      else pernas(g, W * 0.82, D * 0.82, 0.2, corPes(m, '#2b2b2b'), 0.016, 0.06, /ferro|aço/i.test(m.nome || '') ? { r: 0.35, m: 0.5 } : null);
      var sy2 = 0.22; var as = elip(g, W, D, 0.2, c, 0, sy2, 0, { r: 0.95, tex: CTX.tec }); cil(g, R * 0.88, 0.1, tom(c, 1.04), 0, sy2 + 0.18, 0.04, { r: 0.95, tex: CTX.tec });
      var cc = concha(g, R, Math.max(H - sy2 - 0.18, 0.3), sy2 + 0.18, c, 1.3); cc.scale.set(W / (2 * R), 1, D / (2 * R));
      return;
    }
    if (f === 'giratoria') { cil(g, Math.min(W, D) * 0.32, 0.03, '#3a3a3a', 0, 0, 0, { r: 0.4, m: 0.6 }); cil(g, 0.04, 0.16, '#3a3a3a', 0, 0.03, 0, { r: 0.4, m: 0.6 }); }
    else if (f === 'madeira') { [-1, 1].forEach(function (s) { caixa(g, 0.05, 0.6, D, wood, s * (W / 2 - 0.025), 0); }); }
    else pernas(g, W, D, 0.18, corPes(m, '#6b4a32'), 0.018, 0.07);
    var sy = f === 'giratoria' ? 0.2 : 0.18, aw = f === 'madeira' ? 0.06 : 0.13;
    almofada(g, W - 2 * aw, 0.16, D - 0.16, c, 0, sy, 0.05, 0.06);
    almofada(g, W, Math.max(H - sy, 0.35), 0.17, tom(c, 0.95), 0, sy - 0.02, -D / 2 + 0.09, 0.07);
    if (f !== 'madeira') [-1, 1].forEach(function (s) { almofada(g, aw, Math.min(0.62, H) - sy + 0.08, D - 0.04, c, s * (W / 2 - aw / 2), sy - 0.06, 0, 0.05); });
    else [-1, 1].forEach(function (s) { caixa(g, 0.07, 0.03, D, wood, s * (W / 2 - 0.035), 0.6); });
  };
  MOV.mesa = function (g, W, D, H, m, it) {
    var c = m.cor || '#e6dccb', b = m.base && /^#/.test(m.base) ? m.base : tom(c, 0.8), f = m.forma || ((it && it.redonda) ? 'redonda_pe' : 'pernas'), red = /redond/.test(f) || (it && it.redonda), mo = m.metal ? { r: 0.3, m: 0.45 } : null;
    var top = 0.045;
    var tp = corpo(c);
    if (f === 'redonda_bloco') { elip(g, W, D, H, tp, 0, 0, 0); return; }
    if (f === 'bloco') { caixa(g, W, H, D, tp, 0, 0, 0); return; }
    if (red) { elip(g, W, D, top, tp, 0, H - top, 0); cil(g, Math.min(W, D) * 0.22, H - top, b, 0, 0, 0, null, 32, Math.min(W, D) * 0.3); }
    else { caixa(g, W, top, D, tp, 0, H - top, 0); pernas(g, W, D, H - top, b, 0.022, 0.06, mo); }
  };
  MOV.mesa_apoio = MOV.mesa;
  MOV.movel_tv = function (g, W, D, H, m) {
    var c = m.cor || '#d8b98f', p = m.pes || 'madeira', leg = p === 'suspenso' ? 0 : p === 'baixo' ? 0.04 : 0.13, y0 = p === 'suspenso' ? 0.3 : leg, bh = Math.max(H - leg, 0.3);
    if (p !== 'suspenso') pernas(g, W, D, leg, p === 'metal' ? '#9a9c9e' : tom(c, 0.7), 0.018, 0.06, p === 'metal' ? { r: 0.3, m: 0.8 } : null);
    caixa(g, W, bh, D, corpo(c), 0, y0);
    var n = Math.max(2, Math.round(W / 0.6));
    for (var i = 1; i < n; i++) caixa(g, 0.006, bh * 0.9, 0.006, tom(c, 0.62), -W / 2 + i * W / n, y0 + bh * 0.05, D / 2 + 0.002);
    var tw = Math.min(1.45, W * 0.78), tvY = y0 + bh;
    caixa(g, tw, tw * 0.57, 0.035, '#121212', 0, tvY + 0.08, -D / 2 + 0.12, { r: 0.25 });
    caixa(g, 0.28, 0.08, 0.16, '#121212', 0, tvY, -D / 2 + 0.12);
  };
  MOV.tapete = function (g, W, D, H, m) {
    var c = m.cor || '#e8dfcf', n = ((m.nome || '') + ' ' + (m.desc || '')).toLowerCase(), tx = /juta/.test(n) ? 'juta' : /lã|algodão/.test(n) ? 'linho' : 'chenille';
    caixa(g, W, 0.012, D, c, 0, 0, 0, { r: 1, tex: tx });
    caixa(g, W - 0.16, 0.013, D - 0.16, tom(c, 1.05), 0, 0, 0, { r: 1, tex: tx });
  };
  MOV.mesa_jantar = function (g, W, D, H, m, it) {
    var c = m.cor || '#d8b98f', red = (it && it.redonda) || /Ø|redond/i.test(m.nome || ''), oval = m.oval || /oval/i.test(m.nome || ''), pe = m.base === 'pe' || red, bc = m.basecor || tom(c, 0.78), top = 0.04;
    var tp = corpo(c); if (red || oval) elip(g, W, D, top, tp, 0, H - top, 0); else caixa(g, W, top, D, tp, 0, H - top, 0);
    if (pe) { cil(g, 0.08, H - top, bc, 0, 0, 0, null, 24, 0.12); elip(g, Math.min(W, D) * 0.55, Math.min(W, D) * 0.55, 0.03, bc, 0, 0, 0); if (oval && W > 1.5) { cil(g, 0.07, H - top, bc, -W * 0.25, 0, 0, null, 24, 0.1); cil(g, 0.07, H - top, bc, W * 0.25, 0, 0, null, 24, 0.1); } }
    else pernas(g, W, D, H - top, bc, 0.03, 0.09);
  };
  MOV.cadeira = function (g, W, D, H, m) {
    var c = m.cor || '#e3aaa6', pc = corPes(m, '#6b4a32'), sy = 0.45, nm = m.nome || '';
    if (/jolie|nairea|zantria/i.test(nm)) {
      pernas(g, W * 0.85, D * 0.85, sy - 0.05, /nairea/i.test(nm) ? '#3b2a20' : '#2b2b2b', 0.013, 0.05, { r: 0.4, m: 0.4 });
      elip(g, W * 0.95, D * 0.9, 0.08, c, 0, sy - 0.06, 0.02, { r: 0.95, tex: CTX.tec });
      var R = Math.min(W, D) / 2, cc = concha(g, R, Math.max(H - sy, 0.25), sy, c, /zantria/i.test(nm) ? 1.25 : 1.05); cc.scale.set(W / (2 * R), 1, D / (2 * R)); return;
    }
    if (/olea|keluna|carbalis|uish|visby/i.test(nm)) {
      var wc = /escur/i.test(nm) ? '#4a3426' : '#b48a5a', bracos = /olea|carbalis|visby/i.test(nm) || m.bracos;
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (q) { caixa(g, 0.035, q[1] < 0 ? H - 0.02 : (bracos ? 0.66 : sy), 0.035, wc, q[0] * (W / 2 - 0.03), 0, q[1] * (D / 2 - 0.03), { r: 0.6, tex: 'madeira' }); });
      almofada(g, W - 0.08, 0.07, D - 0.08, c, 0, sy - 0.04, 0.01, 0.03);
      almofada(g, W - 0.1, Math.max(H - sy - 0.12, 0.2), 0.06, c, 0, sy + 0.1, -D / 2 + 0.05, 0.03);
      if (bracos) [-1, 1].forEach(function (q) { caixa(g, 0.045, 0.03, D - 0.02, wc, q * (W / 2 - 0.03), 0.66, 0, { r: 0.6, tex: 'madeira' }); });
      caixa(g, W - 0.06, 0.03, 0.03, wc, 0, 0.15, -D / 2 + 0.03, { r: 0.6, tex: 'madeira' }); return;
    }
    pernas(g, W, D, sy - 0.05, pc, 0.014, 0.05, metalO(m));
    almofada(g, W, 0.08, D * 0.88, c, 0, sy - 0.06, 0.03, 0.03);
    almofada(g, W * 0.96, Math.max(H - sy, 0.25), 0.07, c, 0, sy, -D / 2 + 0.05, 0.03);
    if (m.bracos) [-1, 1].forEach(function (s) { caixa(g, 0.04, 0.03, D * 0.75, pc, s * (W / 2 - 0.02), 0.65); caixa(g, 0.03, 0.2, 0.03, pc, s * (W / 2 - 0.02), 0.45, D * 0.3); });
  };
  MOV.cadeira_ext = function (g, W, D, H, m) {
    var c = m.cor || '#a87a4f'; pernas(g, W, D, 0.44, tom(c, 0.85), 0.015, 0.04);
    for (var i = 0; i < 4; i++) caixa(g, W, 0.015, D * 0.2, c, 0, 0.44, -D / 2 + D * 0.12 + i * D * 0.23);
    for (var k = 0; k < 3; k++) caixa(g, W, 0.06, 0.02, c, 0, 0.55 + k * 0.1, -D / 2 + 0.02);
  };
  MOV.banco_bar = function (g, W, D, H, m) {
    var c = m.cor || '#b49a7c', pc = corPes(m, '#222222'), sy = 0.65;
    pernas(g, W * 0.9, D * 0.9, sy, pc, 0.014, 0.05, metalO(m));
    [-1, 1].forEach(function (s) { caixa(g, W * 0.8, 0.015, 0.015, pc, 0, 0.25, s * (D * 0.45 - 0.05)); });
    almofada(g, W, 0.07, D * 0.85, c, 0, sy, 0.03, 0.03);
    if (m.encosto) almofada(g, W * 0.95, Math.max(H - sy, 0.15), 0.06, c, 0, sy + 0.04, -D / 2 + 0.05, 0.03);
  };
  MOV.cama = function (g, W, D, H, m) {
    var c = m.cor || '#dcdad6', cab = (m.cab || (H * 100)) / 100, madeira = m.madeira || cab < 0.4;
    var fh = madeira ? 0.25 : 0.32, leg = madeira ? 0.06 : 0.04;
    pernas(g, W, D, leg, '#4a3426', 0.02, 0.1);
    if (madeira) caixa(g, W, fh - leg, D, c, 0, leg); else almofada(g, W, fh - leg, D, c, 0, leg, 0, 0.03);
    caixa(g, W - 0.1, 0.22, D - 0.16, '#fbfaf7', 0, fh, 0.04, { r: 0.95 });
    var ch = Math.max(cab, fh + 0.3);
    if (madeira) caixa(g, W, ch, 0.06, corpo(c), 0, leg, -D / 2 + 0.03); else { almofada(g, W, ch - leg, 0.1, c, 0, leg, -D / 2 + 0.05, 0.04); var nc = Math.max(3, Math.round(W / 0.22)); for (var q = 1; q < nc; q++) caixa(g, 0.008, ch - leg - 0.12, 0.012, tom(c, 0.82), -W / 2 + q * W / nc, leg + 0.06, -D / 2 + 0.105); }
    var n = W > 1.3 ? 2 : 1, pw = (W - 0.24) / n;
    for (var i = 0; i < n; i++) almofada(g, pw - 0.06, 0.13, 0.4, '#f4f1ea', -W / 2 + 0.12 + pw * (i + 0.5), fh + 0.2, -D / 2 + 0.4, 0.06);
    almofada(g, W - 0.06, 0.07, D * 0.62, m.manta || '#e4ddd1', 0, fh + 0.19, D * 0.17, 0.03);
  };
  MOV.cama_solteiro = MOV.cama;
  MOV.cabeceira = function (g, W, D, H, m) {
    var c = m.cor || '#d8b98f', y0 = m.suspensa ? 0.42 : 0.12, bh = m.suspensa ? Math.max(H, 0.15) : Math.max(H - 0.12, 0.3);
    if (!m.suspensa) pernas(g, W, D, 0.12, tom(c, 0.6), 0.012, 0.04);
    caixa(g, W, bh, D, corpo(c), 0, y0); caixa(g, W * 0.94, 0.005, 0.005, tom(c, 0.6), 0, y0 + bh * 0.62, D / 2 + 0.002);
    var top = y0 + bh; cil(g, 0.06, 0.03, '#d9d2c5', -W * 0.15, top, -0.02, null, 20); cil(g, 0.01, 0.2, '#b49a72', -W * 0.15, top + 0.03, -0.02, null, 8);
    cil(g, 0.11, 0.15, '#fff7e6', -W * 0.15, top + 0.2, -0.02, { em: '#ffe6b8', r: 1 }, 28, 0.08);
  };
  MOV.comoda = function (g, W, D, H, m) {
    var c = m.cor || '#f2f0ec', leg = 0.12, bh = Math.max(H - leg, 0.4), gav = +m.gav || 3, cols = gav >= 6 ? 2 : 1, rows = gav / cols;
    pernas(g, W, D, leg, tom(c, 0.6), 0.015, 0.05, metalO(m)); caixa(g, W, bh, D, corpo(c), 0, leg);
    for (var r = 1; r < rows; r++) caixa(g, W * 0.98, 0.006, 0.006, tom(c, 0.6), 0, leg + r * bh / rows, D / 2 + 0.002);
    if (cols === 2) caixa(g, 0.006, bh * 0.98, 0.006, tom(c, 0.6), 0, leg, D / 2 + 0.002);
    for (var k = 0; k < rows; k++) for (var q = 0; q < cols; q++) caixa(g, 0.12, 0.015, 0.02, tom(c, 0.5), (cols === 2 ? (q ? 1 : -1) * W / 4 : 0), leg + (k + 0.5) * bh / rows, D / 2 + 0.01);
  };
  MOV.roupeiro = function (g, W, D, H, m) {
    var c = m.cor || '#e9dcc6', aberto = /aberto|modular/i.test(m.nome || '');
    if (aberto) {
      [-1, 1].forEach(function (s) { caixa(g, 0.03, H, D, c, s * (W / 2 - 0.015), 0); }); caixa(g, W, 0.03, D, c, 0, H - 0.03); caixa(g, W, 0.03, D, c, 0, 0.2);
      cil(g, 0.012, W - 0.06, '#9a9c9e', 0, H - 0.25, 0, { m: 0.8, r: 0.3 }).rotation.z = Math.PI / 2;
      var cores = ['#d9cbb4', '#7a8b9c', '#efe9df', '#3e3e3e', '#a35d4a', '#c8b48f'], n = Math.floor((W - 0.1) / 0.09);
      for (var i = 0; i < n; i++) caixa(g, 0.05, 0.75 + (i % 3) * 0.12, D * 0.75, cores[i % cores.length], -W / 2 + 0.08 + i * 0.09, H - 1.0 - (i % 3) * 0.12);
      return;
    }
    var leg = 0.1; pernas(g, W, D, leg, tom(c, 0.55), 0.015, 0.05); caixa(g, W, H - leg, D, corpo(c), 0, leg);
    var nd = W > 1.3 ? 3 : 2; for (var k = 1; k < nd; k++) caixa(g, 0.006, H - leg - 0.04, 0.006, tom(c, 0.6), -W / 2 + k * W / nd, leg + 0.02, D / 2 + 0.002);
    for (var q = 0; q < nd; q++) caixa(g, 0.015, 0.28, 0.02, '#b49a72', -W / 2 + (q + 0.5) * W / nd + (q % 2 ? -1 : 1) * (W / nd / 2 - 0.05), leg + (H - leg) * 0.48, D / 2 + 0.01);
  };
  MOV.secretaria = function (g, W, D, H, m) {
    var c = m.cor || '#d8b98f', pc = /aço|metal/i.test(m.nome || '') ? '#2b2b2b' : tom(c, 0.75), top = 0.03;
    caixa(g, W, top, D, corpo(c), 0, H - top); pernas(g, W, D, H - top, pc, 0.016, 0.04);
    caixa(g, W * 0.4, 0.12, D * 0.85, c, W * 0.22, H - top - 0.12); caixa(g, 0.1, 0.012, 0.015, tom(c, 0.5), W * 0.22, H - top - 0.07, D * 0.43);
    caixa(g, 0.34, 0.22, 0.02, '#1a1a1a', -W * 0.15, H, -D / 2 + 0.12, { r: 0.3 }); caixa(g, 0.05, 0.08, 0.08, '#1a1a1a', -W * 0.15, H, -D / 2 + 0.13);
  };
  MOV.estante = function (g, W, D, H, m) {
    var c = m.cor || '#c9a57a', baixa = m.baixa || H < 1.0, n = baixa ? 2 : Math.max(3, Math.round(H / 0.38));
    var cb = corpo(c); [-1, 1].forEach(function (s) { caixa(g, 0.03, H, D, cb, s * (W / 2 - 0.015), 0); }); caixa(g, W, H, 0.012, tom(c, 0.88), 0, 0, -D / 2 + 0.006);
    for (var i = 0; i <= n; i++) caixa(g, W, 0.025, D, cb, 0, Math.min(i * (H - 0.025) / n, H - 0.025));
    var cores = ['#8c5a3c', '#2f4f6f', '#c9b38a', '#6d7b5a', '#a33b2f', '#e8e0d0'];
    for (var k = 0; k < n; k++) { var y = k * (H - 0.025) / n + 0.025, x = -W / 2 + 0.08; for (var j = 0; j < Math.floor(W / 0.2); j++) { if ((k + j) % 3 === 2) { cil(g, 0.05, 0.16, '#e8e0d2', x + 0.05, y, 0, null, 18, 0.04); x += 0.18; continue; } caixa(g, 0.035, 0.2 + (j % 3) * 0.03, D * 0.7, cores[(k * 3 + j) % 6], x, y); x += 0.045; if (j % 4 === 3) x += 0.1; } }
  };
  MOV.aparador = function (g, W, D, H, m) {
    var c = m.cor || '#b98a5e', leg = 0.16, bh = Math.max(H - leg, 0.4), n = W > 1.2 ? 3 : 2;
    pernas(g, W, D, leg, tom(c, 0.55), 0.016, 0.05); caixa(g, W, bh, D, corpo(c), 0, leg);
    for (var i = 1; i < n; i++) caixa(g, 0.006, bh * 0.94, 0.006, tom(c, 0.6), -W / 2 + i * W / n, leg + bh * 0.03, D / 2 + 0.002);
    cil(g, 0.07, 0.26, '#e8e0d2', W * 0.3, H, 0, null, 24, 0.05); cil(g, 0.1, 0.03, '#c9b38a', -W * 0.25, H, 0, null, 24);
  };
  MOV.varanda = function (g, W, D, H, m, it) {
    var c = m.cor || '#a87a4f', red = (it && it.redonda) || /Ø|redond/i.test(m.nome || ''), top = 0.03;
    if (red) { elip(g, W, D, top, c, 0, H - top, 0); cil(g, 0.025, H - top, tom(c, 0.75), 0, 0, 0, null, 12); elip(g, W * 0.5, D * 0.5, 0.02, tom(c, 0.75), 0, 0, 0); }
    else { caixa(g, W, top, D, c, 0, H - top, 0); pernas(g, W, D, H - top, tom(c, 0.75), 0.015, 0.03); }
  };
  MOV.puff = function (g, W, D, H, m) {
    var c = m.cor || '#cdbfa8', f = m.forma || 'quadrado';
    if (f === 'redondo' || f === 'oval') { elip(g, W, D, H - 0.02, c, 0, 0.02, 0, { r: 0.95 }); if (/bandeja/i.test(m.nome || '')) elip(g, W * 0.92, D * 0.92, 0.02, '#c8a77e', 0, H - 0.02, 0); }
    else almofada(g, W, H, D, c, 0, 0, 0, 0.06);
  };
  MOV.candeeiro = function (g, W, D, H, m) {
    var c = m.cor || '#2b2b2b', f = m.forma || 'abajur', ab = m.abajur || '#efe8da', mo = { r: 0.35, m: 0.6 };
    cil(g, Math.min(W, D) * 0.45, 0.025, c, 0, 0, 0, mo, 28);
    if (f === 'arco') { cil(g, 0.012, H * 0.75, c, 0, 0.02, 0, mo, 10); var a = cil(g, 0.01, 0.45, c, 0.18, H * 0.72, 0, mo, 10); a.rotation.z = -1.1; cil(g, 0.09, 0.08, c, 0.38, H * 0.78, 0, mo, 24, 0.03); return; }
    if (f === 'cogumelo') { cil(g, 0.012, H - 0.12, c, 0, 0.02, 0, mo, 10); var s = new T.Mesh(new T.SphereGeometry(0.18, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), mat(ab, { em: '#ffe9c0', r: 1 })); s.position.y = H - 0.12; g.add(s); return; }
    cil(g, 0.012, H - 0.25, c, 0, 0.02, 0, mo, 10);
    cil(g, Math.max(W, 0.3) * 0.5, 0.3, ab, 0, H - 0.3, 0, { em: '#ffe9c0', r: 1 }, 36, Math.max(W, 0.3) * 0.58);
  };

  // reflexos suaves (ambiente de estúdio) para metal, vidro e vernizes
  function ambiente(r) {
    if (r.__env) return r.__env;
    var pm = new T.PMREMGenerator(r), sc = new T.Scene();
    var cv = document.createElement('canvas'); cv.width = 16; cv.height = 256; var x = cv.getContext('2d'), gr = x.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.45, '#f1efea'); gr.addColorStop(0.55, '#c9c0b2'); gr.addColorStop(1, '#8f8576'); x.fillStyle = gr; x.fillRect(0, 0, 16, 256);
    var tx = new T.CanvasTexture(cv); var esf = new T.Mesh(new T.SphereGeometry(10, 32, 16), new T.MeshBasicMaterial({ map: tx, side: T.BackSide })); sc.add(esf);
    [[-6, 4, 2], [5, 5, -3], [0, 6, 6]].forEach(function (p) { var l = new T.Mesh(new T.PlaneGeometry(4, 3), new T.MeshBasicMaterial({ color: 0xffffff, side: T.DoubleSide })); l.position.set(p[0], p[1], p[2]); l.lookAt(0, 0, 0); sc.add(l); });
    r.__env = pm.fromScene(sc, 0.04).texture; pm.dispose(); return r.__env;
  }
  function construir(id, m, W, D, H, it) {
    var g = new T.Group(), cat = (m && m.cat) || id, f = MOV[cat] || MOV[id];
    CTX = { tec: tecidoDe(m), mad: madeiraDe(m) };
    if (!f) caixa(g, W, H, D, '#cccccc'); else f(g, W, D, H, m || {}, it);
    return g;
  }
  function altura(m, id) { return ((m && +m.h) || ALT[(m && m.cat) || id] || 80) / 100; }

  // ---------- ambiente de cada divisão ----------
  var AMB = {
    sala: { chao: 'madeira', parede: '#f4f1ec' }, sala_cozinha: { chao: 'madeira', parede: '#f4f1ec' }, quarto_casal: { chao: 'madeira', parede: '#ece4d8' }, quarto: { chao: 'madeira', parede: '#eee8df' },
    escritorio: { chao: 'madeira', parede: '#edefec' }, hall: { chao: 'madeira', parede: '#f2eee6' }, outro: { chao: 'madeira', parede: '#f2efe9' },
    cozinha: { chao: 'mosaico', parede: '#f7f7f5' }, wc: { chao: 'mosaico', parede: '#f1f3f4' }, lavandaria: { chao: 'mosaico', parede: '#f3f3f1' },
    varanda: { chao: 'exterior', parede: '#e7e0d4', exterior: true }
  };
  function textura(tipo, L, C) {
    var cv = document.createElement('canvas'); cv.width = 512; cv.height = 512; var x = cv.getContext('2d'), rep;
    if (tipo === 'madeira') {
      x.fillStyle = '#d4b993'; x.fillRect(0, 0, 512, 512);
      for (var i = 0; i < 8; i++) { var off = (i % 2) * 170; for (var j = -1; j < 3; j++) { x.fillStyle = 'hsl(' + (31 + Math.random() * 5) + ',36%,' + (63 + Math.random() * 8) + '%)'; x.fillRect(j * 340 + off, i * 64, 338, 62); } }
      rep = [L / 2.2, C / 2.2];
    } else if (tipo === 'mosaico') {
      x.fillStyle = '#c9c6c0'; x.fillRect(0, 0, 512, 512);
      for (var a = 0; a < 2; a++) for (var b = 0; b < 2; b++) { x.fillStyle = 'hsl(40,6%,' + (84 + Math.random() * 4) + '%)'; x.fillRect(a * 256 + 3, b * 256 + 3, 250, 250); }
      rep = [L / 1.2, C / 1.2];
    } else {
      x.fillStyle = '#b06f4d'; x.fillRect(0, 0, 512, 512);
      for (var p = 0; p < 4; p++) for (var q = 0; q < 4; q++) { x.fillStyle = 'hsl(' + (18 + Math.random() * 6) + ',45%,' + (50 + Math.random() * 7) + '%)'; x.fillRect(p * 128 + 2, q * 128 + 2, 124, 124); }
      rep = [L / 1.2, C / 1.2];
    }
    var tx = new T.CanvasTexture(cv); tx.wrapS = tx.wrapT = T.RepeatWrapping; tx.repeat.set(rep[0], rep[1]); if (T.sRGBEncoding) tx.encoding = T.sRGBEncoding; tx.anisotropy = 4;
    return new T.MeshStandardMaterial({ map: tx, roughness: tipo === 'mosaico' ? 0.35 : 0.7 });
  }
  // parede ao longo de x local (0..comp), centrada em z=0; depois roda/posiciona
  function parede(L, C, lado, vaos, H, mp, mv, ext) {
    var g = new T.Group(), comp = (lado === 'cima' || lado === 'baixo') ? L : C, esp = 0.12;
    var cortes = [0, comp]; vaos.forEach(function (v) { cortes.push(Math.max(0, v.inicio), Math.min(comp, v.inicio + v.largura)); });
    cortes.sort(function (a, b) { return a - b; });
    for (var i = 0; i < cortes.length - 1; i++) {
      var a = cortes[i], b = cortes[i + 1]; if (b - a < 0.005) continue; var mid = (a + b) / 2;
      var v = vaos.filter(function (q) { return q.inicio <= mid && q.inicio + q.largura >= mid; })[0];
      var partes = ext ? (v && v.porta ? [] : [[0, 1.0]]) : !v ? [[0, H]] : v.porta ? [[2.05, H]] : [[0, 0.9], [2.2, H]];
      partes.forEach(function (pt) { var m = new T.Mesh(new T.BoxGeometry(b - a, pt[1] - pt[0], esp), mp); m.position.set(mid, (pt[0] + pt[1]) / 2, 0); m.receiveShadow = true; m.castShadow = true; g.add(m); });
      if (ext && !(v && v.porta)) { var gl = new T.Mesh(new T.BoxGeometry(b - a, 0.05, 0.06), mat('#3a3a3a', { r: 0.4, m: 0.6 })); gl.position.set(mid, 1.08, 0); g.add(gl); }
      if (!ext && v && !v.porta) { var vd = new T.Mesh(new T.BoxGeometry(b - a, 1.3, 0.02), mv); vd.position.set(mid, 1.55, 0); g.add(vd); }
    }
    // a parede é construída de 0 a comp no eixo x local
    if (lado === 'cima') { g.position.set(0, 0, -esp / 2); g.userData.n = new T.Vector3(0, 0, -1); }
    if (lado === 'baixo') { g.position.set(0, 0, C + esp / 2); g.userData.n = new T.Vector3(0, 0, 1); }
    if (lado === 'esq') { g.rotation.y = -Math.PI / 2; g.position.set(-esp / 2, 0, 0); g.userData.n = new T.Vector3(-1, 0, 0); }
    if (lado === 'dir') { g.rotation.y = -Math.PI / 2; g.position.set(L + esp / 2, 0, 0); g.userData.n = new T.Vector3(1, 0, 0); }
    return g;
  }

  // ---------- vista 3D da divisão ----------
  var ov = null, ren = null, ctl = null, raf = null, cam = null, paredes = [];
  function fechar() {
    if (raf) cancelAnimationFrame(raf); raf = null;
    if (ctl) { ctl.dispose(); ctl = null; } if (ren) { ren.dispose(); if (ren.forceContextLoss) ren.forceContextLoss(); ren = null; }
    if (ov) { ov.remove(); ov = null; } document.body.style.overflow = ''; window.removeEventListener('resize', ajusta);
  }
  function ajusta() { if (!ren || !ov) return; var c = ov.querySelector('.v3c'), w = c.clientWidth, h = c.clientHeight; ren.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix(); }
  function luzes(cena, L, C, exterior) {
    cena.add(new T.HemisphereLight(exterior ? 0xdfefff : 0xffffff, 0xb8a78c, exterior ? 0.45 : 0.35));
    var sol = new T.DirectionalLight(0xfff1dc, exterior ? 1.0 : 0.85); sol.position.set(L * 0.3 - 2.5, 6.5, C * 0.2 - 3.5); sol.target.position.set(L / 2, 0, C / 2);
    sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); var sc = sol.shadow.camera, M = Math.max(L, C) + 1.5; sc.left = -M; sc.right = M; sc.top = M; sc.bottom = -M; sc.far = 40; sol.shadow.bias = -0.0004; sol.shadow.radius = 4;
    cena.add(sol); cena.add(sol.target);
    if (!exterior) { var p = new T.PointLight(0xfff0d8, 0.18, 0); p.position.set(L / 2, 2.4, C / 2); cena.add(p); }
  }
  function abrir(d, itens, modeloDe) {
    fechar();
    ov = document.createElement('div'); ov.className = 'v3o';
    ov.innerHTML = '<div class="v3h"><b>' + String(d.nome || 'Divisão').replace(/</g, '&lt;') + ' · 3D</b><button class="v3x" aria-label="Fechar">✕</button></div><div class="v3c"><div class="v3l">A preparar o 3D…</div></div><div class="v3t">Arraste para rodar · dois dedos para aproximar</div>';
    document.body.appendChild(ov); document.body.style.overflow = 'hidden';
    ov.querySelector('.v3x').onclick = fechar;
    return libs().then(function () {
      if (!ov) return; T = G.THREE;
      var L = +d.largura, C = +d.comprimento, H = 2.6, box = ov.querySelector('.v3c'), amb = AMB[d.tipo] || AMB.outro;
      box.innerHTML = '';
      ren = new T.WebGLRenderer({ antialias: true }); ren.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
      ren.shadowMap.enabled = true; ren.shadowMap.type = T.PCFSoftShadowMap; if (T.sRGBEncoding) ren.outputEncoding = T.sRGBEncoding; ren.toneMapping = T.ACESFilmicToneMapping; ren.toneMappingExposure = 1.05;
      box.appendChild(ren.domElement);
      var cena = new T.Scene(); cena.background = new T.Color(amb.exterior ? '#cfe2f2' : '#ece9e3'); cena.environment = ambiente(ren);
      luzes(cena, L, C, amb.exterior);
      var ch = new T.Mesh(new T.PlaneGeometry(L, C), textura(amb.chao, L, C)); ch.rotation.x = -Math.PI / 2; ch.position.set(L / 2, 0, C / 2); ch.receiveShadow = true; cena.add(ch);
      var base = new T.Mesh(new T.BoxGeometry(L + 0.24, 0.06, C + 0.24), mat('#cfc8bc')); base.position.set(L / 2, -0.031, C / 2); cena.add(base);
      var mp = mat(amb.parede, { r: 0.95 }), mv = new T.MeshStandardMaterial({ color: lin('#bcd8f0'), transparent: true, opacity: 0.3, roughness: 0.05 });
      paredes = ['cima', 'baixo', 'esq', 'dir'].map(function (lado) {
        var vs = (d.portas || []).filter(function (v) { return v.parede === lado; }).map(function (v) { return { inicio: v.inicio, largura: v.largura, porta: true }; })
          .concat((d.janelas || []).filter(function (v) { return v.parede === lado; }).map(function (v) { return { inicio: v.inicio, largura: v.largura }; }));
        var w = parede(L, C, lado, vs, H, mp, mv, amb.exterior); cena.add(w); return w;
      });
      itens.forEach(function (it) {
        var m = modeloDe ? modeloDe(it) : null, r = ((it.rot || 0) % 360 + 360) % 360, lw = (r === 90 || r === 270) ? it.h : it.w, ld = (r === 90 || r === 270) ? it.w : it.h;
        var g = construir(it.id, m, lw, ld, altura(m, it.id), it);
        g.rotation.y = Math.PI - r * Math.PI / 180; g.position.set(it.x + it.w / 2, 0, it.y + it.h / 2); cena.add(g);
      });
      cam = new T.PerspectiveCamera(45, 1, 0.05, 200);
      ctl = new T.OrbitControls(cam, ren.domElement); ctl.target.set(L / 2, 0.6, C / 2);
      ctl.enableDamping = true; ctl.maxPolarAngle = 1.32; ctl.minDistance = 1.5; ctl.enablePan = false;
      ajusta(); window.addEventListener('resize', ajusta);
      var curto = Math.min(L, C), longo = Math.max(L, C), tv = Math.tan(22.5 * Math.PI / 180), th = tv * cam.aspect;
      var dist = Math.max((curto / 2 + 1.4) / th, (longo / 2 + 0.4) / tv * 0.66);
      var dir = (L >= C ? new T.Vector3(1, 1.15, 0.45) : new T.Vector3(0.45, 1.15, 1)).normalize();
      cam.position.set(L / 2 + dir.x * dist, 0.6 + dir.y * dist, C / 2 + dir.z * dist); ctl.maxDistance = dist * 1.8; ctl.update();
      var v = new T.Vector3();
      (function loop() {
        raf = requestAnimationFrame(loop); ctl.update();
        v.subVectors(cam.position, ctl.target); v.y = 0; v.normalize();
        paredes.forEach(function (w) { w.visible = w.userData.n.dot(v) < 0.25; });
        ren.render(cena, cam);
      })();
    }).catch(function () { if (ov) ov.querySelector('.v3c').innerHTML = '<div class="v3l">Não foi possível abrir o 3D. Verifique a ligação à internet.</div>'; });
  }

  // ---------- móvel sozinho (ficha) e miniaturas ----------
  function dimsModelo(m) {
    var cat = m.cat, w = +m.w / 100, d = +m.d / 100;
    if (cat !== 'cama' && cat !== 'cama_solteiro') { var a = Math.max(w, d), b = Math.min(w, d); w = a; d = b; }
    return { w: w, d: d, h: altura(m, cat) };
  }
  function cenaModelo(m, forte, r) {
    var cena = new T.Scene(); if (r) cena.environment = ambiente(r); var s = dimsModelo(m), it = { redonda: /Ø|redond/i.test(m.nome || '') && Math.abs(m.w - m.d) < 5 };
    cena.add(new T.HemisphereLight(0xffffff, 0xd8cfc2, 0.4));
    var l = new T.DirectionalLight(0xffffff, 0.65); l.position.set(-2, 4, 3); l.castShadow = true; l.shadow.mapSize.set(1024, 1024); var R = Math.max(s.w, s.d, s.h) + 1, c = l.shadow.camera; c.left = -R; c.right = R; c.top = R; c.bottom = -R; l.shadow.radius = 6; l.shadow.bias = -0.0005; cena.add(l);
    var f = new T.DirectionalLight(0xffffff, 0.25); f.position.set(3, 2, 4); cena.add(f);
    var chao = new T.Mesh(new T.PlaneGeometry(30, 30), new T.ShadowMaterial({ opacity: forte ? 0.18 : 0.14 })); chao.rotation.x = -Math.PI / 2; chao.receiveShadow = true; cena.add(chao);
    cena.add(construir(m.cat, m, s.w, s.d, s.h, it));
    if (m.cat === 'varanda') { s.cad = 1; [-1, 1].forEach(function (k) { var ch = construir('cadeira_ext', { cor: m.cor }, 0.45, 0.5, 0.8); ch.position.set(k * (s.w / 2 + 0.3), 0, 0); ch.rotation.y = k > 0 ? -Math.PI / 2 : Math.PI / 2; cena.add(ch); }); }
    return { cena: cena, s: s };
  }
  function enquadra(cam, s, asp, k) {
    var r = Math.sqrt(s.w * s.w + s.d * s.d + s.h * s.h) / 2 + (s.cad ? 0.45 : 0), fov = 30 * Math.PI / 180, hf = 2 * Math.atan(Math.tan(fov / 2) * asp), dist = r / Math.sin(Math.min(fov, hf) / 2) * (k || 1.12), ang = 0.6;
    cam.position.set(Math.sin(ang) * dist * 0.86, s.h * 0.5 + dist * 0.42, Math.cos(ang) * dist * 0.86); cam.lookAt(0, s.h * 0.42, 0);
  }
  var mini = null, fila = Promise.resolve(), cacheMini = {};
  function miniatura(m, px) {
    px = px || 360; var key = m.id + '|' + m.cor + '|' + m.w + '|' + m.d + '|' + m.h + '|' + px;
    if (cacheMini[key]) return Promise.resolve(cacheMini[key]);
    var p = fila.then(function () { return libs(); }).then(function () {
      T = G.THREE;
      if (!mini) { mini = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); mini.shadowMap.enabled = true; mini.shadowMap.type = T.PCFSoftShadowMap; if (T.sRGBEncoding) mini.outputEncoding = T.sRGBEncoding; mini.toneMapping = T.ACESFilmicToneMapping; mini.toneMappingExposure = 0.88; mini.setPixelRatio(1); }
      px = Math.round(px * 1.5);
      mini.setSize(px, px); mini.setClearColor(0xffffff, 0);
      var sc = cenaModelo(m, false, mini), cm = new T.PerspectiveCamera(30, 1, 0.05, 100);
      enquadra(cm, sc.s, 1, 1.0); mini.render(sc.cena, cm);
      var u = mini.domElement.toDataURL('image/png'); cacheMini[key] = u;
      sc.cena.traverse(function (o) { if (o.geometry) o.geometry.dispose(); });
      return u;
    }).catch(function () { return null; });
    fila = p.then(function () {}, function () {});
    return p;
  }
  function ficha(el, m) {
    var vivo = true, r2 = null, c2 = null, k = null;
    libs().then(function () {
      if (!vivo) return; T = G.THREE;
      r2 = new T.WebGLRenderer({ antialias: true, alpha: true }); r2.setPixelRatio(Math.min(2, window.devicePixelRatio || 1)); r2.shadowMap.enabled = true; r2.shadowMap.type = T.PCFSoftShadowMap; if (T.sRGBEncoding) r2.outputEncoding = T.sRGBEncoding; r2.toneMapping = T.ACESFilmicToneMapping; r2.toneMappingExposure = 0.9;
      el.innerHTML = ''; el.appendChild(r2.domElement); var w = el.clientWidth, h = el.clientHeight; r2.setSize(w, h);
      var sc = cenaModelo(m, true, r2), cm = new T.PerspectiveCamera(30, w / h, 0.05, 100); enquadra(cm, sc.s, w / h, 1.22);
      c2 = new T.OrbitControls(cm, r2.domElement); c2.target.set(0, sc.s.h * 0.42, 0); c2.enableDamping = true; c2.autoRotate = true; c2.autoRotateSpeed = 1.6; c2.enablePan = false; c2.maxPolarAngle = 1.45; c2.update();
      r2.domElement.addEventListener('pointerdown', function () { c2.autoRotate = false; });
      (function loop() { if (!vivo) return; k = requestAnimationFrame(loop); c2.update(); r2.render(sc.cena, cm); })();
    }).catch(function () { el.innerHTML = '<div class="v3l">Sem ligação para o 3D.</div>'; });
    return function () { vivo = false; if (k) cancelAnimationFrame(k); if (c2) c2.dispose(); if (r2) { r2.dispose(); if (r2.forceContextLoss) r2.forceContextLoss(); } };
  }
  G.MOB3D = { abrir: abrir, fechar: fechar, ficha: ficha, miniatura: miniatura, libs: libs };
})(window);
