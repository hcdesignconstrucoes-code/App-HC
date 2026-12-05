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
  var ALT = { sofa: 82, sofa_canto: 80, cadeirao: 75, mesa: 38, mesa_apoio: 50, movel_tv: 50, tapete: 1, mesa_jantar: 76, cadeira: 80, banco_bar: 90, cama: 100, cama_solteiro: 95, cabeceira: 55, comoda: 85, roupeiro: 190, secretaria: 75, estante: 180, aparador: 80, varanda: 72, cadeira_ext: 80, puff: 42, candeeiro: 150, consola: 78, sapateira: 85, espelho: 180, banco: 45, cadeira_escritorio: 95, planta: 150, planta_peq: 35, candeeiro_mesa: 52, pendente: 40, quadro: 70, cortina: 260, almofadas: 45, manta: 5, objetos: 30 };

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
    else if (tipo === 'veludo') { for (i = 0; i < 30; i++) { var px0 = r() * N, py0 = r() * N, g = x.createRadialGradient(px0, py0, 0, px0, py0, 40 + r() * 60); g.addColorStop(0, 'rgba(255,255,255,.07)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, N, N); } ruido(0.03, 1500); }
    else if (tipo === 'juta') { for (var a = 0; a < N; a += 6) for (var b = 0; b < N; b += 6) { x.fillStyle = 'rgba(0,0,0,' + (((a + b) / 6) % 2 ? 0.14 : 0.04 + r() * 0.05) + ')'; x.fillRect(a, b, 5, 5); } }
    else if (tipo === 'madeira') { for (k = 0; k < 70; k++) { var y0 = r() * N, amp = 2 + r() * 6, al = 0.03 + r() * 0.1; x.strokeStyle = 'rgba(60,30,10,' + al + ')'; x.lineWidth = 0.6 + r() * 1.8; x.beginPath(); for (var q = 0; q <= N; q += 8) x.lineTo(q, y0 + Math.sin(q / (20 + k % 7 * 6) + k) * amp); x.stroke(); } for (k = 0; k < 4; k++) { x.strokeStyle = 'rgba(60,30,10,.18)'; x.beginPath(); x.ellipse(r() * N, r() * N, 6 + r() * 8, 2 + r() * 3, 0, 0, 6.3); x.stroke(); } }
    else if (tipo === 'pedra') { for (k = 0; k < 14; k++) { x.fillStyle = 'rgba(120,100,70,' + (0.015 + r() * 0.03) + ')'; x.fillRect(0, r() * N, N, 1 + r() * 3); } for (i = 0; i < 1800; i++) { x.fillStyle = 'rgba(70,60,50,' + (r() * 0.08) + ')'; x.fillRect(r() * N, r() * N, 1, 1); } for (i = 0; i < 260; i++) { x.fillStyle = 'rgba(90,70,50,' + (0.1 + r() * 0.2) + ')'; x.beginPath(); x.ellipse(r() * N, r() * N, 0.6 + r() * 2.2, 0.4 + r(), 0, 0, 6.3); x.fill(); } }
    else if (tipo === 'marmore') { x.lineWidth = 1; for (k = 0; k < 14; k++) { x.strokeStyle = 'rgba(255,255,255,' + (0.15 + r() * 0.3) + ')'; x.beginPath(); var px = r() * N, py = r() * N; x.moveTo(px, py); for (var t = 0; t < 12; t++) { px += (r() - 0.3) * 40; py += (r() - 0.5) * 30; x.lineTo(px, py); } x.stroke(); } ruido(0.05, 1500); }
    else if (tipo === 'metal') { for (k = 0; k < N; k++) { x.fillStyle = 'rgba(0,0,0,' + (r() * 0.06) + ')'; x.fillRect(0, k, N, 1); } }
    else ruido(0.04, 2500);
    var tx = new T.CanvasTexture(cv); tx.wrapS = tx.wrapT = T.RepeatWrapping; var rep = { boucle: 6, chenille: 5, linho: 5, veludo: 1, juta: 4, madeira: 2, pedra: 1, marmore: 1, metal: 1 }[tipo] || 3; tx.repeat.set(rep, rep);
    if (T.sRGBEncoding) tx.encoding = T.sRGBEncoding; tx.anisotropy = 8; return (TEX[tipo] = tx);
  }
  function tecidoDe(m) { var n = ((m && (m.nome + ' ' + (m.desc || ''))) || '').toLowerCase(); if (/bouclé|boucle|ovelha|tosquia|pelo de carneiro/.test(n)) return 'boucle'; if (/chenille|pelúcia|cotelê/.test(n)) return 'chenille'; if (/veludo/.test(n)) return 'veludo'; if (/linho|algodão/.test(n)) return 'linho'; if (/polipele|pele/.test(n)) return 'pele'; if (/juta|vime|rattan|fibra/.test(n)) return 'juta'; return 'tecido'; }
  function madeiraDe(m) { var n = ((m && (m.nome + ' ' + (m.desc || ''))) || '').toLowerCase(); if (/mármore|marmore/.test(n)) return 'marmore'; if (/travertino|pedra|cimento|dolomit/.test(n)) return 'pedra'; if (/madeira|manga|carvalho|acácia|mindi|nogueira|teca|pinho|olmo|freixo|seringueira|borracha|bambu/.test(n)) return 'madeira'; if (/inox|aço|ferro|alumínio|metal/.test(n)) return 'metal'; if (/vidro/.test(n)) return 'vidro'; return 'liso'; }
  // material do corpo do móvel conforme o material do modelo
  function corpo(cor) { var t = CTX.mad; if (t === 'metal') return mat(cor, { r: 0.32, m: 0.75, tex: 'metal' }); if (t === 'vidro') return mat(cor, { r: 0.04, op: 0.42, m: 0.1 }); if (t === 'liso') return mat(cor, { r: 0.55 }); return mat(cor, { r: t === 'marmore' ? 0.3 : 0.7, tex: t }); }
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
  function caixa(g, w, h, d, cor, x, y, z, o) { var m = sombra(new T.Mesh(new T.BoxGeometry(Math.max(w, 0.005), Math.max(h, 0.005), Math.max(d, 0.005), CTX.seg ? Math.max(1, Math.ceil(w / 0.05)) : 1), cor && cor.isMaterial ? cor : mat(cor, o))); m.position.set(x || 0, (y || 0) + h / 2, z || 0); g.add(m); return m; }
  function cil(g, r, h, cor, x, y, z, o, seg, r2) { var m = sombra(new T.Mesh(new T.CylinderGeometry(r, r2 == null ? r : r2, Math.max(h, 0.004), seg || 40), cor && cor.isMaterial ? cor : mat(cor, o))); m.position.set(x || 0, (y || 0) + h / 2, z || 0); g.add(m); return m; }
  function elip(g, w, d, h, cor, x, y, z, o) { var m = cil(g, 0.5, h, cor, x, y, z, o); m.scale.set(w, 1, d); return m; }
  // caixa com cantos arredondados (estofos)
  function almofada(g, w, h, d, cor, x, y, z, r) {
    r = Math.min(r == null ? 0.05 : r, w / 2.2, h / 2.2, d / 2.2);
    var s = new T.Shape(), a = -w / 2, b = -h / 2;
    s.moveTo(a + r, b); if (CTX.seg) for (var q = 1, nq = Math.ceil((w - 2 * r) / 0.05); q < nq; q++) s.lineTo(a + r + (w - 2 * r) * q / nq, b); s.lineTo(a + w - r, b); s.quadraticCurveTo(a + w, b, a + w, b + r); s.lineTo(a + w, b + h - r); s.quadraticCurveTo(a + w, b + h, a + w - r, b + h);
    if (CTX.seg) for (var q2 = 1, nq2 = Math.ceil((w - 2 * r) / 0.05); q2 < nq2; q2++) s.lineTo(a + w - r - (w - 2 * r) * q2 / nq2, b + h); s.lineTo(a + r, b + h); s.quadraticCurveTo(a, b + h, a, b + h - r); s.lineTo(a, b + r); s.quadraticCurveTo(a, b, a + r, b);
    var geo = new T.ExtrudeGeometry(s, { depth: Math.max(d - 2 * r, 0.01), bevelEnabled: true, bevelThickness: r, bevelSize: r * 0.9, bevelSegments: 3, curveSegments: 6 });
    geo.translate(0, 0, -Math.max(d - 2 * r, 0.01) / 2);
    var tt = CTX.tec, m = sombra(new T.Mesh(geo, mat(cor, tt === 'pele' ? { r: 0.45 } : { r: 0.95, tex: tt }))); m.position.set(x || 0, (y || 0) + h / 2, z || 0); g.add(m); return m;
  }
  // encosto em concha: parede grossa com topo arredondado que envolve as costas e desce para a frente (braços)
  function concha(g, R, H, y, cor, abre, z, hf, th) {
    abre = abre || 1.25; hf = hf == null ? 0.55 : hf; th = th || Math.min(0.09, R * 0.22);
    var A = abre * Math.PI / 2, N = 48, prof = [], k, i;
    // perfil (d = recuo para dentro desde a face exterior, y)
    prof.push([0, 0]); prof.push([0, 1]);
    for (k = 1; k < 8; k++) { var t = Math.PI * k / 8; prof.push([th / 2 - Math.cos(t) * th / 2, 1, Math.sin(t) * th / 2]); }
    prof.push([th, 1]); prof.push([th, 0]);
    var pos = [], idx = [], K = prof.length;
    function alt(a) { var t = Math.min(1, Math.max(0, (Math.abs(a) / A - 0.3) / 0.7)); return H * (hf + (1 - hf) * (0.5 + 0.5 * Math.cos(Math.PI * t))); }
    function ponto(a, p) { var h = alt(a), d = p[0], yy = p[1] ? h - th / 2 + (p[2] || 0) : 0; if (p[1] && p.length < 3) yy = h - th / 2; return [(R - d) * Math.sin(a), yy, -(R - d) * Math.cos(a)]; }
    for (i = 0; i <= N; i++) { var a = -A + 2 * A * i / N; for (k = 0; k < K; k++) { var q = ponto(a, prof[k]); pos.push(q[0], q[1], q[2]); } }
    for (i = 0; i < N; i++) for (k = 0; k < K - 1; k++) { var a0 = i * K + k, b0 = (i + 1) * K + k; idx.push(a0, b0, a0 + 1, b0, b0 + 1, a0 + 1); }
    var geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
    // tampas das pontas
    var cp = [], ci = [];
    [-A, A].forEach(function (a, s) { var b = cp.length / 3; for (k = 0; k < K; k++) { var q = ponto(a, prof[k]); cp.push(q[0], q[1], q[2]); } for (k = 1; k < K - 1; k++) { if (s) ci.push(b, b + k, b + k + 1); else ci.push(b, b + k + 1, b + k); } });
    var gc = new T.BufferGeometry(); gc.setAttribute('position', new T.Float32BufferAttribute(cp, 3)); gc.setIndex(ci); gc.computeVertexNormals();
    var mt = mat(cor, CTX.tec === 'pele' ? { r: 0.45 } : { r: 0.95, tex: CTX.tec });
    var gg = new T.Group(), m1 = sombra(new T.Mesh(geo, mt)), m2 = sombra(new T.Mesh(gc, mt)); m1.material.side = T.DoubleSide; gg.add(m1); gg.add(m2);
    gg.position.set(0, y, z || 0); g.add(gg); return gg;
  }
  function pernas(g, w, d, h, cor, r, ins, o) {
    ins = ins == null ? 0.05 : ins; r = r || 0.02;
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (s) { cil(g, r, h, cor, s[0] * (w / 2 - ins), 0, s[1] * (d / 2 - ins), o, 12, r * 0.8); });
  }
  function corPes(m, def) { var p = m.pes || ''; if (/^#/.test(p)) return p; if (p === 'metal' || m.metal) return '#9a9c9e'; if (m.madeira && /^#/.test(m.madeira)) return m.madeira; return def || '#5a3f2c'; }
  // perna inclinada (cilindro ou caixa) do ponto (x0,0,z0) no chão até (x1,h,z1)
  function pernaInc(g, x0, z0, x1, z1, h, r, cor, o, quad, r2) {
    var a = new T.Vector3(x0, 0, z0), b = new T.Vector3(x1, h, z1), v = b.clone().sub(a), L = v.length();
    var geo = quad ? new T.BoxGeometry(r * 2, L, (r2 || r) * 2) : new T.CylinderGeometry(r2 == null ? r : r2, r, L, 14);
    var me = sombra(new T.Mesh(geo, cor && cor.isMaterial ? cor : mat(cor, o)));
    me.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v.clone().normalize()); me.position.copy(a.clone().add(b).multiplyScalar(0.5)); g.add(me); return me;
  }
  // tampo retangular com cantos arredondados (raio r)
  function tampoRet(g, W, D, t, mt, y, r) {
    r = Math.min(r, W / 2.1, D / 2.1); var s = new T.Shape(), a = -W / 2, b = -D / 2;
    s.moveTo(a + r, b); s.lineTo(a + W - r, b); s.quadraticCurveTo(a + W, b, a + W, b + r); s.lineTo(a + W, b + D - r); s.quadraticCurveTo(a + W, b + D, a + W - r, b + D); s.lineTo(a + r, b + D); s.quadraticCurveTo(a, b + D, a, b + D - r); s.lineTo(a, b + r); s.quadraticCurveTo(a, b, a + r, b);
    var geo = new T.ExtrudeGeometry(s, { depth: t, bevelEnabled: false, curveSegments: 10 }); geo.rotateX(-Math.PI / 2);
    var me = sombra(new T.Mesh(geo, mt && mt.isMaterial ? mt : mat(mt))); me.position.y = y; g.add(me); return me;
  }
  function metalO(m) { return (m.pes === 'metal' || m.metal) ? { r: 0.35, m: 0.45 } : null; }

  // ---------- construtores (frente para +z; W ao longo da frente, D em profundidade, H altura; metros) ----------
  var MOV = {};
  // dobra um grupo em arco (sofás de linhas curvas/sinuosas): o centro do arco fica à frente (+z)
  function dobrar(g, R, W, D) {
    g.updateMatrixWorld(true); var inv = new T.Matrix4().copy(g.matrixWorld).invert(), ms = [];
    g.traverse(function (o) { if (o.isMesh) ms.push(o); });
    ms.forEach(function (o) {
      var rel = new T.Matrix4().multiplyMatrices(inv, o.matrixWorld), geo = o.geometry.clone(); geo.applyMatrix4(rel);
      var p = geo.attributes.position, n = geo.attributes.normal;
      for (var i = 0; i < p.count; i++) {
        var x = p.getX(i), z = p.getZ(i), th = x / R, r = R - z, cs = Math.cos(th), sn = Math.sin(th);
        p.setX(i, r * sn); p.setZ(i, R - r * cs);
        if (n) { var nx = n.getX(i), nz = n.getZ(i); n.setX(i, nx * cs - nz * sn); n.setZ(i, nx * sn + nz * cs); }
      }
      p.needsUpdate = true; if (n) n.needsUpdate = true; geo.computeBoundingSphere();
      o.parent.remove(o); o.geometry = geo; o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); o.scale.set(1, 1, 1); g.add(o);
    });
    var bb = new T.Box3().setFromObject(g), sz = new T.Vector3(), ct = new T.Vector3(); bb.getSize(sz); bb.getCenter(ct);
    var sx = W / sz.x, sz2 = D / sz.z; g.children.forEach(function (o) { o.position.set(-ct.x * sx, 0, -ct.z * sz2); o.scale.set(sx, 1, sz2); });
  }
  // sofá paramétrico: braco (largo|fino|redondo|bloco|madeira|nenhum), bracoH, assentoH, encosto (almofadas|fixo), nEnc, assentos,
  // pes (escondidos|madeira|metal|#hex), pesH, base:'madeira' (estrado de madeira), curvo, planta:'curva', rolos (almofadas redondas), extra (almofadas soltas)
  function sofaCorpo(g, W, D, H, m, lados) {
    var c = m.cor || '#cdbfa8', pes = m.pes || 'escondidos', br = m.braco || 'largo', baixo = H < 0.78;
    var curvo = !!m.curvo || br === 'redondo', sem = br === 'nenhum';
    lados = lados || [-1, 1];
    var legH = m.pesH != null ? m.pesH / 100 : (pes === 'escondidos' ? 0.03 : 0.12), y0 = legH;
    if (m.base === 'madeira') {
      var wd = corPes(m, '#b8916a'); pernas(g, W - 0.1, D - 0.1, legH, tom(wd, 0.8), 0.025, 0.06, { r: 0.6, tex: 'madeira' });
      almofada(g, W, 0.06, D, wd, 0, legH, 0, 0.015); g.children[g.children.length - 1].material = mat(wd, { r: 0.6, tex: 'madeira' }); y0 = legH + 0.06;
    } else if (pes === 'escondidos') caixa(g, W - 0.1, legH, D - 0.12, tom(c, 0.45), 0, 0, 0);
    else pernas(g, W - 0.04, D - 0.04, legH, corPes(m, '#4a3426'), pes === 'metal' ? 0.012 : 0.022, 0.08, metalO(m), 0);
    var aw = sem ? 0 : (m.bracoW ? m.bracoW / 100 : ({ fino: 0.1, madeira: 0.07, redondo: baixo ? 0.27 : 0.24, bloco: 0.3, largo: 0.2 })[br] || 0.2);
    var armH = m.bracoH ? m.bracoH / 100 : (baixo ? H - 0.02 : Math.min(H, 0.64));
    var seatTop = m.assentoH ? m.assentoH / 100 : (baixo ? 0.41 : 0.45), ct = curvo || baixo ? 0.17 : 0.14;
    var baseH = Math.max(0.08, seatTop - ct - y0);
    var bd = m.encostoP ? m.encostoP / 100 : (baixo ? 0.27 : 0.22);
    var solta = m.encosto ? m.encosto === 'almofadas' : (H - seatTop > 0.36 && !baixo);
    var rr = curvo ? 0.1 : 0.04;
    var xL = lados.indexOf(-1) >= 0 ? aw : 0, xR = lados.indexOf(1) >= 0 ? aw : 0, iw = W - xL - xR, cx = (xL - xR) / 2;
    // estrutura do assento
    almofada(g, W, baseH, D, tom(c, 0.92), 0, y0, 0, Math.min(rr, 0.05));
    // assentos
    var n = m.assentos || (iw > 1.9 ? 3 : iw > 1.1 ? 2 : 1), cw = iw / n, sd = D - bd - 0.02;
    for (var i = 0; i < n; i++) almofada(g, cw - 0.012, ct, sd, c, cx - iw / 2 + cw * (i + 0.5), y0 + baseH - 0.01, D / 2 - sd / 2, curvo ? 0.08 : 0.05);
    // encosto (estrutura)
    var topo = solta ? Math.max(armH + 0.02, H - 0.14) : H;
    almofada(g, W, topo - y0, bd, tom(c, 0.95), 0, y0, -D / 2 + bd / 2, curvo ? Math.min(0.13, bd * 0.45) : 0.06);
    // almofadas soltas do encosto
    if (solta) {
      var ne = m.nEnc || n, ew = iw / ne, eh = H - seatTop + 0.03;
      for (var j = 0; j < ne; j++) { var a = almofada(g, ew - 0.02, eh, 0.18, tom(c, 1.03), cx - iw / 2 + ew * (j + 0.5), seatTop - 0.03, -D / 2 + bd + 0.07, 0.08); a.rotation.x = -0.12; }
    }
    // braços
    if (!sem) lados.forEach(function (s) {
      var x = s * (W / 2 - aw / 2);
      if (br === 'madeira') { var wc = corPes(m, '#a87a4f'); caixa(g, aw, armH - legH, D - 0.02, wc, x, legH, 0, { r: 0.6, tex: 'madeira' }); }
      else almofada(g, aw, armH - y0, D, c, x, y0, 0, curvo ? aw * 0.48 : (br === 'bloco' ? 0.06 : 0.05));
    });
    // almofadas redondas / decorativas
    if (m.rolos) [-1, 1].forEach(function (s) { var d = cil(g, 0.2, 0.12, tom(c, 1.05), 0, 0, 0, { r: 0.95, tex: CTX.tec }, 40); d.rotation.x = Math.PI / 2 - 0.25; d.position.set(cx + s * (iw / 2 - 0.32), seatTop + 0.2, -D / 2 + bd + 0.08); });
    var ex = m.extra || 0; for (var k = 0; k < ex; k++) { var s2 = k % 2 ? 1 : -1, q = almofada(g, 0.42, 0.42, 0.13, tom(c, k % 2 ? 0.88 : 1.07), cx + s2 * (iw / 2 - 0.3 - Math.floor(k / 2) * 0.35), seatTop - 0.02, -D / 2 + bd + 0.1, 0.07); q.rotation.x = -0.25; q.rotation.z = s2 * 0.08; }
    return { aw: aw, armH: armH, seatTop: seatTop, bd: bd, y0: y0, baseH: baseH, ct: ct, curvo: curvo };
  }
  MOV.sofa = function (g, W, D, H, m) {
    if (m.planta === 'curva') {
      var gg = new T.Group(); CTX.seg = true; sofaCorpo(gg, W * 1.04, D * 0.86, H, m); CTX.seg = false; dobrar(gg, m.raio ? m.raio / 100 : 2.6, W, D); g.add(gg); return;
    }
    sofaCorpo(g, W, D, H, m);
  };
  MOV.sofa_canto = function (g, W, D, H, m) {
    var esq = m.chaise !== 'dir', s = esq ? -1 : 1, prof = Math.min(1.02, D * 0.6), cw = m.chaiseW ? m.chaiseW / 100 : 0.92;
    var gs = new T.Group(), r = sofaCorpo(gs, W, prof, H, m, m.braco === 'nenhum' ? [] : [-s]); gs.position.z = -D / 2 + prof / 2; g.add(gs);
    var c = m.cor || '#cdbfa8', aw = r.aw, x = s * (W / 2 - cw / 2), len = D - prof, z = -D / 2 + prof + len / 2;
    if ((m.pes || 'escondidos') === 'escondidos' && m.base !== 'madeira') caixa(g, cw - 0.1, r.y0, len, tom(c, 0.45), x, 0, z - 0.03);
    else { var gl = new T.Group(); gl.position.set(x, 0, z); g.add(gl); pernas(gl, cw - 0.04, len, r.y0, corPes(m, '#4a3426'), 0.022, 0.08, metalO(m)); }
    almofada(g, cw, r.baseH, len + 0.02, tom(c, 0.92), x, r.y0, z - 0.01, Math.min(r.curvo ? 0.1 : 0.04, 0.05));
    var iw = cw - aw, xi = x - s * aw / 2;
    almofada(g, iw - 0.012, r.ct, len + prof - r.bd - 0.02, c, xi, r.y0 + r.baseH - 0.01, D / 2 - (len + prof - r.bd - 0.02) / 2, r.curvo ? 0.08 : 0.05);
    if (m.braco !== 'nenhum') {
      if (m.braco === 'madeira') caixa(g, aw, r.armH - 0.02, D - 0.02, corPes(m, '#a87a4f'), s * (W / 2 - aw / 2), 0.02, 0, { r: 0.6, tex: 'madeira' });
      else almofada(g, aw, r.armH - r.y0, D, c, s * (W / 2 - aw / 2), r.y0, 0, r.curvo ? aw * 0.48 : 0.05);
    }
  };
  MOV.cadeirao = function (g, W, D, H, m) {
    if (m.sofa) { sofaCorpo(g, W, D, H, m); return; }
    var c = m.cor || '#c8925e', f = m.forma || 'pernas', wood = m.madeira || '#8a6240';
    if (m.repousa) {
      var dc = D * 0.64, m2 = Object.assign({}, m, { repousa: 0 }), gc = new T.Group(); gc.position.z = -D / 2 + dc / 2; g.add(gc); MOV.cadeirao(gc, W * 0.8, dc, H, m2);
      var ow = W * 0.62, od = D * 0.3, oh = (m.assentoH || 45) / 100 - 0.03, oz = D / 2 - od / 2;
      if (m.basePe === 'estrela' || m.forma === 'giratoria') { cil(g, ow * 0.32, 0.02, '#a8a9ab', 0, 0, oz, { r: 0.3, m: 0.8 }); cil(g, 0.03, 0.18, '#a8a9ab', 0, 0.02, oz, { r: 0.3, m: 0.8 }); }
      else pernas(g, ow * 0.8, od * 0.8, 0.12, corPes(m, '#2b2b2b'), 0.015, 0.04);
      var ot = elip(g, ow, od, oh - 0.19, c, 0, 0.19, oz, { r: 0.95, tex: CTX.tec }); return;
    }
    if (m.concha || /jolie|evani|matilda|liara|sernin|tatiana|amanda|keluna/i.test(m.nome || '')) {
      var R = W / 2, gir = f === 'giratoria' || /girat/i.test(m.nome || ''), lg = m.pesH ? m.pesH / 100 : gir ? 0.2 : 0.17;
      var bpc = m.pes && /^#/.test(m.pes) ? m.pes : '#3a3a3a', bpo = /^#[0-4]/.test(bpc) ? { r: 0.35, m: 0.6 } : { r: 0.3, m: 0.8 };
      if (gir && m.basePe === 'cone') { cil(g, R * 0.25, lg, bpc, 0, 0, 0, { r: 0.9, tex: CTX.tec }, 32, R * 0.55); }
      else if (gir && m.basePe === 'estrela') { for (var si = 0; si < 4; si++) { var sa = Math.PI / 4 + si * Math.PI / 2; pernaInc(g, Math.cos(sa) * R * 0.7, Math.sin(sa) * R * 0.7, 0, 0, 0.05, 0.015, bpc, bpo, true, 0.03); } cil(g, 0.035, lg - 0.04, bpc, 0, 0.04, 0, bpo, 16); }
      else if (gir) { cil(g, R * 0.6, 0.025, bpc, 0, 0, 0, bpo); cil(g, 0.04, lg - 0.025, bpc, 0, 0.025, 0, bpo); }
      else pernas(g, W * 0.78, D * 0.78, lg, corPes(m, '#2b2b2b'), 0.017, 0.06, /ferro|aço|metal/i.test((m.nome || '') + (m.pes || '')) ? { r: 0.35, m: 0.5 } : /^#/.test(m.pes || '') || /carvalho|madeira/i.test(m.nome || '') ? { r: 0.6, tex: 'madeira' } : null);
      var st = m.assentoH ? m.assentoH / 100 : 0.44, aH = m.bracoH ? m.bracoH / 100 : Math.min(0.62, H - 0.08), th = Math.min(0.1, W * 0.13);
      var bz = new T.Group(); g.add(bz); bz.scale.z = D / W;
      elip(bz, W * 0.97, W * 0.97, st - 0.1 - lg, tom(c, 0.93), 0, lg, 0, { r: 0.95, tex: CTX.tec });
      var cu = elip(bz, W - 2 * th - 0.01, W * 0.86, 0.11, tom(c, 1.04), 0, st - 0.11, W * 0.04, { r: 0.95, tex: CTX.tec });
      concha(bz, R, H - lg, lg, c, m.abre || 1.3, 0, m.hf || Math.max(0.3, Math.min(1, (aH - lg) / (H - lg))), th);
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
  // mesas de centro / apoio: forma bloco|redonda_bloco|redonda_pe|pernas|vidro|dois_niveis|aro ; pe: cone|cilindro|cogumelo|cruz ; perna: redonda|quadrada|conica|metal ; base (#hex) ; mat (material do tampo)
  MOV.mesa = function (g, W, D, H, m, it) {
    var c = m.cor || '#e6dccb', b = m.base && /^#/.test(m.base) ? m.base : tom(c, 0.8), f = m.forma || ((it && it.redonda) ? 'redonda_pe' : 'pernas'), red = /redond/.test(f) || (it && it.redonda) || !!m.oval;
    var top = m.tampoH ? m.tampoH / 100 : 0.035, tp = corpo(c), vb = CTX.mad === 'vidro', mb = m.metal || /metal|aço|ferro|inox/.test(m.baseMat || '') ? { r: 0.3, m: 0.75 } : { r: 0.65, tex: CTX.mad === 'madeira' || m.baseMat === 'madeira' || /^#[4-6]/.test(b) ? 'madeira' : undefined };
    if (f === 'redonda_bloco') { var dr = elip(g, W, D, H, tp, 0, 0, 0); if (m.canelado) { var nc = 36; for (var q = 0; q < nc; q++) { var an = q / nc * Math.PI * 2; cil(g, 0.012, H - 0.01, tom(c, 0.95), Math.cos(an) * W / 2, 0, Math.sin(an) * D / 2, null, 8); } } return; }
    if (f === 'bloco') { almofada(g, W, H, D, c, 0, 0, 0, 0.008).material = tp; return; }
    if (f === 'vidro') { var gv = mat(c, { r: 0.04, op: 0.42, m: 0.1 }); caixa(g, W, top || 0.012, D, gv, 0, H - (top || 0.012), 0); var lw = Math.min(0.12, W * 0.12); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (q2) { caixa(g, lw, H - 0.012, lw, gv, q2[0] * (W / 2 - lw / 2 - 0.02), 0, q2[1] * (D / 2 - lw / 2 - 0.02)); }); return; }
    if (f === 'dois_niveis') { var w1 = W * 0.62, lo = H - top - 0.07; caixa(g, w1, top, D, tp, -W / 2 + w1 / 2, H - top, 0); caixa(g, w1 - 0.06, 0.07, D - 0.06, b, -W / 2 + w1 / 2, lo, 0, mb); caixa(g, W - w1 + 0.005, top, D * 0.94, tp, W / 2 - (W - w1) / 2, lo - top, 0); pernas(g, W, D, lo - top, b, 0.028, 0.07, mb); return; }
    if (red) {
      if (m.oval) caixa(g, 0.001, 0.001, 0.001, tp, 0, 0, 0);
      elip(g, W, D, top, tp, 0, H - top, 0);
      var pe = m.pe || 'cone', mr = Math.min(W, D), ph = H - top;
      if (pe === 'cilindro') elip(g, W * 0.6, D * 0.6, ph, vb ? mat(b, { r: 0.04, op: 0.55, m: 0.1 }) : b, 0, 0, 0, mb);
      else if (pe === 'cogumelo') { cil(g, mr * 0.16, ph, b, 0, 0, 0, mb, 32, mr * 0.16); elip(g, mr * 0.55, mr * 0.55, 0.04, b, 0, 0, 0, mb); }
      else if (pe === 'cruz') { [0, 1].forEach(function (k) { var cx2 = caixa(g, W * 0.7, ph, 0.04, b, 0, 0, 0, mb); cx2.rotation.y = k * Math.PI / 2; }); }
      else if (pe === 'pernas') pernas(g, W * 0.75, D * 0.75, ph, b, Math.min(0.02, mr * 0.035), mr * 0.08, mb);
      else { var cn = cil(g, mr * 0.22, ph, b, 0, 0, 0, mb, 40, mr * 0.32); cn.scale.set(W / mr, 1, D / mr); }
      return;
    }
    caixa(g, W, top, D, tp, 0, H - top, 0);
    var pr = m.perna || (m.metal ? 'metal' : 'redonda'), lh = H - top;
    if (pr === 'quadrada') [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (q3) { caixa(g, 0.05, lh, 0.05, b, q3[0] * (W / 2 - 0.05), 0, q3[1] * (D / 2 - 0.05), mb); });
    else if (pr === 'aro') { [-1, 1].forEach(function (s2) { caixa(g, 0.02, lh, 0.02, b, s2 * (W / 2 - 0.02), 0, D / 2 - 0.02, mb); caixa(g, 0.02, lh, 0.02, b, s2 * (W / 2 - 0.02), 0, -D / 2 + 0.02, mb); caixa(g, 0.02, 0.02, D - 0.04, b, s2 * (W / 2 - 0.02), 0, 0, mb); }); caixa(g, W - 0.02, 0.03, D - 0.02, b, 0, lh - 0.03, 0, mb); }
    else if (pr === 'conica') pernas(g, W, D, lh, b, 0.03, 0.07, mb);
    else pernas(g, W, D, lh, b, pr === 'metal' ? 0.012 : 0.022, 0.06, mb);
    if (m.prateleira) caixa(g, W - 0.1, 0.02, D - 0.1, m.prateleira === 'juta' ? mat('#c8ad82', { r: 1, tex: 'juta' }) : tp, 0, lh * 0.3, 0);
  };
  MOV.mesa_apoio = MOV.mesa;
  // ---------- móveis de caixa (aparadores, móveis TV, cómodas, mesas de cabeceira) ----------
  // m.frente: colunas da esquerda para a direita separadas por espaço; cada coluna pode empilhar partes com '/' (de cima para baixo)
  //   P = porta, G3 = 3 gavetas, A = nicho aberto (A2 = 2 prateleiras), S = porta de correr, *2 = coluna com o dobro da largura (ex.: 'A*2')
  // m.relevo: liso|ripado|gravado|floral|rattan|canelado ; m.puxador: nenhum|unha|barra|botao|canto|alca|aro
  // m.pes: madeira|metal|curvo|baixo|base|suspenso|#hex ; m.pesH (cm) ; m.forma: oval|cantos ; m.tampo (#hex) + m.tampoMat
  var TXR = {};
  function texRelevo(tipo, w, h) {
    var key = tipo + '|' + w.toFixed(2) + '|' + h.toFixed(2); if (TXR[key]) return TXR[key];
    var base = TXR[tipo];
    if (!base) {
      var N = 256, cv = document.createElement('canvas'); cv.width = cv.height = N; var x = cv.getContext('2d'), i, j, r = rnd(tipo.length * 31 + 7);
      x.fillStyle = '#ffffff'; x.fillRect(0, 0, N, N);
      if (tipo === 'ripado' || tipo === 'canelado') { var n = 8; for (i = 0; i < n; i++) { var gr = x.createLinearGradient(i * N / n, 0, (i + 1) * N / n, 0); gr.addColorStop(0, 'rgba(0,0,0,.35)'); gr.addColorStop(0.18, 'rgba(255,255,255,0)'); gr.addColorStop(0.5, 'rgba(255,255,255,.25)'); gr.addColorStop(0.85, 'rgba(0,0,0,.08)'); gr.addColorStop(1, 'rgba(0,0,0,.4)'); x.fillStyle = gr; x.fillRect(i * N / n, 0, N / n, N); } }
      else if (tipo === 'gravado') { var s = N / 4; for (i = 0; i < 4; i++) for (j = 0; j < 4; j++) { var cx = i * s + s / 2, cy = j * s + s / 2; [['rgba(255,255,255,.35)', -1, -1], ['rgba(0,0,0,.30)', 1, 1], ['rgba(0,0,0,.12)', 1, -1], ['rgba(255,255,255,.15)', -1, 1]].forEach(function (q) { x.fillStyle = q[0]; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + q[1] * s / 2, cy); x.lineTo(cx, cy + q[2] * s / 2); x.fill(); }); x.strokeStyle = 'rgba(0,0,0,.35)'; x.lineWidth = 2; x.beginPath(); x.moveTo(cx - s / 2, cy); x.lineTo(cx, cy - s / 2); x.lineTo(cx + s / 2, cy); x.lineTo(cx, cy + s / 2); x.closePath(); x.stroke(); } }
      else if (tipo === 'floral') { var s2 = N / 3; for (i = 0; i < 3; i++) for (j = 0; j < 3; j++) { var px = i * s2 + s2 / 2, py = j * s2 + s2 / 2; for (var k = 0; k < 8; k++) { var a = k * Math.PI / 4; x.fillStyle = 'rgba(0,0,0,.28)'; x.beginPath(); x.ellipse(px + Math.cos(a) * s2 * 0.22, py + Math.sin(a) * s2 * 0.22, s2 * 0.16, s2 * 0.07, a, 0, 6.3); x.fill(); x.fillStyle = 'rgba(255,255,255,.3)'; x.beginPath(); x.ellipse(px + Math.cos(a) * s2 * 0.2, py + Math.sin(a) * s2 * 0.2, s2 * 0.1, s2 * 0.035, a, 0, 6.3); x.fill(); } x.fillStyle = 'rgba(0,0,0,.4)'; x.beginPath(); x.arc(px, py, s2 * 0.07, 0, 6.3); x.fill(); } }
      else if (tipo === 'rattan') { x.fillStyle = '#d9c39b'; x.fillRect(0, 0, N, N); x.strokeStyle = 'rgba(90,60,25,.55)'; x.lineWidth = 3; for (i = -N; i < 2 * N; i += 12) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + N, N); x.stroke(); x.beginPath(); x.moveTo(i, N); x.lineTo(i + N, 0); x.stroke(); } x.lineWidth = 2; for (i = 0; i < N; i += 12) { x.beginPath(); x.moveTo(0, i); x.lineTo(N, i); x.stroke(); } for (i = 0; i < 400; i++) { x.fillStyle = 'rgba(80,50,20,' + r() * 0.3 + ')'; x.fillRect(r() * N, r() * N, 2, 2); } }
      base = TXR[tipo] = cv;
    }
    var tx = new T.CanvasTexture(base); tx.wrapS = tx.wrapT = T.RepeatWrapping;
    var cel = { ripado: [0.2, 4], canelado: [0.3, 4], gravado: [0.32, 0.32], floral: [0.3, 0.3], rattan: [0.1, 0.1] }[tipo] || [0.2, 0.2];
    tx.repeat.set(Math.max(1, w / cel[0]), tipo === 'ripado' || tipo === 'canelado' ? 1 : Math.max(1, h / cel[1])); if (T.sRGBEncoding) tx.encoding = T.sRGBEncoding; tx.anisotropy = 8;
    return (TXR[key] = tx);
  }
  function matFrente(cor, rel, w, h) {
    var key = 'F|' + (cor && cor.isColor ? cor.getHexString() : cor) + '|' + rel + '|' + w.toFixed(2) + '|' + h.toFixed(2) + '|' + CTX.mad;
    if (cacheMat[key]) return cacheMat[key];
    var m;
    if (!rel || rel === 'liso') m = corpo(cor);
    else {
      var tx = texRelevo(rel, w, h);
      m = new T.MeshStandardMaterial({ color: lin(rel === 'rattan' ? '#ffffff' : cor), roughness: 0.72, map: tx, bumpMap: tx, bumpScale: rel === 'rattan' ? 0.002 : 0.006 });
      m.envMapIntensity = 0.45;
    }
    return (cacheMat[key] = m);
  }
  function corpoForma(g, W, h, D, mt, y, forma) {
    if (forma === 'redonda') { var cy = elip(g, W, D, h, mt, 0, y, 0); return cy; }
    if (forma !== 'oval' && forma !== 'cantos') return caixa(g, W, h, D, mt, 0, y, 0);
    var r = forma === 'oval' ? D / 2 - 0.001 : Math.min(0.06, D / 4), s = new T.Shape(), a = -W / 2, b = -D / 2;
    s.moveTo(a + r, b); s.lineTo(a + W - r, b); s.absarc(a + W - r, b + r, r, -Math.PI / 2, 0, false); s.lineTo(a + W, b + D - r); s.absarc(a + W - r, b + D - r, r, 0, Math.PI / 2, false);
    s.lineTo(a + r, b + D); s.absarc(a + r, b + D - r, r, Math.PI / 2, Math.PI, false); s.lineTo(a, b + r); s.absarc(a + r, b + r, r, Math.PI, Math.PI * 1.5, false);
    var geo = new T.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 14 }); geo.rotateX(-Math.PI / 2);
    var me = sombra(new T.Mesh(geo, mt)); me.position.y = y; me.scale.z = -1; g.add(me); return me;
  }
  function movel(g, W, D, H, m, def) {
    var c = m.cor || '#b98a5e', p = m.pes || def.pes || 'madeira', susp = p === 'suspenso';
    var leg = m.pesH != null ? m.pesH / 100 : (susp ? 0 : p === 'baixo' || p === 'base' ? 0.05 : def.leg || 0.14), y0 = susp ? (m.y0 != null ? m.y0 / 100 : def.y0 || 0.35) : leg;
    var top = m.tampo ? 0.025 : 0, bh = Math.max(H - (susp ? 0 : leg) - top, 0.2), forma = m.forma, pc = corPes(m, /^#/.test(p) ? p : tom(c, 0.7));
    var mo = (p === 'metal' || p === 'curvo' || m.metal) ? { r: 0.3, m: 0.75 } : { r: 0.6, tex: 'madeira' };
    // pés
    if (p === 'curvo') [-1, 1].forEach(function (s) { var x = s * (W / 2 - 0.08); caixa(g, 0.03, 0.012, D - 0.06, pc, x, 0, 0, mo); [-1, 1].forEach(function (t) { cil(g, 0.012, leg, pc, x, 0, t * (D / 2 - 0.06), mo, 10); }); });
    else if (p === 'baixo' || p === 'base') { if (forma === 'redonda') elip(g, W - 0.04, D - 0.04, leg, tom(c, 0.55), 0, 0, 0); else caixa(g, W - 0.06, leg, D - 0.06, tom(c, 0.55), 0, 0, 0); }
    else if (!susp) { var ins = forma === 'oval' ? D / 2 : 0.05, r = p === 'metal' ? 0.011 : 0.022; [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (q) { cil(g, r, leg, pc, q[0] * (W / 2 - ins - 0.02), 0, q[1] * (D / 2 - 0.06), mo, 14, p === 'metal' ? r : r * 0.7); }); }
    // corpo
    var cb = corpo(c); corpoForma(g, W, bh, D, cb, y0, forma);
    if (m.tampo) { var tm = mat(m.tampo, { r: 0.3, tex: m.tampoMat || 'marmore' }); corpoForma(g, W + 0.01, top, D + 0.01, tm, y0 + bh, forma); }
    if (forma === 'redonda') { var ng = (m.frente || def.frente || 'G1').match(/G(\d)/), kq = ng ? +ng[1] : 1; for (var gq = 1; gq <= kq; gq++) { var ry = y0 + bh - gq * bh / (kq + (/A/.test(m.frente || '') ? 1 : 0)); var rg = sombra(new T.Mesh(new T.TorusGeometry(0.5, 0.004, 6, 48, Math.PI * 0.9), mat(tom(c, 0.4), { r: 0.8 }))); rg.rotation.x = Math.PI / 2; rg.rotation.z = Math.PI * 0.05; rg.scale.set(W * 1.002, D * 1.002, 1); rg.position.y = ry; g.add(rg); } return; }
    // frente
    var toks = (m.frente || def.frente || 'P P').split(/\s+/), wts = toks.map(function (t) { var k = t.match(/\*(\d+)/); return k ? +k[1] : 1; }), tot = wts.reduce(function (a, b) { return a + b; }, 0);
    var fw = forma === 'oval' ? W - D + 0.02 : W - 0.03, x = -fw / 2, zf = D / 2, fh = bh - 0.03, fy = y0 + 0.015, esc = tom(c, 0.35), rel = m.relevo || 'liso', pux = m.puxador || def.puxador || 'nenhum';
    var corF = m.corFrente || tom(c, 0.98), metH = m.corPux || '#b8b6b0';
    toks.forEach(function (t, i) {
      var cw = fw * wts[i] / tot, cx = x + cw / 2, partes = t.replace(/\*\d+/, '').split('/'), ph = fh / partes.length;
      partes.forEach(function (pt, j) {
        var py = fy + fh - (j + 1) * ph, tipo = pt[0], n = +(pt.slice(1)) || 1;
        if (tipo === 'A') { caixa(g, cw - 0.03, ph - 0.03, 0.004, mat(tom(c, 0.3), { r: 0.9 }), cx, py + 0.015, zf + 0.001); var ns = pt.length > 1 ? n : 0; for (var q = 1; q <= ns; q++) caixa(g, cw - 0.03, 0.02, 0.006, cb, cx, py + 0.015 + q * (ph - 0.03) / (ns + 1) - 0.01, zf + 0.004); var sh = (ph - 0.03) / (ns + 1); if (sh > 0.16 && (i + j) % 2 === 0) { var bc = ['#8c5a3c', '#2f4f6f', '#c9b38a', '#6d7b5a']; for (var bb = 0; bb < 4; bb++) caixa(g, 0.028, sh * (0.62 + (bb % 2) * 0.12), 0.006, bc[bb], cx - cw / 2 + 0.06 + bb * 0.032, py + 0.016, zf + 0.004); } return; }
        var k = tipo === 'G' ? n : 1, hh = ph / k;
        for (var u = 0; u < k; u++) {
          var yy = py + u * hh, pw = cw - 0.006, pH = hh - 0.006, dz = tipo === 'S' ? (i % 2 ? 0.006 : 0.022) : 0.006;
          var pm = matFrente(corF, rel, pw - (rel === 'rattan' ? 0.05 : 0), pH - (rel === 'rattan' ? 0.05 : 0)), pn = caixa(g, pw, pH, 0.014, pm, cx, yy + 0.003, zf + dz);
          if (rel === 'rattan') { [[pw, 0.03, 0, pH - 0.03], [pw, 0.03, 0, 0], [0.03, pH, -pw / 2 + 0.015, 0], [0.03, pH, pw / 2 - 0.015, 0]].forEach(function (f) { caixa(g, f[0], f[1], 0.018, corpo(c), cx + f[2], yy + 0.003 + f[3], zf + dz + 0.002); }); }
          var hx = tipo === 'G' ? cx : cx + ((i < toks.length / 2 - 0.01) ? 1 : -1) * (pw / 2 - 0.04), hy = tipo === 'G' ? yy + pH / 2 : yy + pH * 0.55;
          if (toks.length === 1 && tipo !== 'G') hx = cx + pw / 2 - 0.04;
          if (pux === 'barra') { if (tipo === 'G') caixa(g, Math.min(0.18, pw * 0.4), 0.012, 0.02, metH, hx, hy - 0.006, zf + dz + 0.012, { r: 0.3, m: 0.8 }); else caixa(g, 0.012, Math.min(0.16, pH * 0.4), 0.02, metH, hx, hy - Math.min(0.08, pH * 0.2), zf + dz + 0.012, { r: 0.3, m: 0.8 }); }
          else if (pux === 'botao' || pux === 'aro') { var b = cil(g, 0.016, 0.022, pux === 'aro' ? metH : tom(c, 0.8), hx, hy, zf + dz + 0.007, pux === 'aro' ? { r: 0.3, m: 0.8 } : null, 16); b.rotation.x = Math.PI / 2; b.position.set(hx, hy, zf + dz + 0.018); }
          else if (pux === 'unha') caixa(g, Math.min(0.12, pw * 0.5), 0.012, 0.004, esc, tipo === 'G' ? cx : hx, yy + pH - 0.02, zf + dz + 0.006);
          else if (pux === 'canto' || pux === 'alca') caixa(g, 0.04, 0.03, 0.004, esc, hx, yy + pH - 0.04, zf + dz + 0.006);
        }
      });
      x += cw;
    });
  }
  MOV.movel_tv = function (g, W, D, H, m) {
    var n = Math.max(2, Math.round(W / 0.6)), fr = []; for (var i = 0; i < n; i++) fr.push('P');
    movel(g, W, D, H, m, { frente: fr.join(' '), leg: 0.12, y0: 0.3 });
    var tw = Math.min(1.45, W * 0.78), tvY = H + (m.pes === 'suspenso' ? (m.y0 != null ? m.y0 / 100 : 0.3) : 0);
    caixa(g, tw, tw * 0.57, 0.035, '#121212', 0, tvY + 0.08, -D / 2 + 0.12, { r: 0.25 });
    caixa(g, 0.28, 0.08, 0.16, '#121212', 0, tvY, -D / 2 + 0.12);
  };
  // tapetes: m.padrao liso|borda|riscas|relevo|geometrico|berbere|trancado ; m.cor2 (cor do desenho) ; m.redondo
  var TXT = {};
  function texTapete(pad, c, c2, W, D, tx) {
    var key = pad + c + c2 + W + D; if (TXT[key]) return TXT[key];
    var N = 512, cv = document.createElement('canvas'); cv.width = N; cv.height = Math.round(N * D / W); var x = cv.getContext('2d'), w = cv.width, h = cv.height, i, j, r = rnd(key.length * 13);
    x.fillStyle = c; x.fillRect(0, 0, w, h); x.strokeStyle = c2; x.fillStyle = c2;
    if (pad === 'borda') { x.lineWidth = w * 0.06; x.strokeRect(w * 0.05, w * 0.05, w * 0.9, h - w * 0.1); x.lineWidth = 2; x.strokeRect(w * 0.12, w * 0.12, w * 0.76, h - w * 0.24); }
    else if (pad === 'riscas') { for (i = 0; i < h; i += h / 18) { x.globalAlpha = 0.35 + r() * 0.4; x.fillRect(0, i, w, h / 40 + r() * h / 50); } x.globalAlpha = 1; }
    else if (pad === 'relevo') { x.globalAlpha = 0.35; x.lineWidth = 3; for (i = -h; i < w + h; i += 26) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + h * 0.6, h); x.stroke(); } x.globalAlpha = 1; }
    else if (pad === 'geometrico') { x.lineWidth = 4; var s2 = w / 6; for (i = 0; i < 6; i++) for (j = 0; j < Math.ceil(h / s2); j++) { x.beginPath(); x.arc(i * s2 + s2 / 2, j * s2 + s2 / 2, s2 * 0.32, (i + j) % 2 ? 0 : Math.PI, (i + j) % 2 ? Math.PI : Math.PI * 2); x.stroke(); } }
    else if (pad === 'berbere') { x.lineWidth = 3; var s3 = w / 5; for (i = 0; i < 5; i++) for (j = 0; j < Math.ceil(h / s3); j++) { var cx = i * s3 + s3 / 2, cy = j * s3 + s3 / 2; x.beginPath(); x.moveTo(cx - s3 / 2, cy); x.lineTo(cx, cy - s3 / 2); x.lineTo(cx + s3 / 2, cy); x.lineTo(cx, cy + s3 / 2); x.closePath(); x.stroke(); } }
    else if (pad === 'trancado') { for (i = 0; i < w; i += 16) for (j = 0; j < h; j += 16) { x.fillStyle = ((i + j) / 16) % 2 ? 'rgba(0,0,0,.10)' : 'rgba(255,255,255,.08)'; x.fillRect(i, j, 16, 16); } }
    for (i = 0; i < 6000; i++) { x.fillStyle = 'rgba(0,0,0,' + r() * 0.05 + ')'; x.fillRect(r() * w, r() * h, 1.5, 1.5); }
    var t = new T.CanvasTexture(cv); if (T.sRGBEncoding) t.encoding = T.sRGBEncoding; t.anisotropy = 8; return (TXT[key] = t);
  }
  MOV.tapete = function (g, W, D, H, m) {
    var c = m.cor || '#e8dfcf', n = ((m.nome || '') + ' ' + (m.desc || '')).toLowerCase(), tx = /juta/.test(n) ? 'juta' : /lã|algodão/.test(n) ? 'linho' : 'chenille';
    var pad = m.padrao || (tx === 'juta' ? 'trancado' : 'liso'), c2 = m.cor2 || '#' + tom(c, 0.72).getHexString();
    var mt = new T.MeshStandardMaterial({ map: texTapete(pad, c, c2, W, D, tx), roughness: 1, bumpMap: textura2(tx), bumpScale: tx === 'juta' ? 0.004 : 0.002 }); mt.envMapIntensity = 0.3;
    if (m.redondo || /redond|Ø/i.test(m.nome || '')) { var e = elip(g, W, D, 0.012, mt, 0, 0, 0); return; }
    caixa(g, W, 0.012, D, mt, 0, 0, 0);
    if (m.franjas) [-1, 1].forEach(function (s2) { for (var i = 0; i < W / 0.02; i++) caixa(g, 0.004, 0.003, 0.05, c, -W / 2 + i * 0.02 + 0.01, 0, s2 * (D / 2 + 0.025)); });
  };
  // mesas de jantar: m.base pe|coluna|cone|aranha|abertas|conicas|pedestal|metal_u|cavalete|pernas ; m.perna quadrada|retangular ; m.pernaW (cm) ; m.tampoH (cm) ; m.cantos (raio cm) ; m.basecor
  MOV.mesa_jantar = function (g, W, D, H, m, it) {
    var c = m.cor || '#d8b98f', nm = m.nome || '', red = (it && it.redonda) || /Ø|redond/i.test(nm), oval = m.oval || /oval/i.test(nm);
    var b = m.base || (red ? 'pe' : (m.metal ? 'metal_u' : 'pernas')), top = (m.tampoH || 4) / 100, lh = H - top, mn = Math.min(W, D);
    var met = m.metal || b === 'metal_u', bc = m.basecor || (met ? '#1f1f1f' : tom(c, 0.78));
    var mo = met ? { r: 0.35, m: 0.6 } : (/^(pe|coluna|cone)$/.test(b) && CTX.mad === 'pedra' && !m.basecor ? { r: 0.85, tex: 'pedra' } : { r: 0.6, tex: 'madeira' });
    var tp = corpo(c);
    if (red || oval) elip(g, W, D, top, tp, 0, lh, 0); else if (m.cantos) tampoRet(g, W, D, top, tp, lh, m.cantos / 100); else caixa(g, W, top, D, tp, 0, lh, 0);
    var pw = (m.pernaW || 6) / 200, quad = m.perna === 'quadrada' || m.perna === 'retangular';
    if (b === 'pe') { cil(g, 0.08, lh, bc, 0, 0, 0, mo, 24, 0.12); elip(g, mn * 0.55, mn * 0.55, 0.03, bc, 0, 0, 0, mo); if (oval && W > 1.5) { cil(g, 0.07, lh, bc, -W * 0.25, 0, 0, mo, 24, 0.1); cil(g, 0.07, lh, bc, W * 0.25, 0, 0, mo, 24, 0.1); } }
    else if (b === 'coluna') { var cr = mn * (m.colR || 0.2); if (oval && W > 1.5) [-1, 1].forEach(function (s2) { cil(g, cr * 0.8, lh, bc, s2 * W * 0.22, 0, 0, mo, 40); }); else cil(g, cr, lh, bc, 0, 0, 0, mo, 48); }
    else if (b === 'cone') { var cc = cil(g, mn * 0.11, lh, bc, 0, 0, 0, mo, 48, mn * 0.3); if (oval) cc.scale.x = W / D; }
    else if (b === 'aranha') { var hy = lh * 0.42; cil(g, 0.045, lh - hy, bc, 0, hy, 0, mo, 20); for (var k = 0; k < 4; k++) { var an = Math.PI / 4 + k * Math.PI / 2, rr = mn * 0.36; pernaInc(g, Math.cos(an) * rr, Math.sin(an) * rr, Math.cos(an) * 0.04, Math.sin(an) * 0.04, hy + 0.04, 0.022, bc, mo, false, 0.032); } }
    else if (b === 'abertas' || b === 'conicas') {
      var ix = red || oval ? W * 0.3 : W / 2 - 0.12, iz = red || oval ? D * 0.3 : D / 2 - 0.12, sp = b === 'abertas' ? 0.07 : 0.03;
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (q) { pernaInc(g, q[0] * (ix + sp), q[1] * (iz + sp * 0.6), q[0] * ix, q[1] * iz, lh, b === 'conicas' ? pw * 0.55 : pw, bc, mo, quad, b === 'conicas' ? pw : (m.perna === 'retangular' ? pw * 0.6 : null)); });
      if (!(red || oval)) [-1, 1].forEach(function (s2) { caixa(g, W - 0.3, 0.07, 0.02, bc, 0, lh - 0.07, s2 * (iz - 0.02), mo); });
    }
    else if (b === 'pedestal') { caixa(g, W * 0.42, lh, Math.max(0.12, D * 0.22), bc, 0, 0, 0, mo); caixa(g, W * 0.55, 0.04, D * 0.55, bc, 0, 0, 0, mo); }
    else if (b === 'metal_u') { var tw = 0.04, xx = W / 2 - 0.1; [-1, 1].forEach(function (s2) { [-1, 1].forEach(function (s3) { caixa(g, tw, lh, tw, bc, s2 * xx, 0, s3 * (D / 2 - 0.08), mo); }); caixa(g, tw, tw, D - 0.12, bc, s2 * xx, 0, 0, mo); caixa(g, tw, tw, D - 0.12, bc, s2 * xx, lh - tw, 0, mo); }); }
    else if (b === 'cavalete') { [-1, 1].forEach(function (s2) { caixa(g, 0.06, lh, D * 0.7, bc, s2 * (W / 2 - 0.18), 0, 0, mo); caixa(g, 0.08, 0.05, D * 0.8, bc, s2 * (W / 2 - 0.18), 0, 0, mo); }); caixa(g, W - 0.36, 0.06, 0.04, bc, 0, lh * 0.25, 0, mo); }
    else if (red || oval) pernas(g, W * 0.72, D * 0.72, lh, bc, pw, 0.04, mo);
    else if (quad) [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (q) { caixa(g, pw * 2, lh, (m.perna === 'retangular' ? pw * 1.2 : pw * 2), bc, q[0] * (W / 2 - 0.06), 0, q[1] * (D / 2 - 0.06), mo); });
    else pernas(g, W, D, lh, bc, pw * 0.85, 0.09, mo);
  };
  MOV.cadeira = function (g, W, D, H, m) {
    var c = m.cor || '#e3aaa6', pc = corPes(m, '#6b4a32'), sy = 0.45, nm = m.nome || '';
    if (m.estilo === 'wishbone') {
      var wc2 = corPes(m, '#b48a5a'), wo2 = { r: 0.6, tex: 'madeira' }, rail = sy + 0.27, rr2 = W / 2 - 0.03;
      [[-1, 1], [1, 1]].forEach(function (q) { cil(g, 0.018, sy, wc2, q[0] * (W / 2 - 0.04), 0, q[1] * (D / 2 - 0.04), wo2, 12, 0.015); });
      var zc = -D / 2 + 0.03 + D * 0.3;
      [-1, 1].forEach(function (s2) { pernaInc(g, s2 * (W / 2 - 0.05), -D / 2 + 0.06, s2 * rr2, zc, rail, 0.016, wc2, wo2, false, 0.019); });
      caixa(g, W - 0.04, 0.03, D - 0.06, wc2, 0, sy - 0.05, 0.01, wo2);
      caixa(g, W - 0.08, 0.025, D - 0.1, mat('#d8c7a4', { r: 1, tex: 'juta' }), 0, sy - 0.03, 0.01);
      var tor = sombra(new T.Mesh(new T.TorusGeometry(rr2, 0.02, 10, 40, Math.PI), mat(wc2, wo2))); tor.rotation.x = Math.PI / 2; tor.rotation.z = Math.PI; tor.position.set(0, rail, zc); tor.scale.y = (D * 0.3) / rr2; g.add(tor);
      caixa(g, 0.06, 0.2, 0.015, wc2, 0, sy + 0.02, -D / 2 + 0.04, wo2); [-1, 1].forEach(function (s2) { pernaInc(g, s2 * 0.02, -D / 2 + 0.04, s2 * 0.09, -D / 2 + 0.035, 0.07, 0.03, wc2, wo2, true, 0.008).position.y += sy + 0.2; });
      return;
    }
    if (m.encostoCurvo) {
      pernas(g, W, D, sy - 0.05, pc, 0.016, 0.05, metalO(m) || (/^#[4-9a-f]/i.test(pc) ? { r: 0.6, tex: 'madeira' } : null));
      almofada(g, W, 0.08, D * 0.9, c, 0, sy - 0.06, 0.02, 0.035);
      var bz2 = new T.Group(); g.add(bz2); bz2.scale.z = D / W; concha(bz2, W / 2, H - sy + 0.04, sy - 0.04, c, 0.75, 0, 1, 0.05); return;
    }
    if (m.concha || /jolie|nairea|zantria/i.test(nm)) {
      pernas(g, W * 0.85, D * 0.85, sy - 0.05, /nairea/i.test(nm) ? '#3b2a20' : corPes(m, '#2b2b2b'), 0.013, 0.05, /^#[a-f0-9]{6}$/i.test(m.pes || '') && !/^#[0-3]/.test(m.pes) ? { r: 0.6, tex: 'madeira' } : { r: 0.4, m: 0.4 });
      elip(g, W * 0.95, D * 0.9, 0.08, c, 0, sy - 0.06, 0.02, { r: 0.95, tex: CTX.tec });
      var R = W / 2, bz = new T.Group(); g.add(bz); bz.scale.z = D / W; concha(bz, R, Math.max(H - sy + 0.06, 0.25), sy - 0.06, c, m.abre || (/zantria/i.test(nm) ? 1.25 : 1.05), 0, m.hf || (/zantria/i.test(nm) ? 0.6 : 0.75), 0.045); return;
    }
    if (/olea|keluna|carbalis|uish|visby/i.test(nm)) {
      var wc = /escur/i.test(nm) ? '#4a3426' : '#b48a5a', bracos = /olea|carbalis|visby/i.test(nm) || m.bracos;
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (q) { caixa(g, 0.035, q[1] < 0 ? H - 0.02 : (bracos ? 0.66 : sy), 0.035, wc, q[0] * (W / 2 - 0.03), 0, q[1] * (D / 2 - 0.03), { r: 0.6, tex: 'madeira' }); });
      almofada(g, W - 0.08, 0.07, D - 0.08, c, 0, sy - 0.04, 0.01, 0.03);
      almofada(g, W - 0.1, Math.max(H - sy - 0.12, 0.2), 0.06, c, 0, sy + 0.1, -D / 2 + 0.05, 0.03);
      if (bracos) [-1, 1].forEach(function (q) { caixa(g, 0.045, 0.03, D - 0.02, wc, q * (W / 2 - 0.03), 0.66, 0, { r: 0.6, tex: 'madeira' }); });
      caixa(g, W - 0.06, 0.03, 0.03, wc, 0, 0.15, -D / 2 + 0.03, { r: 0.6, tex: 'madeira' }); return;
    }
    if (m.estilo === 'rattan' || /rattan|vime|ratã/i.test(nm)) {
      var fc = m.madeira && /^#/.test(m.madeira) ? m.madeira : '#8a6240', rm = matFrente('#ffffff', 'rattan', W, 0.4), wo = { r: 0.6, tex: 'madeira' };
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (q) { cil(g, 0.016, q[1] < 0 ? H - 0.02 : sy, fc, q[0] * (W / 2 - 0.03), 0, q[1] * (D / 2 - 0.03), wo, 10); });
      caixa(g, W - 0.04, 0.03, D - 0.04, fc, 0, sy - 0.03, 0, wo); caixa(g, W - 0.08, 0.008, D - 0.08, rm, 0, sy, 0);
      caixa(g, W - 0.06, Math.max(H - sy - 0.12, 0.2), 0.015, rm, 0, sy + 0.12, -D / 2 + 0.03); caixa(g, W - 0.04, 0.03, 0.03, fc, 0, H - 0.05, -D / 2 + 0.03, wo);
      return;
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
    if (m.encosto && /rattan|vime/i.test(m.nome || '')) { var rb = caixa(g, W * 0.92, Math.max(H - sy - 0.06, 0.15), 0.015, matFrente('#ffffff', 'rattan', W, 0.3), 0, sy + 0.06, -D / 2 + 0.05); [-1, 1].forEach(function (q) { caixa(g, 0.025, H - sy, 0.025, pc, q * (W * 0.46), sy, -D / 2 + 0.05, metalO(m) || { r: 0.6, tex: 'madeira' }); }); caixa(g, W * 0.95, 0.025, 0.025, pc, 0, H - 0.03, -D / 2 + 0.05, { r: 0.6, tex: 'madeira' }); }
    else if (m.encosto) almofada(g, W * 0.95, Math.max(H - sy, 0.15), 0.06, c, 0, sy + 0.04, -D / 2 + 0.05, 0.03);
  };
  // camas: m.cabTipo canais|liso|curva|capitone|madeira|ripado|ferro|rattan ; m.cab (altura da cabeceira cm) ; m.pes ; m.base estofada|madeira|metal|gavetas
  MOV.cama = function (g, W, D, H, m) {
    var c = m.cor || '#dcdad6', cab = (m.cab || (H * 100)) / 100, nm = (m.nome || '').toLowerCase();
    var tipo = m.cabTipo || (/ferro|metal/.test(nm) && !/inox/.test(nm) ? 'ferro' : (m.madeira || /madeira|manga|carvalho|mdf|pinho/.test(nm)) && !/estofad|tecido|bouclé|chenille/.test(nm) ? 'madeira' : 'canais');
    var madeira = tipo === 'madeira' || tipo === 'ripado' || tipo === 'rattan', base = m.base || (tipo === 'ferro' ? 'metal' : madeira ? 'madeira' : 'estofada');
    var leg = m.pesH != null ? m.pesH / 100 : base === 'metal' ? 0.18 : madeira ? 0.08 : 0.04, fh = base === 'metal' ? 0.3 : madeira ? 0.28 : 0.34, wc = corpo(c), mm = { r: 0.3, m: 0.75 };
    var pc = corPes(m, base === 'metal' ? c : '#4a3426');
    if (base === 'metal') { [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (q) { cil(g, 0.015, fh, c, q[0] * (W / 2 - 0.03), 0, q[1] * (D / 2 - 0.03), mm, 10); }); [-1, 1].forEach(function (s2) { var rl = caixa(g, 0.03, 0.03, D, c, s2 * (W / 2 - 0.03), fh - 0.08, 0, mm); }); caixa(g, W, 0.03, 0.03, c, 0, fh - 0.08, D / 2 - 0.03, mm); }
    else {
      pernas(g, W, D, leg, pc, 0.02, 0.1, /metal|inox/.test(m.pes || '') || /inox/.test(nm) ? mm : { r: 0.6, tex: 'madeira' });
      if (madeira) caixa(g, W, fh - leg, D, wc, 0, leg); else almofada(g, W, fh - leg, D, c, 0, leg, 0, 0.03);
      if (base === 'gavetas') [-0.22, 0.2].forEach(function (zf) { caixa(g, 0.012, (fh - leg) * 0.7, D * 0.38, tom(c, 0.94), W / 2 + 0.004, leg + (fh - leg) * 0.15, zf * D); caixa(g, 0.012, 0.015, 0.12, tom(c, 0.5), W / 2 + 0.012, leg + (fh - leg) * 0.6, zf * D); });
    }
    caixa(g, W - 0.08, 0.22, D - 0.14, '#fbfaf7', 0, fh - (base === 'metal' ? 0.08 : 0), 0.04, { r: 0.95 });
    var ty = fh - (base === 'metal' ? 0.08 : 0), ch = Math.max(cab, ty + 0.3), z0 = -D / 2;
    if (tipo === 'ferro') {
      [-1, 1].forEach(function (s4) { cil(g, 0.018, ch, c, s4 * (W / 2 - 0.02), 0, z0 + 0.03, mm, 12); cil(g, 0.018, ty + 0.25, c, s4 * (W / 2 - 0.02), 0, D / 2 - 0.03, mm, 12); });
      [ch - 0.04, ty + 0.12].forEach(function (y) { var t = cil(g, 0.014, W - 0.04, c, 0, 0, 0, mm, 10); t.rotation.z = Math.PI / 2; t.position.set(0, y, z0 + 0.03); });
      var tf = cil(g, 0.014, W - 0.04, c, 0, 0, 0, mm, 10); tf.rotation.z = Math.PI / 2; tf.position.set(0, ty + 0.22, D / 2 - 0.03);
      var nv = Math.round(W / 0.14); for (var v = 1; v < nv; v++) cil(g, 0.007, ch - ty - 0.16, c, -W / 2 + v * W / nv, ty + 0.12, z0 + 0.03, mm, 8);
    } else if (madeira) {
      var hp = ch - leg, hz = z0 + 0.03;
      if (tipo === 'ripado') { var ns = Math.round(W / 0.07); for (var k = 0; k < ns; k++) caixa(g, W / ns - 0.012, hp, 0.04, wc, -W / 2 + (k + 0.5) * W / ns, leg, hz); caixa(g, W, 0.04, 0.05, wc, 0, ch - 0.04, hz); }
      else if (tipo === 'rattan') { caixa(g, W, hp, 0.05, wc, 0, leg, hz); caixa(g, W - 0.14, hp - 0.2 - (ty - leg), 0.012, matFrente('#ffffff', 'rattan', W - 0.14, hp - 0.2), 0, ty + 0.06, hz + 0.026); }
      else { caixa(g, W, hp, 0.05, wc, 0, leg, hz); if (m.cabRelevo) caixa(g, W - 0.1, hp - (ty - leg) - 0.1, 0.012, matFrente(c, m.cabRelevo, W - 0.1, hp - 0.2), 0, ty + 0.04, hz + 0.026); }
    } else {
      var hh = ch - leg, hzz = z0 + 0.05;
      if (tipo === 'curva') { var cb = almofada(g, W + 0.04, hh, 0.12, c, 0, leg, hzz, 0.06); var tp2 = cil(g, 0.08, W + 0.04, c, 0, 0, 0, { r: 0.95, tex: CTX.tec }, 24); tp2.rotation.z = Math.PI / 2; tp2.position.set(0, leg + hh - 0.02, hzz); }
      else {
        almofada(g, W, hh, 0.1, c, 0, leg, hzz, 0.04);
        if (tipo === 'canais') { var nc = Math.max(3, Math.round(W / 0.22)); for (var q2 = 1; q2 < nc; q2++) caixa(g, 0.008, hh - 0.12, 0.012, tom(c, 0.82), -W / 2 + q2 * W / nc, leg + 0.06, hzz + 0.055); }
        if (tipo === 'capitone') { var nx = Math.round(W / 0.2), ny = Math.max(2, Math.round((ch - ty - 0.1) / 0.18)); for (var ix = 1; ix < nx; ix++) for (var iy = 0; iy < ny; iy++) { var bt = cil(g, 0.012, 0.01, tom(c, 0.7), 0, 0, 0, null, 10); bt.rotation.x = Math.PI / 2; bt.position.set(-W / 2 + ix * W / nx + (iy % 2 ? W / nx / 2 : 0), ty + 0.12 + iy * 0.18, hzz + 0.052); } }
      }
    }
    var n = W > 1.3 ? 2 : 1, pw = (W - 0.24) / n;
    for (var i = 0; i < n; i++) almofada(g, pw - 0.06, 0.13, 0.4, '#f4f1ea', -W / 2 + 0.12 + pw * (i + 0.5), ty + 0.2, -D / 2 + 0.4, 0.06);
    almofada(g, W - 0.06, 0.07, D * 0.62, m.manta || '#e4ddd1', 0, ty + 0.19, D * 0.17, 0.03);
  };
  MOV.cama_solteiro = MOV.cama;
  MOV.cabeceira = function (g, W, D, H, m) {
    var susp = m.suspensa || m.pes === 'suspenso';
    movel(g, W, D, H, Object.assign({}, m, susp ? { pes: 'suspenso' } : {}), { frente: susp ? 'G1' : (H > 0.5 ? 'G1/A' : 'G1'), leg: H > 0.45 ? 0.14 : 0.1, y0: 0.42, puxador: 'unha' });
  };
  MOV.comoda = function (g, W, D, H, m) {
    var gav = +m.gav || 3, fr = gav >= 6 ? (W > 1.3 ? 'G3 G3' : 'G3 G3') : gav === 4 ? 'G4' : 'G' + gav;
    if (gav >= 6 && W > 1.6) fr = 'G2 G2 G2';
    movel(g, W, D, H, m, { frente: fr, leg: 0.12, puxador: 'barra' });
  };
  MOV.roupeiro = function (g, W, D, H, m) {
    if (m.frente) { movel(g, W, D, H, m, { frente: m.frente, leg: 0.08, puxador: 'barra' }); return; }
    var c = m.cor || '#e9dcc6', aberto = m.aberto || /aberto|modular/i.test(m.nome || '');
    if (aberto) {
      [-1, 1].forEach(function (s) { caixa(g, 0.03, H, D, c, s * (W / 2 - 0.015), 0); }); caixa(g, W, 0.03, D, c, 0, H - 0.03); caixa(g, W, 0.03, D, c, 0, 0.2);
      var br0 = cil(g, 0.012, W - 0.06, '#9a9c9e', 0, 0, 0, { m: 0.8, r: 0.3 }); br0.rotation.z = Math.PI / 2; br0.position.set(0, H - 0.25, 0);
      var cores = ['#d9cbb4', '#7a8b9c', '#efe9df', '#3e3e3e', '#a35d4a', '#c8b48f'], n = Math.floor((W - 0.1) / 0.09);
      for (var i = 0; i < n; i++) caixa(g, 0.05, 0.75 + (i % 3) * 0.12, D * 0.75, cores[i % cores.length], -W / 2 + 0.08 + i * 0.09, H - 1.0 - (i % 3) * 0.12);
      return;
    }
    var leg = 0.1; pernas(g, W, D, leg, tom(c, 0.55), 0.015, 0.05); caixa(g, W, H - leg, D, corpo(c), 0, leg);
    var nd = W > 1.3 ? 3 : 2; for (var k = 1; k < nd; k++) caixa(g, 0.006, H - leg - 0.04, 0.006, tom(c, 0.6), -W / 2 + k * W / nd, leg + 0.02, D / 2 + 0.002);
    for (var q = 0; q < nd; q++) caixa(g, 0.015, 0.28, 0.02, '#b49a72', -W / 2 + (q + 0.5) * W / nd + (q % 2 ? -1 : 1) * (W / nd / 2 - 0.05), leg + (H - leg) * 0.48, D / 2 + 0.01);
  };
  MOV.secretaria = function (g, W, D, H, m) {
    var c = m.cor || '#d8b98f', met = m.metal || /aço|metal|ferro/i.test(m.nome || ''), pc = m.base || (met ? '#2b2b2b' : tom(c, 0.75)), top = 0.03, mo = met ? { r: 0.35, m: 0.6 } : { r: 0.6, tex: 'madeira' };
    var tc = m.tampo || c; caixa(g, W, top, D, m.tampo ? mat(m.tampo, { r: 0.6, tex: 'madeira' }) : corpo(c), 0, H - top);
    var gw = m.gaveteiro ? Math.min(0.42, W * 0.35) : 0, gx = m.gaveteiro === 'esq' ? -W / 2 + gw / 2 : W / 2 - gw / 2;
    if (gw) { caixa(g, gw, H - top - 0.03, D - 0.04, met ? mat(c, { r: 0.35, m: 0.5 }) : corpo(c), gx, 0.03, 0); for (var i = 0; i < 3; i++) { var yy = 0.05 + i * (H - top - 0.08) / 3; caixa(g, gw - 0.02, (H - top - 0.08) / 3 - 0.01, 0.01, matFrente(tom(c, 0.97), m.relevo || 'liso', gw, 0.2), gx, yy, D / 2 - 0.015); caixa(g, 0.1, 0.012, 0.015, tom(c, 0.5), gx, yy + (H - top - 0.08) / 6, D / 2 - 0.004); } }
    if (m.perna === 'aro') [-1, 1].forEach(function (s2) { if (gw && s2 === (m.gaveteiro === 'esq' ? -1 : 1)) return; var x = s2 * (W / 2 - 0.03); caixa(g, 0.03, H - top, 0.03, pc, x, 0, D / 2 - 0.05, mo); caixa(g, 0.03, H - top, 0.03, pc, x, 0, -D / 2 + 0.05, mo); caixa(g, 0.03, 0.03, D - 0.1, pc, x, 0, 0, mo); caixa(g, 0.03, 0.03, D - 0.1, pc, x, H - top - 0.03, 0, mo); });
    else [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (q) { if (gw && q[0] === (m.gaveteiro === 'esq' ? -1 : 1)) return; cil(g, met ? 0.014 : 0.02, H - top, pc, q[0] * (W / 2 - 0.05), 0, q[1] * (D / 2 - 0.05), mo, 12, met ? 0.014 : 0.015); });
    var ng = m.gavetas == null ? (gw ? 0 : 1) : +m.gavetas;
    for (var k = 0; k < ng; k++) { var gwid = Math.min(0.5, (W - 0.2) / ng), xx = ng === 1 ? (gw ? -W * 0.1 : W * 0.15) : -W / 2 + 0.1 + gwid * (k + 0.5); caixa(g, gwid - 0.02, 0.11, D * 0.85, c, xx, H - top - 0.11); caixa(g, gwid - 0.03, 0.09, 0.008, matFrente(m.corFrente || tom(c, 0.97), m.relevo || 'liso', gwid, 0.09), xx, H - top - 0.1, D * 0.425 + 0.004); caixa(g, 0.08, 0.01, 0.012, tom(c, 0.5), xx, H - top - 0.06, D * 0.425 + 0.01); }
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
    var n = W > 1.3 ? 3 : 2, fr = []; for (var i = 0; i < n; i++) fr.push('P');
    movel(g, W, D, H, m, { frente: fr.join(' '), leg: 0.16, y0: 0.8 });
    var y = H + (m.pes === 'suspenso' ? (m.y0 != null ? m.y0 / 100 : 0.8) - (m.pesH || 0) / 100 : 0);
    cil(g, 0.07, 0.26, '#e8e0d2', W * 0.3, y, 0, null, 24, 0.05); cil(g, 0.1, 0.03, '#c9b38a', -W * 0.25, y, 0, null, 24);
  };
  MOV.varanda = function (g, W, D, H, m, it) {
    var c = m.cor || '#a87a4f', red = (it && it.redonda) || /Ø|redond/i.test(m.nome || ''), top = 0.03;
    if (red) { elip(g, W, D, top, c, 0, H - top, 0); cil(g, 0.025, H - top, tom(c, 0.75), 0, 0, 0, null, 12); elip(g, W * 0.5, D * 0.5, 0.02, tom(c, 0.75), 0, 0, 0); }
    else { caixa(g, W, top, D, c, 0, H - top, 0, m.basecor ? { r: 0.6, tex: 'madeira' } : null); pernas(g, W, D, H - top, m.basecor || tom(c, 0.75), 0.015, 0.03, m.basecor ? { r: 0.35, m: 0.6 } : null); }
  };
  MOV.puff = function (g, W, D, H, m) {
    var c = m.cor || '#cdbfa8', f = m.forma || 'quadrado', ph = m.pesH ? m.pesH / 100 : 0;
    if (ph) { pernas(g, W * 0.75, D * 0.75, ph, corPes(m, '#5a3f2c'), 0.018, 0.02, { r: 0.6, tex: 'madeira' }); var gp = new T.Group(); gp.position.y = ph; g.add(gp); MOV.puff(gp, W, D, H - ph, Object.assign({}, m, { pesH: 0 })); return; }
    if (f === 'redondo' || f === 'oval') { elip(g, W, D, H - 0.02, c, 0, 0.02, 0, { r: 0.95, tex: CTX.tec }); if (/bandeja/i.test(m.nome || '')) elip(g, W * 0.92, D * 0.92, 0.02, '#c8a77e', 0, H - 0.02, 0); }
    else almofada(g, W, H, D, c, 0, 0, 0, 0.06);
  };
  MOV.candeeiro = function (g, W, D, H, m) {
    var c = m.cor || '#2b2b2b', f = m.forma || 'abajur', ab = m.abajur || '#efe8da', mo = { r: 0.35, m: 0.6 }, sr = Math.max(W, 0.3) * 0.5;
    if (f === 'cone' || f === 'ceramica') {
      var bh = H - 0.45, bm = f === 'cone' ? { r: 0.6, tex: 'madeira' } : { r: 0.25 };
      if (f === 'cone') cil(g, 0.06, bh, c, 0, 0, 0, bm, 32, 0.13);
      else { var pts = []; for (var i = 0; i <= 16; i++) { var t = i / 16; pts.push(new T.Vector2(0.06 + 0.1 * Math.sin(Math.PI * (0.15 + t * 0.85)) + (t < 0.05 ? 0.02 : 0), t * bh)); } pts.push(new T.Vector2(0.03, bh)); var la = sombra(new T.Mesh(new T.LatheGeometry(pts, 36), mat(c, bm))); g.add(la); }
      cil(g, 0.008, 0.12, '#9a9c9e', 0, bh, 0, mo, 8);
      cil(g, sr * 0.85, 0.45 * 0.75, ab, 0, bh + 0.05, 0, { em: '#ffe9c0', r: 1 }, 40, sr);
      return;
    }
    if (f === 'tripe') { [0, 1, 2].forEach(function (k) { var a = k * 2.094, lg = cil(g, 0.012, H - 0.3, c, 0, 0, 0, { r: 0.6, tex: 'madeira' }, 8); lg.position.set(Math.cos(a) * 0.12, 0, Math.sin(a) * 0.12); lg.rotation.set(Math.sin(a) * 0.14, 0, -Math.cos(a) * 0.14); }); cil(g, sr, 0.3, ab, 0, H - 0.32, 0, { em: '#ffe9c0', r: 1 }, 36, sr * 1.15); return; }
    cil(g, Math.min(W, D) * 0.45, 0.025, c, 0, 0, 0, mo, 28);
    if (f === 'arco') { cil(g, 0.012, H * 0.75, c, 0, 0.02, 0, mo, 10); var a2 = cil(g, 0.01, 0.45, c, 0.18, H * 0.72, 0, mo, 10); a2.rotation.z = -1.1; cil(g, 0.09, 0.08, c, 0.38, H * 0.78, 0, mo, 24, 0.03); return; }
    if (f === 'cogumelo') { cil(g, 0.012, H - 0.12, c, 0, 0.02, 0, mo, 10); var s3 = new T.Mesh(new T.SphereGeometry(0.18, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), mat(ab, { em: '#ffe9c0', r: 1 })); s3.position.y = H - 0.12; g.add(s3); return; }
    if (f === 'led') { cil(g, 0.012, H - 0.06, c, 0, 0.02, 0, mo, 10); cil(g, 0.1, 0.05, c, 0, H - 0.06, 0, mo, 24, 0.12); cil(g, 0.095, 0.004, '#fff8e8', 0, H - 0.064, 0, { em: '#ffefc8', r: 1 }, 24); return; }
    cil(g, 0.012, H - 0.25, c, 0, 0.02, 0, mo, 10);
    cil(g, sr, 0.3, ab, 0, H - 0.3, 0, { em: '#ffe9c0', r: 1 }, 36, sr * 1.16);
  };
  // consolas: mesa estreita (tampo + pernas, prateleira, gavetas) ou, com m.frente, um móvel de caixa
  MOV.consola = function (g, W, D, H, m) {
    if (m.frente) { movel(g, W, D, H, m, { frente: m.frente, leg: 0.06, puxador: 'canto' }); return; }
    var c = m.cor || '#b98a5e', b = m.base && /^#/.test(m.base) ? m.base : c, top = m.tampoH ? m.tampoH / 100 : 0.035, met = m.metal || /ferro|aço|metal/.test(m.pes || '');
    var mo = met ? { r: 0.35, m: 0.6 } : { r: 0.6, tex: 'madeira' }, tp = corpo(c);
    caixa(g, W, top, D, tp, 0, H - top, 0);
    if (m.perna === 'painel') [-1, 1].forEach(function (s2) { caixa(g, 0.04, H - top, D, tp, s2 * (W / 2 - 0.02), 0, 0); });
    else if (m.perna === 'aro') [-1, 1].forEach(function (s2) { var x = s2 * (W / 2 - 0.03); caixa(g, 0.025, H - top, 0.025, b, x, 0, D / 2 - 0.03, mo); caixa(g, 0.025, H - top, 0.025, b, x, 0, -D / 2 + 0.03, mo); caixa(g, 0.025, 0.025, D - 0.06, b, x, 0, 0, mo); });
    else pernas(g, W, D, H - top, b, met ? 0.012 : 0.022, 0.05, mo);
    if (m.prateleira) caixa(g, W - (m.perna === 'painel' ? 0.08 : 0.06), 0.025, D - 0.06, m.prateleira === 'juta' ? mat('#c8ad82', { r: 1, tex: 'juta' }) : tp, 0, 0.14, 0);
    var ng = +m.gavetas || 0; for (var k = 0; k < ng; k++) { var gw = (W - 0.1) / ng, xx = -W / 2 + 0.05 + gw * (k + 0.5); caixa(g, gw - 0.01, 0.12, D - 0.04, c, xx, H - top - 0.12, 0); caixa(g, gw - 0.02, 0.1, 0.01, matFrente(tom(c, 0.97), m.relevo || 'liso', gw, 0.1), xx, H - top - 0.11, D / 2 - 0.015); cil(g, 0.012, 0.015, tom(c, 0.5), xx, H - top - 0.06, D / 2, null, 12).rotation.x = Math.PI / 2; }
    cil(g, 0.06, 0.2, '#e8e0d2', W * 0.3, H, 0, null, 24, 0.045); cil(g, 0.09, 0.025, '#c9b38a', -W * 0.28, H, 0, null, 24);
  };
  MOV.sapateira = function (g, W, D, H, m) { movel(g, W, D, H, m, { frente: W > 0.75 ? 'P P' : 'P', leg: 0.06, puxador: 'unha' }); };
  // espelhos: m.forma retangular|oval|arco|redondo ; m.grelha (janela) ; de pé (encostado) quando D > 0.15
  MOV.espelho = function (g, W, D, H, m) {
    var c = m.cor || '#2b2b2b', fr = m.moldura ? m.moldura / 100 : 0.025, f = m.forma || 'retangular', pe = D > 0.15, gg = new T.Group(); g.add(gg);
    var vid = new T.MeshStandardMaterial({ color: lin('#e9eef0'), metalness: 1, roughness: 0.04 }); vid.envMapIntensity = 1.2;
    var mf = /madeira|bambu/.test((m.nome || '').toLowerCase()) ? mat(c, { r: 0.6, tex: 'madeira' }) : mat(c, { r: 0.35, m: 0.6 });
    var th = 0.03, yb = pe ? 0 : Math.max(0, (m.y0 != null ? m.y0 / 100 : 0));
    if (f === 'retangular') { caixa(gg, W, H, th, mf, 0, yb, 0); caixa(gg, W - 2 * fr, H - 2 * fr, 0.004, vid, 0, yb + fr, th / 2 + 0.002); }
    else {
      var sh = new T.Shape(), r = W / 2; if (f === 'arco') { sh.moveTo(-r, 0); sh.lineTo(r, 0); sh.lineTo(r, H - r); sh.absarc(0, H - r, r, 0, Math.PI, false); sh.lineTo(-r, 0); } else { sh.absellipse(0, H / 2, r, H / 2, 0, Math.PI * 2, false); }
      var g1 = new T.ExtrudeGeometry(sh, { depth: th, bevelEnabled: false, curveSegments: 40 }); var mm = sombra(new T.Mesh(g1, mf)); mm.position.set(0, yb, -th / 2); gg.add(mm);
      var g2 = new T.ShapeGeometry(sh, 40); var mv = new T.Mesh(g2, vid); mv.scale.set((W - 2 * fr) / W, (H - 2 * fr) / H, 1); mv.position.set(0, yb + fr, th / 2 + 0.003); gg.add(mv);
    }
    if (m.grelha) { var nx = 2, ny = 3; for (var i = 1; i < nx; i++) caixa(gg, 0.015, H - 2 * fr, 0.01, mf, -W / 2 + i * W / nx, yb + fr, th / 2 + 0.006); for (var j = 1; j < ny; j++) caixa(gg, W - 2 * fr, 0.015, 0.01, mf, 0, yb + j * H / ny, th / 2 + 0.006); }
    if (pe) { gg.rotation.x = -0.12; gg.position.z = D / 2 - 0.05 - H * 0.06; }
    else gg.position.z = -D / 2 + th / 2;
  };
  // bancos: m.tipo estofado|madeira|corda|ripas ; m.prateleira ; m.pes
  MOV.banco = function (g, W, D, H, m) {
    var c = m.cor || '#e3d9c5', t = m.tipo || 'estofado', wc = m.madeira && /^#/.test(m.madeira) ? m.madeira : '#5a3d2b', met = /ferro|aço|metal/.test(m.pes || '') || m.metal;
    var mo = met ? { r: 0.35, m: 0.6 } : { r: 0.6, tex: 'madeira' }, pc = m.pes && /^#/.test(m.pes) ? m.pes : met ? (m.corPes || '#d9cdb6') : wc;
    if (t === 'estofado') { pernas(g, W, D, 0.14, pc, met ? 0.012 : 0.02, 0.05, mo); caixa(g, W, 0.04, D, mat(wc, mo), 0, 0.14, 0); almofada(g, W - 0.02, H - 0.18, D - 0.02, c, 0, 0.18, 0, 0.05); }
    else if (t === 'corda') { pernas(g, W, D, H - 0.04, wc, 0.022, 0.04, mo); [-1, 1].forEach(function (s2) { caixa(g, W, 0.04, 0.04, wc, 0, H - 0.04, s2 * (D / 2 - 0.02), mo); }); var nr = Math.round(W / 0.03); for (var i = 0; i < nr; i++) caixa(g, 0.022, 0.015, D - 0.06, mat('#d8c7a4', { r: 1, tex: 'juta' }), -W / 2 + 0.03 + i * (W - 0.06) / nr, H - 0.035, 0); }
    else if (t === 'ripas') { pernas(g, W, D, H - 0.03, wc, 0.022, 0.05, mo); var ns = Math.round(D / 0.06); for (var k = 0; k < ns; k++) caixa(g, W, 0.025, D / ns - 0.012, mat(c, { r: 0.6, tex: 'madeira' }), 0, H - 0.025, -D / 2 + (k + 0.5) * D / ns); }
    else { pernas(g, W, D, H - 0.04, wc, 0.022, 0.05, mo); caixa(g, W, 0.04, D, corpo(c), 0, H - 0.04, 0); if (m.almofada) almofada(g, W - 0.04, 0.06, D - 0.04, m.almofada, 0, H, 0, 0.03); }
    if (m.prateleira) caixa(g, W - 0.04, 0.02, D - 0.04, met ? mat(pc, mo) : mat(wc, mo), 0, 0.1, 0);
  };
  // cadeiras de escritório: m.base estrela|quatro|disco ; m.bracos ; m.cabeca ; m.rede (costas em malha)
  MOV.cadeira_escritorio = function (g, W, D, H, m) {
    var c = m.cor || '#3a3a3a', bc = m.corBase || '#2b2b2b', mo = { r: 0.35, m: 0.6 }, b = m.base || 'estrela', sy = 0.47, R = Math.min(W, D) * 0.45;
    if (b === 'disco') cil(g, R * 0.8, 0.02, bc, 0, 0, 0, mo, 32);
    else { var n = b === 'quatro' ? 4 : 5; for (var i = 0; i < n; i++) { var a = i * Math.PI * 2 / n, br = caixa(g, R, 0.03, 0.04, bc, 0, 0, 0, mo); br.position.set(Math.cos(a) * R / 2, 0.06, Math.sin(a) * R / 2); br.rotation.y = -a; var rd = cil(g, 0.025, 0.03, '#1a1a1a', 0, 0, 0, null, 12); rd.rotation.z = Math.PI / 2; rd.position.set(Math.cos(a) * R, 0.025, Math.sin(a) * R); } }
    cil(g, 0.025, sy - 0.12, '#555555', 0, b === 'disco' ? 0.02 : 0.08, 0, mo, 12);
    almofada(g, W * 0.82, 0.08, D * 0.8, c, 0, sy - 0.08, 0.02, 0.035);
    var bh = H - sy - 0.04, bw = W * 0.78;
    if (m.rattan) { caixa(g, bw, bh * 0.75, 0.02, matFrente('#ffffff', 'rattan', bw, bh), 0, sy + 0.12, -D / 2 + 0.06); caixa(g, bw + 0.03, 0.03, 0.03, m.madeira || '#4a3426', 0, sy + 0.12 + bh * 0.75, -D / 2 + 0.06, { r: 0.6, tex: 'madeira' }); [-1, 1].forEach(function (s2) { caixa(g, 0.025, bh * 0.85, 0.025, m.madeira || '#4a3426', s2 * bw / 2, sy, -D / 2 + 0.06, { r: 0.6, tex: 'madeira' }); }); }
    else if (m.concha) { var bz = new T.Group(); g.add(bz); bz.scale.z = D / W; concha(bz, W * 0.45, bh + 0.08, sy - 0.04, c, 1.15, 0.02, 0.6, 0.06); }
    else { var cs = almofada(g, bw, bh, 0.06, m.rede ? tom(c, 0.8) : c, 0, sy + 0.03, -D / 2 + 0.07, 0.04); cs.rotation.x = -0.1; caixa(g, 0.04, 0.16, 0.03, '#2b2b2b', 0, sy - 0.04, -D / 2 + 0.06, mo); }
    if (m.cabeca) almofada(g, bw * 0.55, 0.14, 0.06, c, 0, H - 0.12, -D / 2 + 0.03, 0.03);
    if (m.bracos) [-1, 1].forEach(function (s2) { caixa(g, 0.025, 0.2, 0.025, bc, s2 * (W * 0.43), sy - 0.02, 0, mo); almofada(g, 0.06, 0.03, D * 0.4, '#2b2b2b', s2 * (W * 0.43), sy + 0.18, 0, 0.012); });
  };
  // reflexos suaves (ambiente de estúdio) para metal, vidro e vernizes
  // ---------- decoração: plantas, luz, arte, têxteis, objetos ----------
  var TXD = {};
  function canvasTex(key, N, M2, draw, alpha) {
    if (TXD[key]) return TXD[key]; var cv = document.createElement('canvas'); cv.width = N; cv.height = M2 || N; var x = cv.getContext('2d'); draw(x, N, M2 || N);
    var tx = new T.CanvasTexture(cv); if (T.sRGBEncoding) tx.encoding = T.sRGBEncoding; tx.anisotropy = 8; return (TXD[key] = tx);
  }
  function folhaTex(tipo) {
    return canvasTex('folha_' + tipo, 128, 256, function (x, N, H) {
      var r = rnd(tipo.length * 31 + 7), cores = { ficus: ['#3f6b2f', '#5e8a3f'], monstera: ['#2f5e2c', '#4f8a3c'], oliveira: ['#7d8f6a', '#a3b090'], kentia: ['#3d6e33', '#6a9a4a'], strelitzia: ['#3e6a4a', '#5f8c66'], sansevieria: ['#3a5f34', '#8fae6a'], pothos: ['#4c8a3a', '#9bc46a'], bonsai: ['#3f6a2f', '#6f9a4a'], orquidea: ['#3f6a35', '#5c8a46'] }[tipo] || ['#3f6b2f', '#5e8a3f'];
      var gr = x.createLinearGradient(0, 0, N, 0); gr.addColorStop(0, cores[0]); gr.addColorStop(0.5, cores[1]); gr.addColorStop(1, cores[0]); x.fillStyle = gr;
      x.beginPath();
      if (tipo === 'monstera') { x.moveTo(N / 2, H * 0.98); x.bezierCurveTo(-N * 0.1, H * 0.75, -N * 0.05, H * 0.08, N / 2, H * 0.04); x.bezierCurveTo(N * 1.05, H * 0.08, N * 1.1, H * 0.75, N / 2, H * 0.98); x.fill(); x.globalCompositeOperation = 'destination-out'; x.lineWidth = 5; for (var k = 0; k < 7; k++) { var yy = H * (0.2 + k * 0.1); x.beginPath(); x.moveTo(0, yy + 10); x.lineTo(N * 0.36, yy); x.stroke(); x.beginPath(); x.moveTo(N, yy + 12); x.lineTo(N * 0.64, yy + 2); x.stroke(); } x.globalCompositeOperation = 'source-over'; }
      else if (tipo === 'sansevieria' || tipo === 'kentia' || tipo === 'strelitzia' || tipo === 'oliveira') { x.moveTo(N / 2, H); x.bezierCurveTo(N * 0.05, H * 0.6, N * 0.2, H * 0.1, N / 2, 0); x.bezierCurveTo(N * 0.8, H * 0.1, N * 0.95, H * 0.6, N / 2, H); x.fill(); if (tipo === 'sansevieria') { x.strokeStyle = 'rgba(220,230,160,.5)'; x.lineWidth = 5; x.beginPath(); x.moveTo(4, H); x.lineTo(N / 2, 4); x.lineTo(N - 4, H); x.stroke(); for (var q = 0; q < 12; q++) { x.fillStyle = 'rgba(20,40,20,.25)'; x.fillRect(10, H * q / 12, N - 20, 4); } } }
      else { x.moveTo(N / 2, H * 0.98); x.bezierCurveTo(N * 0.02, H * 0.7, N * 0.05, H * 0.2, N / 2, H * 0.02); x.bezierCurveTo(N * 0.95, H * 0.2, N * 0.98, H * 0.7, N / 2, H * 0.98); x.fill(); }
      x.strokeStyle = 'rgba(230,240,200,.35)'; x.lineWidth = 2.5; x.beginPath(); x.moveTo(N / 2, H); x.lineTo(N / 2, H * 0.06); x.stroke();
      for (var i = 0; i < 300; i++) { x.fillStyle = 'rgba(0,0,0,' + r() * 0.05 + ')'; x.fillRect(r() * N, r() * H, 2, 2); }
    });
  }
  var matFolha = {};
  function mFolha(tipo) { if (matFolha[tipo]) return matFolha[tipo]; var m = new T.MeshStandardMaterial({ map: folhaTex(tipo), alphaTest: 0.5, side: T.DoubleSide, roughness: 0.55, metalness: 0 }); m.envMapIntensity = 0.5; return (matFolha[tipo] = m); }
  // folhas como InstancedMesh: lista de [x,y,z, rx,ry,rz, escala]
  function folhas(g, tipo, w, h, L) {
    var geo = new T.PlaneGeometry(w, h); geo.translate(0, h / 2, 0);
    var im = new T.InstancedMesh(geo, mFolha(tipo), L.length), o = new T.Object3D();
    L.forEach(function (q, i) { o.position.set(q[0], q[1], q[2]); o.rotation.set(q[3], q[4], q[5], 'YXZ'); o.scale.setScalar(q[6] || 1); o.updateMatrix(); im.setMatrixAt(i, o.matrix); });
    im.instanceMatrix.needsUpdate = true; im.castShadow = true; im.receiveShadow = true; g.add(im); return im;
  }
  function vaso(g, R, h, cor, forma) {
    var pts = [], k; for (k = 0; k <= 12; k++) { var t = k / 12, rr = forma === 'bojudo' ? R * (0.72 + 0.32 * Math.sin(Math.PI * (0.15 + t * 0.7))) : R * (0.78 + 0.22 * t); pts.push(new T.Vector2(Math.max(0.01, rr), t * h)); }
    pts.push(new T.Vector2(R * 0.92, h)); pts.push(new T.Vector2(R * 0.9, h - 0.02));
    var la = sombra(new T.Mesh(new T.LatheGeometry(pts, 40), mat(cor, { r: 0.55 }))); g.add(la);
    cil(g, R * 0.88, 0.01, '#3b2b20', 0, h - 0.035, 0, { r: 1 }, 24);
    return h - 0.03;
  }
  MOV.planta = function (g, W, D, H, m, it) {
    var tipo = (it && it.var) || 'ficus', R = Math.min(W, D) * 0.42, r = rnd(Math.round((W + D) * 100) + tipo.length * 13), L = [], i, y0;
    var vcor = (it && it.vaso) || m.vaso || '#e9e4db';
    y0 = vaso(g, R, tipo === 'cato' ? 0.32 : 0.4, vcor, tipo === 'oliveira' || tipo === 'kentia' ? 'bojudo' : 'reto');
    if (tipo === 'ficus' || tipo === 'oliveira' || tipo === 'bonsai') {
      var tt = cil(g, 0.022, H * 0.62, '#6b5340', 0, y0, 0, { r: 0.9, tex: 'madeira' }, 10, 0.03); tt.rotation.z = 0.04;
      if (tipo === 'ficus') { for (i = 0; i < 46; i++) { var a = r() * 6.283, yy = y0 + H * (0.3 + r() * 0.62), rad = 0.05 + r() * 0.26 * (1 - (yy - y0) / H * 0.4); L.push([Math.cos(a) * rad, yy, Math.sin(a) * rad, -0.6 + r() * 0.5, a + Math.PI / 2 + (r() - 0.5), (r() - 0.5) * 0.6, 0.85 + r() * 0.4]); } folhas(g, 'ficus', 0.15, 0.22, L); }
      else { var cy = y0 + H * 0.72, sp = tipo === 'bonsai' ? 0.18 : 0.34; for (i = 0; i < 260; i++) { var a2 = r() * 6.283, e = r() * 3.14, rr = sp * Math.cbrt(r()); L.push([Math.cos(a2) * Math.sin(e) * rr, cy + Math.cos(e) * rr * 0.7, Math.sin(a2) * Math.sin(e) * rr, r() * 3, r() * 6.28, r() * 3, 0.8 + r() * 0.5]); } folhas(g, 'oliveira', 0.025, 0.08, L); }
    } else if (tipo === 'monstera') {
      for (i = 0; i < 14; i++) { var a3 = i * 2.4 + r() * 0.4, rad3 = 0.05 + r() * 0.12, yy3 = y0 + 0.1 + r() * H * 0.45; var st = cil(g, 0.006, yy3 - y0 + 0.05, '#4f7a3a', Math.cos(a3) * rad3 * 0.5, y0 - 0.02, Math.sin(a3) * rad3 * 0.5, { r: 0.7 }, 6); L.push([Math.cos(a3) * rad3, yy3, Math.sin(a3) * rad3, -1.0 + r() * 0.5, a3 + Math.PI / 2, (r() - 0.5) * 0.4, 0.8 + r() * 0.5]); }
      folhas(g, 'monstera', 0.32, 0.38, L);
    } else if (tipo === 'kentia' || tipo === 'strelitzia') {
      var nf = tipo === 'kentia' ? 10 : 9; for (i = 0; i < nf; i++) { var a4 = i * 2.4 + r(), ln = H * (0.55 + r() * 0.35); var cl = cil(g, 0.007, ln, tipo === 'kentia' ? '#5a7a3a' : '#4d6e48', 0, y0 - 0.02, 0, { r: 0.7 }, 6); cl.rotation.set(Math.sin(a4) * 0.25, 0, Math.cos(a4) * 0.25);
        var tx2 = Math.sin(0.25 * Math.cos(a4)) * -ln, tz2 = Math.sin(0.25 * Math.sin(a4)) * ln;
        if (tipo === 'kentia') { for (var k = 0; k < 14; k++) { var f = 0.35 + k * 0.045; L.push([-Math.cos(a4) * ln * f * 0.25 + (r() - 0.5) * 0.02, y0 + ln * f, Math.sin(a4) * ln * f * 0.25, 0.9 + r() * 0.3, a4 + (k % 2 ? 1.2 : -1.2), 0, 1]); } }
        else L.push([-Math.cos(a4) * ln * 0.22, y0 + ln * 0.72, Math.sin(a4) * ln * 0.22, -0.25 + r() * 0.2, a4 + Math.PI / 2, (r() - 0.5) * 0.3, 1]); }
      if (tipo === 'kentia') folhas(g, 'kentia', 0.035, 0.32, L); else folhas(g, 'strelitzia', 0.16, 0.45, L);
    } else if (tipo === 'sansevieria') {
      for (i = 0; i < 16; i++) { var a5 = r() * 6.283, rad5 = r() * R * 0.6; L.push([Math.cos(a5) * rad5, y0 - 0.02, Math.sin(a5) * rad5, (r() - 0.5) * 0.25, r() * 6.28, (r() - 0.5) * 0.25, 0.7 + r() * 0.6]); } folhas(g, 'sansevieria', 0.07, Math.min(0.75, H - 0.4), L);
    } else if (tipo === 'cato') {
      var cc = '#5f8a4f'; cil(g, 0.07, H - 0.35, cc, 0, y0, 0, { r: 0.7 }, 10); var b1 = cil(g, 0.045, 0.32, cc, 0.1, y0 + 0.45, 0, { r: 0.7 }, 10); var b2 = cil(g, 0.04, 0.26, cc, -0.09, y0 + 0.6, 0, { r: 0.7 }, 10); caixa(g, 0.1, 0.035, 0.035, cc, 0.06, y0 + 0.45, 0); caixa(g, 0.08, 0.035, 0.035, cc, -0.05, y0 + 0.6, 0);
    } else { for (i = 0; i < 60; i++) { var a6 = r() * 6.283, rad6 = r() * R * 1.2, yy6 = y0 + r() * 0.25; L.push([Math.cos(a6) * rad6, yy6, Math.sin(a6) * rad6, -0.8 + r(), a6, 0, 0.8 + r() * 0.4]); } folhas(g, 'pothos', 0.07, 0.09, L); }
  };
  MOV.planta_peq = function (g, W, D, H, m, it) {
    var tipo = (it && it.var) || 'pothos', r = rnd(tipo.length * 7 + Math.round(W * 100)), L = [], i;
    var y0 = vaso(g, 0.075, 0.13, (it && it.vaso) || '#e8e2d8', 'bojudo');
    if (tipo === 'cato') { cil(g, 0.045, 0.18, '#5f8a4f', 0, y0, 0, { r: 0.7 }, 10); return; }
    for (i = 0; i < 46; i++) { var a = r() * 6.283, rad = 0.02 + r() * 0.12, pend = r() < 0.35, yy = pend ? y0 - r() * 0.25 : y0 + r() * 0.14; if (pend) rad = 0.09 + r() * 0.04; L.push([Math.cos(a) * rad, yy, Math.sin(a) * rad, -0.9 + r() * 0.6, a, 0, 0.8 + r() * 0.4]); }
    folhas(g, 'pothos', 0.05, 0.065, L);
  };
  MOV.candeeiro_mesa = function (g, W, D, H, m, it) {
    var v = (it && it.var) || 'cupula', em = { em: '#ffe6b5', r: 1 };
    if (v === 'tarefa') { cil(g, 0.08, 0.02, '#1f1f1f', 0, 0, 0, { r: 0.4, m: 0.5 }, 24); var b = cil(g, 0.008, 0.36, '#1f1f1f', 0, 0.02, 0, { r: 0.4, m: 0.5 }, 8); b.rotation.z = 0.25; var bb2 = cil(g, 0.008, 0.28, '#1f1f1f', -0.09, 0.36, 0, { r: 0.4, m: 0.5 }, 8); bb2.rotation.z = -1.2; cil(g, 0.035, 0.1, '#1f1f1f', 0.17, 0.42, 0, { r: 0.4, m: 0.5 }, 18, 0.06); return; }
    var pts = [], k; for (k = 0; k <= 14; k++) { var t = k / 14; pts.push(new T.Vector2(0.03 + 0.07 * Math.sin(Math.PI * (0.1 + t * 0.8)), t * 0.28)); } pts.push(new T.Vector2(0.015, 0.28));
    var base = sombra(new T.Mesh(new T.LatheGeometry(pts, 32), mat(v === 'papel' ? '#d9cbb6' : v === 'metal' ? '#2b2b2b' : '#e8dfd0', { r: 0.35 }))); g.add(base);
    cil(g, 0.006, 0.08, '#b8955a', 0, 0.28, 0, { r: 0.3, m: 0.8 }, 8);
    if (v === 'globo') { var s = new T.Mesh(new T.SphereGeometry(0.11, 28, 18), mat('#f7f3ea', { em: '#ffe9c0', r: 0.3, op: 0.92 })); s.position.y = 0.42; g.add(s); return; }
    var sh = cil(g, 0.13, 0.2, v === 'vime' ? '#c9a57a' : '#f3ece0', 0, 0.32, 0, v === 'vime' ? { r: 0.9, tex: 'juta' } : em, 36, 0.16); sh.material = sh.material.clone(); sh.material.side = T.DoubleSide;
  };
  MOV.pendente = function (g, W, D, H, m, it) {
    var v = (it && it.var) || 'cupula', z = (it && it.z) || 1.9, fio = Math.max(0.05, 2.6 - z - 0.25);
    if (v === 'plafon') { cil(g, 0.22, 0.06, '#f7f4ee', 0, 2.6 - z - 0.06, 0, { em: '#fff3dc', r: 0.4 }, 40, 0.2); return; }
    cil(g, 0.004, fio, '#2b2b2b', 0, 0.25, 0, { r: 0.6 }, 6); cil(g, 0.05, 0.02, '#2b2b2b', 0, 2.6 - z - 0.02, 0, { r: 0.5, m: 0.4 }, 16);
    if (v === 'globo') { var s = new T.Mesh(new T.SphereGeometry(0.18, 32, 20), mat('#f8f4ec', { em: '#ffe9c0', r: 0.25, op: 0.9 })); s.position.y = 0.12; g.add(s); return; }
    if (v === 'vime' || v === 'papel') { var s2 = new T.Mesh(new T.SphereGeometry(0.2, 32, 20), mat(v === 'vime' ? '#c39a6b' : '#f5efe3', v === 'vime' ? { r: 0.95, tex: 'juta' } : { em: '#ffe9c0', r: 0.9 })); s2.scale.y = v === 'papel' ? 0.85 : 0.7; s2.position.y = 0.1; s2.castShadow = true; g.add(s2); return; }
    if (v === 'metal') { var c1 = cil(g, 0.03, 0.22, '#1f1f1f', 0, 0, 0, { r: 0.35, m: 0.7 }, 32, 0.2); c1.material = c1.material.clone(); c1.material.side = T.DoubleSide; cil(g, 0.19, 0.003, '#fff3d6', 0, 0.002, 0, { em: '#fff0cc', r: 1 }, 32); return; }
    var dome = new T.Mesh(new T.SphereGeometry(0.22, 36, 16, 0, Math.PI * 2, 0, Math.PI / 2), mat('#e9e3d8', { r: 0.4 })); dome.material = dome.material.clone(); dome.material.side = T.DoubleSide; dome.position.y = 0.02; dome.castShadow = true; g.add(dome); cil(g, 0.2, 0.003, '#fff3d6', 0, 0.02, 0, { em: '#fff0cc', r: 1 }, 32);
  };
  function arteTex(tema, cores, seed, w, h) {
    var key = 'arte|' + tema + '|' + cores.join(',') + '|' + seed + '|' + Math.round(w / h * 10);
    var N = 512, Hh = Math.round(N * h / w);
    return canvasTex(key, N, Hh, function (x, N, H) {
      var r = rnd(seed * 97 + 11), c0 = cores[0] || '#2f3a35', c1 = cores[1] || '#c9b79c', c2 = cores[2] || '#f2efe8', i;
      x.fillStyle = c2; x.fillRect(0, 0, N, H); for (i = 0; i < 900; i++) { x.fillStyle = 'rgba(0,0,0,' + r() * 0.03 + ')'; x.fillRect(r() * N, r() * H, 2, 2); }
      if (tema === 'linha') { x.strokeStyle = c0; x.lineWidth = 3; x.lineCap = 'round'; x.beginPath(); var px = N * 0.2, py = H * 0.8; x.moveTo(px, py); for (i = 0; i < 9; i++) { var nx = N * (0.15 + r() * 0.7), ny = H * (0.15 + r() * 0.7); x.bezierCurveTo(px + (r() - 0.5) * N * 0.5, py - r() * H * 0.3, nx + (r() - 0.5) * N * 0.4, ny + r() * H * 0.2, nx, ny); px = nx; py = ny; } x.stroke(); x.fillStyle = c1; x.globalAlpha = 0.5; x.beginPath(); x.arc(N * (0.3 + r() * 0.4), H * (0.3 + r() * 0.3), N * 0.12, 0, 6.3); x.fill(); x.globalAlpha = 1; }
      else if (tema === 'geometrico') { x.fillStyle = c1; x.beginPath(); x.arc(N * 0.5, H * 0.62, N * 0.3, Math.PI, 0); x.fill(); x.fillStyle = c0; x.fillRect(N * 0.2, H * 0.62, N * 0.6, H * 0.06); x.beginPath(); x.arc(N * (0.3 + r() * 0.4), H * 0.3, N * 0.07, 0, 6.3); x.fill(); x.strokeStyle = c0; x.lineWidth = 3; x.strokeRect(N * 0.12, H * 0.12, N * 0.76, H * 0.76); }
      else if (tema === 'botanico') { x.strokeStyle = c0; x.fillStyle = c0; for (i = 0; i < 3; i++) { var bx = N * (0.3 + i * 0.2 + (r() - 0.5) * 0.08), by = H * 0.88; x.lineWidth = 3; x.beginPath(); x.moveTo(bx, by); x.quadraticCurveTo(bx + (r() - 0.5) * 60, H * 0.5, bx + (r() - 0.5) * 80, H * 0.15); x.stroke(); for (var k = 0; k < 7; k++) { var ty = by - (k + 1) * H * 0.1, s = k % 2 ? 1 : -1; x.globalAlpha = 0.85; x.beginPath(); x.ellipse(bx + s * 22, ty, 26, 10, s * 0.6, 0, 6.3); x.fill(); } x.globalAlpha = 1; } }
      else if (tema === 'paisagem') { var gr = x.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, c2); gr.addColorStop(1, c1); x.fillStyle = gr; x.fillRect(0, 0, N, H); x.fillStyle = c0; x.globalAlpha = 0.25; x.beginPath(); x.arc(N * 0.68, H * 0.32, N * 0.09, 0, 6.3); x.fill(); for (i = 0; i < 4; i++) { x.globalAlpha = 0.25 + i * 0.17; x.fillStyle = i % 2 ? c1 : c0; x.beginPath(); x.moveTo(0, H * (0.5 + i * 0.12)); for (var q = 0; q <= 8; q++) x.lineTo(N * q / 8, H * (0.48 + i * 0.12) + Math.sin(q * 1.3 + i + r()) * H * 0.04); x.lineTo(N, H); x.lineTo(0, H); x.fill(); } x.globalAlpha = 1; }
      else if (tema === 'fotografia') { var g2 = x.createLinearGradient(0, 0, N, H); g2.addColorStop(0, '#d9d6d0'); g2.addColorStop(1, '#5b5955'); x.fillStyle = g2; x.fillRect(0, 0, N, H); for (i = 0; i < 6; i++) { x.fillStyle = 'rgba(30,30,30,' + (0.15 + r() * 0.4) + ')'; x.fillRect(N * r(), H * (0.2 + r() * 0.5), N * (0.08 + r() * 0.2), H); } }
      else { for (i = 0; i < 5; i++) { x.fillStyle = [c0, c1, c1, c0, c2][i]; x.globalAlpha = i === 4 ? 1 : 0.85; x.beginPath(); var cx = N * (0.2 + r() * 0.6), cy = H * (0.2 + r() * 0.6), rr = N * (0.1 + r() * 0.2); x.moveTo(cx + rr, cy); for (var a = 0; a <= 6.3; a += 0.35) x.lineTo(cx + Math.cos(a) * rr * (0.8 + r() * 0.35), cy + Math.sin(a) * rr * (0.8 + r() * 0.35)); x.fill(); } x.globalAlpha = 1; }
    });
  }
  MOV.quadro = function (g, W, D, H, m, it) {
    it = it || {}; var n = it.var === 'triptico' ? 3 : it.var === 'par' ? 2 : 1, gap = 0.06, h = it.alt || 0.7, ww = (W - gap * (n - 1)) / n, mol = (it.cores && it.cores[0] === '#1f1f1f') ? '#1f1f1f' : '#2b2622', k;
    var molC = /japandi|rustico/.test(it.arte || '') ? '#b89068' : '#24201c';
    for (k = 0; k < n; k++) {
      var cx = -W / 2 + ww / 2 + k * (ww + gap), z0 = -D / 2 + 0.012;
      caixa(g, ww, h, 0.03, molC, cx, 0, z0 + 0.003, { r: 0.6 });
      var pm = new T.Mesh(new T.PlaneGeometry(ww - 0.05, h - 0.05), new T.MeshStandardMaterial({ color: 0xf4f1ea, roughness: 0.9 })); pm.position.set(cx, h / 2, z0 + 0.0195); g.add(pm);
      var aw = ww - (n > 1 ? 0.12 : 0.16), ah = h - (n > 1 ? 0.12 : 0.16), am = new T.Mesh(new T.PlaneGeometry(aw, ah), new T.MeshStandardMaterial({ map: arteTex(it.arte || 'abstrato', it.cores || [], (it.seed || 1) + k, aw, ah), roughness: 0.85 })); am.position.set(cx, h / 2, z0 + 0.02); am.receiveShadow = true; g.add(am);
    }
  };
  MOV.cortina = function (g, W, D, H, m, it) {
    it = it || {}; var cor = it.cor || m.cor || '#efe9de', hh = 2.58, jl = it.jl || Math.max(0.6, W - 0.5), pw = Math.min(0.55, Math.max(0.28, jl * 0.28) + 0.25), z0 = -D / 2 + 0.07;
    var fm = mat(cor, { r: 1, tex: 'linho' }); fm = fm.clone(); fm.side = T.DoubleSide;
    [-1, 1].forEach(function (s) {
      var geo = new T.PlaneGeometry(pw, hh, 30, 1), p = geo.attributes.position; for (var i = 0; i < p.count; i++) { var x = p.getX(i); p.setZ(i, Math.sin((x + pw / 2) / 0.07 * Math.PI) * 0.035); } geo.computeVertexNormals();
      var c = sombra(new T.Mesh(geo, fm)); c.position.set(s * (W / 2 - pw / 2), hh / 2, z0); g.add(c);
    });
    var vm = new T.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.28, roughness: 1, side: T.DoubleSide }), vw = W - 2 * pw + 0.1;
    if (vw > 0.2) { var vg = new T.PlaneGeometry(vw, hh, 40, 1), vp = vg.attributes.position; for (var j = 0; j < vp.count; j++) vp.setZ(j, Math.sin(vp.getX(j) / 0.05 * Math.PI) * 0.012); vg.computeVertexNormals(); var vo = new T.Mesh(vg, vm); vo.position.set(0, hh / 2, z0 - 0.03); g.add(vo); }
    var rail = cil(g, 0.012, W + 0.05, '#2b2b2b', 0, 0, 0, { r: 0.4, m: 0.6 }, 10); rail.rotation.z = Math.PI / 2; rail.position.set(0, 2.59, z0);
  };
  MOV.almofadas = function (g, W, D, H, m, it) {
    it = it || {}; var se = it.__seat || { y: 0.45, z0: -D / 2 + 0.25 }, n = it.n || 3, cs = it.cores || ['#d9c7ae', '#8c7a63', '#efe8dc'], cama = /cama/.test(it.sobre || ''), sz = cama ? 0.48 : (it.sobre === 'cadeirao' ? 0.4 : 0.45), k;
    CTX = { tec: 'linho', mad: '' };
    var largura = Math.min(W - 0.3, n * (sz + 0.04));
    for (k = 0; k < n; k++) {
      var f = n === 1 ? 0 : (k / (n - 1) - 0.5), x = f * (largura - sz), lado = n > 2 && (k === 0 || k === n - 1);
      if (!cama && n > 2 && k > 0 && k < n - 1) x *= 0.3;
      var c = cs[k % cs.length], tamanho = cama && k === Math.floor(n / 2) ? sz * 0.8 : sz;
      var a = almofada(g, tamanho, tamanho, 0.14, c, x, se.y - 0.02, se.z0 + (cama ? 0.42 : 0.1), 0.06); a.rotation.x = cama ? -0.35 : -0.28; a.rotation.z = (k - (n - 1) / 2) * 0.06;
    }
  };
  MOV.manta = function (g, W, D, H, m, it) {
    it = it || {}; var se = it.__seat || { y: 0.45, z0: -D / 2 + 0.25 }, c = it.cor || '#cdbba0'; CTX = { tec: 'chenille', mad: '' };
    if (it.pe) { var y = se.yFoot || se.y; almofada(g, W + 0.06, 0.03, 0.55, c, 0, y - 0.005, D / 2 - 0.42, 0.012); [-1, 1].forEach(function (s) { caixa(g, 0.02, 0.28, 0.55, c, s * (W / 2 + 0.03), y - 0.27, D / 2 - 0.42, { r: 1, tex: 'tecido' }); }); return; }
    var x0 = W / 2 - 0.42; var t1 = almofada(g, 0.5, 0.035, 0.62, c, x0, se.y - 0.01, se.z0 + 0.38, 0.015); t1.rotation.y = 0.12;
    caixa(g, 0.5, 0.3, 0.02, c, x0 + 0.02, se.y - 0.31, D / 2 + 0.005, { r: 1, tex: 'tecido' });
  };
  MOV.objetos = function (g, W, D, H, m, it) {
    var v = (it && it.var) || 'aparador', r = rnd(Math.round(W * 1000) + v.length);
    function livros(x, z, n, rot) { var y = 0; for (var i = 0; i < n; i++) { var h = 0.025 + r() * 0.015, b = caixa(g, 0.22 + r() * 0.06, h, 0.16 + r() * 0.04, ['#d8cfc0', '#8c7a63', '#e9e3d8', '#4f5a52'][i % 4], x, y, z, { r: 0.8 }); b.rotation.y = rot + (r() - 0.5) * 0.15; y += h; } return y; }
    function jarra(x, z, h, R, cor, ramos) { var pts = []; for (var k = 0; k <= 14; k++) { var t = k / 14; pts.push(new T.Vector2(R * (0.45 + 0.55 * Math.sin(Math.PI * (0.1 + t * 0.75))) * (t > 0.85 ? 0.6 : 1), t * h)); } var la = sombra(new T.Mesh(new T.LatheGeometry(pts, 32), mat(cor, { r: 0.4 }))); la.position.set(x, 0, z); g.add(la);
      if (ramos) for (var q = 0; q < 4; q++) { var st = cil(g, 0.003, h * 1.4, '#6b5a44', x, h * 0.6, z, { r: 0.9 }, 5); st.rotation.set((r() - 0.5) * 0.5, 0, (r() - 0.5) * 0.5); } }
    if (v === 'centro') { var top = livros(-0.08, 0, 2, 0.3); var b = new T.Mesh(new T.SphereGeometry(0.07, 24, 12, 0, 6.3, Math.PI / 2, Math.PI / 2), mat('#c9b79c', { r: 0.4 })); b.position.set(0.15, 0.07, 0.02); b.castShadow = true; g.add(b); jarra(-0.08, 0, 0.12, 0.04, '#2f3a35', false); g.children[g.children.length - 1].position.y = top; return; }
    if (v === 'jarra') { jarra(0, 0, 0.3, 0.07, '#e9e3d8', true); return; }
    livros(0.1, 0, 3, -0.1); jarra(-0.12, 0, 0.32, 0.075, '#d9cfbf', true); var esf = new T.Mesh(new T.SphereGeometry(0.045, 20, 14), mat('#2b2b2b', { r: 0.5 })); esf.position.set(0.12, 0.11, 0); esf.castShadow = true; g.add(esf);
  };
  // ---------- revestimento da parede de destaque ----------
  function texParede(padrao, cor) {
    return canvasTex('par|' + padrao + '|' + cor, 512, 512, function (x, N) {
      var r = rnd(padrao.length * 113 + 5), i, j;
      if (padrao === 'riscas') { x.fillStyle = cor; x.fillRect(0, 0, N, N); for (i = 0; i < N; i += 64) { x.fillStyle = 'rgba(255,255,255,.22)'; x.fillRect(i, 0, 10, N); x.fillStyle = 'rgba(0,0,0,.04)'; x.fillRect(i + 30, 0, 3, N); } }
      else if (padrao === 'folhagem') { x.fillStyle = '#efe7d8'; x.fillRect(0, 0, N, N); for (i = 0; i < 26; i++) { var px = r() * N, py = r() * N, a = r() * 6.3; x.save(); x.translate(px, py); x.rotate(a); x.fillStyle = cor; x.globalAlpha = 0.55 + r() * 0.35; x.beginPath(); x.ellipse(0, 0, 70 + r() * 40, 20 + r() * 10, 0, 0, 6.3); x.fill(); x.restore(); } x.globalAlpha = 1; }
      else if (padrao === 'tijolo') { x.fillStyle = '#d6cdc2'; x.fillRect(0, 0, N, N); var bw = N / 2, bh = N / 8; for (j = 0; j < 8; j++) for (i = -1; i < 3; i++) { x.fillStyle = 'hsl(' + (14 + r() * 8) + ',' + (38 + r() * 14) + '%,' + (38 + r() * 12) + '%)'; x.fillRect(i * bw + (j % 2) * bw / 2 + 4, j * bh + 4, bw - 8, bh - 8); } }
      else if (padrao === 'boiserie') { x.fillStyle = cor; x.fillRect(0, 0, N, N); x.strokeStyle = 'rgba(0,0,0,.14)'; x.lineWidth = 6; x.strokeRect(40, 40, N - 80, N * 0.28); x.strokeRect(40, N * 0.42, N - 80, N * 0.52); x.strokeStyle = 'rgba(255,255,255,.4)'; x.lineWidth = 3; x.strokeRect(46, 46, N - 92, N * 0.28 - 12); x.strokeRect(46, N * 0.42 + 6, N - 92, N * 0.52 - 12); }
      else { x.fillStyle = cor; x.fillRect(0, 0, N, N); for (i = 0; i < 60; i++) { var g2 = x.createRadialGradient(r() * N, r() * N, 0, r() * N, r() * N, 60 + r() * 90); g2.addColorStop(0, 'rgba(255,255,255,' + r() * 0.12 + ')'); g2.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g2; x.fillRect(0, 0, N, N); } }
      x.globalAlpha = 1;
    });
  }
  var REP_PAR = { riscas: 0.5, folhagem: 0.9, tijolo: 0.5, boiserie: [0.8, 2.6], cal: 1.2, liso: 1.2 };
  function revestir(gw, lado, partes, dest) {
    var sinal = (lado === 'cima' || lado === 'dir') ? 1 : -1, p = dest.padrao;
    partes.forEach(function (pt) {
      var a = pt[0], b = pt[1], y0 = pt[2], y1 = pt[3], w = b - a, h = y1 - y0; if (w < 0.02 || h < 0.02) return;
      if (p === 'ripado') { var wm = mat(dest.cor, { r: 0.6, tex: 'madeira' }); caixa(gw, w, h, 0.006, tom(dest.cor, 0.55), (a + b) / 2, y0, sinal * 0.063, { r: 0.9 }); for (var x = a + 0.03; x < b - 0.02; x += 0.065) { var s = caixa(gw, 0.04, h, 0.022, wm, x, y0, sinal * 0.075); } return; }
      var base = texParede(p, dest.cor).clone(); base.needsUpdate = true; var rp = REP_PAR[p] || 1, rx = Array.isArray(rp) ? rp[0] : rp, ry = Array.isArray(rp) ? rp[1] : rp; base.repeat.set(w / rx, h / ry); base.offset.set(a / rx, y0 / ry);
      var pm = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: base, roughness: 0.9 })); pm.receiveShadow = true;
      pm.position.set((a + b) / 2, (y0 + y1) / 2, sinal * 0.0615); if (sinal < 0) pm.rotation.y = Math.PI; gw.add(pm);
    });
  }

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
    CTX = { tec: (m && m.tec) || tecidoDe(m), mad: (m && m.mat) || madeiraDe(m) };
    if (!f) caixa(g, W, H, D, '#cccccc'); else f(g, W, D, H, m || {}, it);
    return g;
  }
  function altura(m, id) { return ((m && +m.h) || ALT[(m && m.cat) || id] || 80) / 100; }

  // ---------- ambiente de cada divisão ----------
  var AMB = {
    sala: { chao: 'madeira', parede: '#f4f1ec' }, sala_cozinha: { chao: 'madeira', parede: '#f4f1ec' }, estudio: { chao: 'madeira', parede: '#f4f1ec' }, quarto_casal: { chao: 'madeira', parede: '#ece4d8' }, quarto: { chao: 'madeira', parede: '#eee8df' },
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
  function parede(L, C, lado, vaos, H, mp, mv, ext, dest) {
    var rev = [];
    var g = new T.Group(), comp = (lado === 'cima' || lado === 'baixo') ? L : C, esp = 0.12;
    var cortes = [0, comp]; vaos.forEach(function (v) { cortes.push(Math.max(0, v.inicio), Math.min(comp, v.inicio + v.largura)); });
    cortes.sort(function (a, b) { return a - b; });
    for (var i = 0; i < cortes.length - 1; i++) {
      var a = cortes[i], b = cortes[i + 1]; if (b - a < 0.005) continue; var mid = (a + b) / 2;
      var v = vaos.filter(function (q) { return q.inicio <= mid && q.inicio + q.largura >= mid; })[0];
      var partes = ext ? (v && v.porta ? [] : [[0, 1.0]]) : !v ? [[0, H]] : v.porta ? [[2.05, H]] : [[0, 0.9], [2.2, H]];
      partes.forEach(function (pt) { if (dest) rev.push([a, b, pt[0], pt[1]]); var m = new T.Mesh(new T.BoxGeometry(b - a, pt[1] - pt[0], esp), mp); m.position.set(mid, (pt[0] + pt[1]) / 2, 0); m.receiveShadow = true; m.castShadow = true; g.add(m); });
      if (ext && !(v && v.porta)) { var gl = new T.Mesh(new T.BoxGeometry(b - a, 0.05, 0.06), mat('#3a3a3a', { r: 0.4, m: 0.6 })); gl.position.set(mid, 1.08, 0); g.add(gl); }
      if (!ext && v && !v.porta) { var vd = new T.Mesh(new T.BoxGeometry(b - a, 1.3, 0.02), mv); vd.position.set(mid, 1.55, 0); g.add(vd); }
    }
    if (dest && rev.length) revestir(g, lado, rev, dest);
    // a parede é construída de 0 a comp no eixo x local
    if (lado === 'cima') { g.position.set(0, 0, -esp / 2); g.userData.n = new T.Vector3(0, 0, -1); }
    if (lado === 'baixo') { g.position.set(0, 0, C + esp / 2); g.userData.n = new T.Vector3(0, 0, 1); }
    if (lado === 'esq') { g.rotation.y = -Math.PI / 2; g.position.set(-esp / 2, 0, 0); g.userData.n = new T.Vector3(-1, 0, 0); }
    if (lado === 'dir') { g.rotation.y = -Math.PI / 2; g.position.set(L + esp / 2, 0, 0); g.userData.n = new T.Vector3(1, 0, 0); }
    return g;
  }

  // ---------- vista 3D da divisão ----------
  var ov = null, ren = null, ctl = null, raf = null, cam = null, paredes = [], CENA = null, ULT = null, NP = [];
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
  function fotoAtual() {
    if (!ren || !CENA || !cam || !ULT) return null;
    var L = ULT.L, C = ULT.C, MC = (G.MOB && G.MOB.CAT) || {}, big = null;
    ULT.itens.forEach(function (it) { if (MC[it.id] && (MC[it.id].deco || MC[it.id].chao)) return; var a = it.w * it.h; if (!big || a > big.a) big = { a: a, x: it.x + it.w / 2, y: it.y + it.h / 2 }; });
    var fx = big ? big.x : L / 2, fz = big ? big.y : C / 2, d = ULT.d || {};
    var obs = (d.fora || []).concat(d.fixos || []).concat(ULT.itens.filter(function (it) { var k = MC[it.id]; return !(k && (k.chao || k.parede || k.teto || k.servico || k.sobre)); }));
    function livre(x, z) { if (x < 0.35 || z < 0.35 || x > L - 0.35 || z > C - 0.35) return false; return !obs.some(function (r) { return x > r.x - 0.3 && x < r.x + r.w + 0.3 && z > r.y - 0.3 && z < r.y + r.h + 0.3; }); }
    var grandes = ULT.itens.filter(function (it) { var k = MC[it.id]; return !(k && (k.deco || k.chao)); }).sort(function (a, b) { return b.w * b.h - a.w * a.h; }).slice(0, 4).map(function (it) { return [it.x + it.w / 2, 0.55, it.y + it.h / 2]; });
    if (!grandes.length) grandes = [[L / 2, 0.5, C / 2]];
    var rcF = new T.Raycaster(), ideal = Math.max(2.2, Math.min(4.8, Math.max(L, C) * 0.6)), cs = [], step = Math.max(0.35, Math.sqrt(L * C) / 14);
    CENA.updateMatrixWorld(true);
    for (var x = 0.4; x <= L - 0.35; x += step) for (var z = 0.4; z <= C - 0.35; z += step) {
      if (!livre(x, z)) continue; var o = new T.Vector3(x, 1.45, z), occ = 0;
      grandes.forEach(function (a) { var t = new T.Vector3(a[0], a[1], a[2]), dv = t.clone().sub(o), dist = dv.length(); rcF.set(o, dv.normalize()); rcF.far = dist - 0.45; var h = rcF.intersectObject(CENA, true).filter(function (q) { return !q.object.userData.chao && !(q.object.material && q.object.material.transparent); }); if (h.length) occ++; });
      var dd = Math.hypot(x - fx, z - fz), mw = Math.min(x, z, L - x, C - z);
      cs.push([x, z, occ * 10 + Math.abs(dd - ideal) + (mw > 1.0 ? 0.6 : 0)]);
    }
    cs.sort(function (a, b) { return a[2] - b[2]; }); if (!cs.length) cs = [[L / 2, C / 2, 0]];
    var c = cs[0], sp = cam.position.clone(), sf = cam.fov, sa = cam.aspect, el = ren.domElement, w0 = el.width, h0 = el.height, pr = ren.getPixelRatio();
    var tx = fx * 0.65 + L / 2 * 0.35, tz = fz * 0.65 + C / 2 * 0.35;
    cam.fov = 64; cam.aspect = 4 / 3; cam.position.set(c[0], 1.45, c[1]); cam.lookAt(tx, 0.85, tz); cam.updateProjectionMatrix();
    var v = new T.Vector3(c[0] - tx, 0, c[1] - tz).normalize(); paredes.forEach(function (w) { w.visible = w.userData.n.dot(v) < 0.25; }); NP.forEach(function (q) { q[0].visible = paredes[q[1]].visible; });
    ren.setPixelRatio(1); ren.setSize(1280, 960, false); ren.render(CENA, cam); var url = el.toDataURL('image/jpeg', 0.9);
    ren.setPixelRatio(pr); cam.fov = sf; cam.position.copy(sp); cam.updateProjectionMatrix(); ajusta();
    return url;
  }
  function abrir(d, itens, modeloDe) {
    fechar();
    ov = document.createElement('div'); ov.className = 'v3o';
    ov.innerHTML = '<div class="v3h"><b>' + String(d.nome || 'Divisão').replace(/</g, '&lt;') + ' · 3D</b><span style="flex:1"></span>' + (G.moradaFoto ? '<button class="v3f" type="button">Fotografia realista</button>' : '') + '<button class="v3x" aria-label="Fechar">✕</button></div><div class="v3c"><div class="v3l">A preparar o 3D…</div></div><div class="v3t">Arraste para rodar · dois dedos para aproximar</div>';
    document.body.appendChild(ov); document.body.style.overflow = 'hidden';
    ov.querySelector('.v3x').onclick = fechar; var bf = ov.querySelector('.v3f'); if (bf) bf.onclick = function () { var u = fotoAtual(); if (u && G.moradaFoto) G.moradaFoto(u, d); };
    return libs().then(function () {
      if (!ov) return; T = G.THREE;
      var L = +d.largura, C = +d.comprimento, H = 2.6, box = ov.querySelector('.v3c'), amb = AMB[d.tipo] || AMB.outro;
      box.innerHTML = '';
      ren = new T.WebGLRenderer({ antialias: true }); ren.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
      ren.shadowMap.enabled = true; ren.shadowMap.type = T.PCFSoftShadowMap; if (T.sRGBEncoding) ren.outputEncoding = T.sRGBEncoding; ren.toneMapping = T.ACESFilmicToneMapping; ren.toneMappingExposure = 1.05;
      box.appendChild(ren.domElement);
      var cena = CENA = new T.Scene(); ULT = { L: L, C: C, itens: itens, d: d }; cena.background = new T.Color(amb.exterior ? '#cfe2f2' : '#ece9e3'); cena.environment = ambiente(ren);
      luzes(cena, L, C, amb.exterior);
      var ch = new T.Mesh(new T.PlaneGeometry(L, C), textura(amb.chao, L, C)); ch.userData.chao = true; ch.rotation.x = -Math.PI / 2; ch.position.set(L / 2, 0, C / 2); ch.receiveShadow = true; cena.add(ch);
      var base = new T.Mesh(new T.BoxGeometry(L + 0.24, 0.06, C + 0.24), mat('#cfc8bc')); base.position.set(L / 2, -0.031, C / 2); cena.add(base);
      var AC = d.acab || null, mp = mat((AC && !amb.exterior && AC.parede) || amb.parede, { r: 0.95 }), mv = new T.MeshStandardMaterial({ color: lin('#bcd8f0'), transparent: true, opacity: 0.3, roughness: 0.05 });
      paredes = ['cima', 'baixo', 'esq', 'dir'].map(function (lado) {
        var vs = (d.portas || []).filter(function (v) { return v.parede === lado; }).map(function (v) { return { inicio: v.inicio, largura: v.largura, porta: true }; })
          .concat((d.janelas || []).filter(function (v) { return v.parede === lado; }).map(function (v) { return { inicio: v.inicio, largura: v.largura }; }));
        var dst = AC && AC.destaque && AC.destaque.parede === lado && !amb.exterior ? AC.destaque : null, mpx = dst && dst.tipo === 'tinta' && dst.padrao !== 'cal' ? mat(dst.cor, { r: 0.95 }) : mp;
        var w = parede(L, C, lado, vs, H, mpx, mv, amb.exterior, dst && (dst.tipo !== 'tinta' || dst.padrao === 'cal') ? dst : null); cena.add(w); return w;
      });
      // forma real da divisão (zonas fora) e coisas fixas: bancadas, lareira, escada, pilares…
      var FXH = { bancada: 0.9, ilha: 0.9, roupeiro: 2.4, armario: 2.2, estante: 2.2, lareira: 1.1, escada: 0.9, pilar: H, courette: H, sanitario: 0.42, duche: 0.04, banheira: 0.56, lavatorio: 0.85, electrodomestico: 1.85, outro: 0.9 };
      var FXC = { bancada: '#e9e6e0', ilha: '#e9e6e0', roupeiro: '#efe9de', armario: '#efe9de', lareira: '#d7d2ca', escada: '#d9cbb6', sanitario: '#fbfbfb', duche: '#f3f3f3', banheira: '#fbfbfb', lavatorio: '#fbfbfb', electrodomestico: '#d9d9d9', outro: '#e2ded6' };
      (d.fora || []).forEach(function (r) { var b = new T.Mesh(new T.BoxGeometry(r.w, H, r.h), mp); b.position.set(r.x + r.w / 2, H / 2, r.y + r.h / 2); b.castShadow = b.receiveShadow = true; cena.add(b); });
      (d.fixos || []).forEach(function (r) { var h = FXH[r.tipo] || 0.9, b = new T.Mesh(new T.BoxGeometry(r.w, h, r.h), h >= H - 0.01 ? mp : mat(FXC[r.tipo] || '#e2ded6', { r: 0.6 })); b.position.set(r.x + r.w / 2, h / 2, r.y + r.h / 2); b.castShadow = b.receiveShadow = true; cena.add(b);
        if (r.tipo === 'bancada' || r.tipo === 'ilha') { var tp = new T.Mesh(new T.BoxGeometry(r.w + 0.02, 0.03, r.h + 0.02), mat('#f4f2ee', { r: 0.3 })); tp.position.set(r.x + r.w / 2, h + 0.015, r.y + r.h / 2); cena.add(tp); } });
      var MC = (G.MOB && G.MOB.CAT) || {}, solidos = [], rc = new T.Raycaster(), dn = new T.Vector3(0, -1, 0);
      function poeIt(it, y) { var m = modeloDe ? modeloDe(it) : null, r = ((it.rot || 0) % 360 + 360) % 360, lw = (r === 90 || r === 270) ? it.h : it.w, ld = (r === 90 || r === 270) ? it.w : it.h;
        var g = construir(it.id, m, lw, ld, altura(m, it.id), it); g.rotation.y = Math.PI - r * Math.PI / 180; g.position.set(it.x + it.w / 2, y || 0, it.y + it.h / 2); cena.add(g); return g; }
      function alturaEm(x, z) { rc.set(new T.Vector3(x, 3.2, z), dn); var h = rc.intersectObjects(solidos, true); return h.length ? h[0].point.y : 0; }
      function perfil(it) { var r = ((it.rot || 0) % 360 + 360) % 360, th = Math.PI - r * Math.PI / 180, cx = it.x + it.w / 2, cz = it.y + it.h / 2, D = (r === 90 || r === 270) ? it.w : it.h, hs = [], n = 16, k;
        for (k = 0; k < n; k++) { var lz = -D / 2 + 0.03 + (D - 0.06) * k / (n - 1); hs.push([lz, alturaEm(cx + lz * Math.sin(th), cz + lz * Math.cos(th))]); }
        var fr = hs.slice(Math.floor(n / 2)).map(function (q) { return q[1]; }).filter(function (v) { return v > 0.05; }), sy = fr.length ? Math.min.apply(null, fr) : 0.45, z0 = -D / 2 + 0.25;
        for (k = 0; k < n; k++) if (hs[k][1] > 0.05 && hs[k][1] < sy + 0.07) { z0 = hs[k][0]; break; }
        return { y: sy, z0: z0, yFoot: hs[n - 2][1] || sy }; }
      var base = itens.filter(function (it) { return !(MC[it.id] && MC[it.id].deco); }), dec = itens.filter(function (it) { return MC[it.id] && MC[it.id].deco && !MC[it.id].servico; });
      base.forEach(function (it) { solidos.push(poeIt(it, 0)); });
      cena.updateMatrixWorld(true);
      var naParede = NP = [];
      dec.forEach(function (it) { var c = MC[it.id], y = 0; if (it.id === 'pendente' && it.var === 'plafon') return;
        if (it.id === 'almofadas' || it.id === 'manta') it.__seat = perfil(it);
        else if (c.sobre) y = alturaEm(it.x + it.w / 2, it.y + it.h / 2);
        else if (it.z != null && it.id !== 'cortina') y = it.z;
        var gi = poeIt(it, y); if (c.parede && it.parede) naParede.push([gi, ['cima', 'baixo', 'esq', 'dir'].indexOf(it.parede)]); });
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
        paredes.forEach(function (w) { w.visible = w.userData.n.dot(v) < 0.25; }); naParede.forEach(function (q) { q[0].visible = paredes[q[1]].visible; });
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
    var obj = construir(m.cat, m, s.w, s.d, s.h, it); cena.add(obj);
    var bb = new T.Box3().setFromObject(obj), bs = new T.Vector3(), bc = new T.Vector3(); bb.getSize(bs); bb.getCenter(bc); s.bb = { w: bs.x, h: bs.y, d: bs.z, x: bc.x, y: bc.y, z: bc.z };
    if (m.cat === 'varanda') { s.cad = 1; [-1, 1].forEach(function (k) { var ch = construir('cadeira_ext', { cor: m.cor }, 0.45, 0.5, 0.8); ch.position.set(k * (s.w / 2 + 0.3), 0, 0); ch.rotation.y = k > 0 ? -Math.PI / 2 : Math.PI / 2; cena.add(ch); }); }
    return { cena: cena, s: s };
  }
  function enquadra(cam, s, asp, k) {
    var b = s.bb || { w: s.w, h: s.h, d: s.d, x: 0, y: s.h / 2, z: 0 };
    var r = Math.sqrt(b.w * b.w + b.d * b.d + b.h * b.h) / 2 + (s.cad ? 0.45 : 0), fov = 30 * Math.PI / 180, hf = 2 * Math.atan(Math.tan(fov / 2) * asp), dist = r / Math.sin(Math.min(fov, hf) / 2) * (k || 1.12), ang = 0.6;
    var ty = b.y - b.h * 0.03; if (b.h > 1.4 * Math.max(b.w, b.d)) dist *= 1.12; cam.position.set(b.x + Math.sin(ang) * dist * 0.86, ty + dist * 0.46, b.z + Math.cos(ang) * dist * 0.86); cam.lookAt(b.x, ty, b.z); s.alvo = [b.x, ty, b.z];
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
      c2 = new T.OrbitControls(cm, r2.domElement); c2.target.set(sc.s.alvo[0], sc.s.alvo[1], sc.s.alvo[2]); c2.enableDamping = true; c2.autoRotate = true; c2.autoRotateSpeed = 1.6; c2.enablePan = false; c2.maxPolarAngle = 1.45; c2.update();
      r2.domElement.addEventListener('pointerdown', function () { c2.autoRotate = false; });
      (function loop() { if (!vivo) return; k = requestAnimationFrame(loop); c2.update(); r2.render(sc.cena, cm); })();
    }).catch(function () { el.innerHTML = '<div class="v3l">Sem ligação para o 3D.</div>'; });
    return function () { vivo = false; if (k) cancelAnimationFrame(k); if (c2) c2.dispose(); if (r2) { r2.dispose(); if (r2.forceContextLoss) r2.forceContextLoss(); } };
  }
  G.MOB3D = { abrir: abrir, foto: fotoAtual, fechar: fechar, ficha: ficha, miniatura: miniatura, libs: libs };
})(window);
