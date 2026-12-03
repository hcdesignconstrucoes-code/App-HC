// Vista 3D de uma divisão (three.js r128). window.MOB3D.abrir(divisao, itens, corDe)
(function (G) {
  var URLS = ['https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js', 'https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/controls/OrbitControls.js'];
  function carrega(i) {
    return new Promise(function (ok, ko) {
      if (i === 0 && G.THREE) return ok(); if (i === 1 && G.THREE && G.THREE.OrbitControls) return ok();
      var s = document.createElement('script'); s.src = URLS[i]; s.onload = ok; s.onerror = ko; document.head.appendChild(s);
    });
  }
  function libs() { return carrega(0).then(function () { return carrega(1); }); }

  var T, cena, cam, ren, ctl, raf, paredes = [], ov = null;
  function lin(c) { var k = (c && c.isColor) ? c.clone() : new T.Color(c); return k.convertSRGBToLinear(); }
  function mat(cor, o) { o = o || {}; return new T.MeshStandardMaterial({ color: lin(cor), roughness: o.r == null ? 0.8 : o.r, metalness: o.m || 0, transparent: !!o.op, opacity: o.op || 1 }); }
  function caixa(g, w, h, d, cor, x, y, z, o) {
    var m = new T.Mesh(new T.BoxGeometry(w, h, d), typeof cor === 'object' ? cor : mat(cor, o));
    m.position.set(x || 0, (y || 0) + h / 2, z || 0); m.castShadow = true; m.receiveShadow = true; g.add(m); return m;
  }
  function cil(g, r, h, cor, x, y, z, seg) {
    var m = new T.Mesh(new T.CylinderGeometry(r, r, h, seg || 40), mat(cor));
    m.position.set(x || 0, (y || 0) + h / 2, z || 0); m.castShadow = true; m.receiveShadow = true; g.add(m); return m;
  }
  function pernas(g, w, d, h, cor, r, ins) {
    ins = ins == null ? 0.05 : ins; r = r || 0.02;
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (s) { cil(g, r, h, cor, s[0] * (w / 2 - ins), 0, s[1] * (d / 2 - ins), 10); });
  }
  function escurece(hex, f) { var c = new T.Color(hex); c.multiplyScalar(f); return c; } // (cor em sRGB; mat() converte)

  // cada móvel é desenhado com a frente virada para +z, centrado na origem
  var MOV = {
    sofa: function (g, w, d, c) {
      var p = 0.08, braco = Math.min(0.2, w * 0.09);
      caixa(g, w, 0.1, d, escurece(c, 0.7), 0, p);
      caixa(g, w - 2 * braco, 0.2, d - 0.22, c, 0, p + 0.1, 0.1);
      caixa(g, w, 0.48, 0.22, c, 0, p + 0.1, -d / 2 + 0.11);
      caixa(g, braco, 0.32, d, c, -w / 2 + braco / 2, p + 0.1); caixa(g, braco, 0.32, d, c, w / 2 - braco / 2, p + 0.1);
      var n = w > 1.8 ? 3 : 2, cw = (w - 2 * braco) / n;
      for (var i = 0; i < n; i++) caixa(g, cw - 0.02, 0.08, d - 0.26, escurece(c, 1.04), -w / 2 + braco + cw * (i + 0.5), p + 0.3, 0.12);
      pernas(g, w, d, p, '#3b2f25', 0.02, 0.08);
    },
    cadeirao: function (g, w, d, c) {
      var p = 0.16; caixa(g, w - 0.16, 0.14, d - 0.18, c, 0, p, 0.06);
      caixa(g, w, 0.5, 0.16, c, 0, p, -d / 2 + 0.08);
      caixa(g, 0.1, 0.32, d, c, -w / 2 + 0.05, p); caixa(g, 0.1, 0.32, d, c, w / 2 - 0.05, p);
      pernas(g, w, d, p, '#6b4a32', 0.018, 0.06);
    },
    mesa: function (g, w, d, c, it) {
      if (it.redonda) { cil(g, w / 2, 0.05, c, 0, 0.35); cil(g, w * 0.28, 0.35, escurece(c, 0.85), 0, 0); }
      else { caixa(g, w, 0.05, d, c, 0, 0.35); pernas(g, w, d, 0.35, escurece(c, 0.7), 0.02); }
    },
    movel_tv: function (g, w, d, c) {
      caixa(g, w, 0.42, d, c, 0, 0.1); pernas(g, w, d, 0.1, '#3b2f25', 0.015);
      caixa(g, w * 0.98, 0.005, 0.005, escurece(c, 0.6), 0, 0.3, d / 2 + 0.002);
      var tw = Math.min(1.45, w * 0.85); caixa(g, tw, tw * 0.58, 0.04, '#141414', 0, 0.62, -d / 2 + 0.1, { r: 0.3 });
      caixa(g, 0.3, 0.1, 0.18, '#141414', 0, 0.52, -d / 2 + 0.12);
    },
    tapete: function (g, w, d, c) { caixa(g, w, 0.012, d, c, 0, 0, 0, { r: 1 }); },
    mesa_jantar: function (g, w, d, c, it) {
      if (it.redonda) { cil(g, w / 2, 0.04, c, 0, 0.72); cil(g, 0.06, 0.72, escurece(c, 0.75), 0, 0, 0, 16); cil(g, w * 0.25, 0.03, escurece(c, 0.75), 0, 0); }
      else { caixa(g, w, 0.04, d, c, 0, 0.72); pernas(g, w, d, 0.72, escurece(c, 0.75), 0.025, 0.08); }
    },
    cadeira: function (g, w, d, c) {
      caixa(g, w, 0.06, d * 0.9, c, 0, 0.42, 0.03); caixa(g, w, 0.42, 0.05, c, 0, 0.48, -d / 2 + 0.03);
      pernas(g, w, d, 0.42, '#6b4a32', 0.015, 0.04);
    },
    cama: function (g, w, d, c) {
      caixa(g, w, 0.3, d, c, 0, 0.06); pernas(g, w, d, 0.06, '#6b4a32', 0.02, 0.1);
      caixa(g, w - 0.08, 0.2, d - 0.12, '#ffffff', 0, 0.36, 0.03, { r: 0.95 });
      caixa(g, w, 1.0, 0.1, c, 0, 0.06, -d / 2 + 0.05);
      var n = w > 1.3 ? 2 : 1, pw = (w - 0.2) / n;
      for (var i = 0; i < n; i++) caixa(g, pw - 0.06, 0.12, 0.38, '#f7f5f0', -w / 2 + 0.1 + pw * (i + 0.5), 0.56, -d / 2 + 0.35, { r: 1 });
      caixa(g, w - 0.04, 0.05, d * 0.6, '#e9e4dc', 0, 0.56, d * 0.2 - 0.02, { r: 1 });
    },
    cabeceira: function (g, w, d, c) {
      caixa(g, w, 0.4, d, c, 0, 0.12); pernas(g, w, d, 0.12, '#3b2f25', 0.012, 0.04);
      cil(g, 0.06, 0.04, '#d9d2c5', 0, 0.52, -0.02, 16); cil(g, 0.012, 0.18, '#b49a72', 0, 0.56, -0.02, 8);
      var l = new T.Mesh(new T.CylinderGeometry(0.07, 0.11, 0.14, 24), new T.MeshStandardMaterial({ color: lin('#fff7e6'), emissive: lin('#ffe9c0'), emissiveIntensity: 0.4 }));
      l.position.set(0, 0.8, -0.02); g.add(l);
    },
    comoda: function (g, w, d, c) {
      caixa(g, w, 0.72, d, c, 0, 0.12); pernas(g, w, d, 0.12, '#3b2f25', 0.015);
      for (var i = 1; i < 3; i++) caixa(g, w * 0.98, 0.006, 0.006, escurece(c, 0.6), 0, 0.12 + i * 0.24, d / 2 + 0.002);
    },
    roupeiro: function (g, w, d, c) {
      caixa(g, w, 1.86, d, c, 0, 0.12); pernas(g, w, d, 0.12, '#3b2f25', 0.015);
      caixa(g, 0.006, 1.8, 0.006, escurece(c, 0.6), 0, 0.15, d / 2 + 0.002);
      [-1, 1].forEach(function (s) { caixa(g, 0.015, 0.3, 0.02, '#b49a72', s * 0.05, 1.0, d / 2 + 0.01); });
    },
    secretaria: function (g, w, d, c) { caixa(g, w, 0.035, d, c, 0, 0.72); pernas(g, w, d, 0.72, escurece(c, 0.7), 0.018, 0.04); caixa(g, w * 0.4, 0.12, d * 0.8, c, w * 0.25, 0.6); },
    estante: function (g, w, d, c) {
      var H = 1.8; caixa(g, 0.03, H, d, c, -w / 2 + 0.015, 0); caixa(g, 0.03, H, d, c, w / 2 - 0.015, 0); caixa(g, w, H, 0.01, escurece(c, 0.85), 0, 0, -d / 2 + 0.005);
      for (var i = 0; i <= 4; i++) caixa(g, w, 0.025, d, c, 0, i * (H - 0.025) / 4);
      var cores = ['#8c5a3c', '#2f4f6f', '#c9b38a', '#6d7b5a', '#a33b2f'];
      for (var k = 1; k < 4; k++) for (var j = 0; j < 4; j++) if ((k + j) % 3) caixa(g, 0.04, 0.22 + (j % 2) * 0.04, d * 0.7, cores[(k + j) % 5], -w / 2 + 0.12 + j * 0.05, k * (H - 0.025) / 4 + 0.025);
    },
    aparador: function (g, w, d, c) { caixa(g, w, 0.62, d, c, 0, 0.18); pernas(g, w, d, 0.18, '#3b2f25', 0.015); for (var i = 1; i < 3; i++) caixa(g, 0.005, 0.58, 0.005, escurece(c, 0.6), -w / 2 + i * w / 3, 0.2, d / 2 + 0.002); cil(g, 0.06, 0.22, '#e8e0d2', w * 0.3, 0.8, 0, 20); },
    varanda: function (g, w, d, c, it) { if (it.redonda) { cil(g, w / 2, 0.03, c, 0, 0.7); cil(g, 0.03, 0.7, escurece(c, 0.7), 0, 0, 0, 10); } else { caixa(g, w, 0.03, d, c, 0, 0.7); pernas(g, w, d, 0.7, escurece(c, 0.7), 0.015, 0.03); } },
    cadeira_ext: function (g, w, d, c) { MOV.cadeira(g, w, d, c); }
  };
  MOV.cama_solteiro = MOV.cama;

  function pavimento(L, C) {
    var cv = document.createElement('canvas'); cv.width = 512; cv.height = 512; var x = cv.getContext('2d');
    x.fillStyle = '#d7bf9c'; x.fillRect(0, 0, 512, 512);
    for (var i = 0; i < 8; i++) { var off = (i % 2) * 160; for (var j = -1; j < 3; j++) { x.fillStyle = 'hsl(' + (32 + Math.random() * 4) + ',38%,' + (66 + Math.random() * 7) + '%)'; x.fillRect(j * 320 + off, i * 64, 318, 62); } }
    var tx = new T.CanvasTexture(cv); tx.wrapS = tx.wrapT = T.RepeatWrapping; tx.repeat.set(L / 2, C / 2); if (T.sRGBEncoding) tx.encoding = T.sRGBEncoding;
    return new T.MeshStandardMaterial({ map: tx, roughness: 0.7 });
  }

  // parede com vãos (portas até 2,05 m, janelas de 0,9 a 2,2 m)
  function parede(L, C, lado, vaos, H, mp, mv) {
    var g = new T.Group(), comp = (lado === 'cima' || lado === 'baixo') ? L : C, esp = 0.1;
    var cortes = [0, comp]; vaos.forEach(function (v) { cortes.push(Math.max(0, v.inicio), Math.min(comp, v.inicio + v.largura)); });
    cortes = cortes.sort(function (a, b) { return a - b; });
    for (var i = 0; i < cortes.length - 1; i++) {
      var a = cortes[i], b = cortes[i + 1]; if (b - a < 0.005) continue; var mid = (a + b) / 2;
      var v = vaos.filter(function (q) { return q.inicio <= mid && q.inicio + q.largura >= mid; })[0];
      var partes = !v ? [[0, H]] : v.porta ? [[2.05, H]] : [[0, 0.9], [2.2, H]];
      partes.forEach(function (pt) { var m = new T.Mesh(new T.BoxGeometry(b - a, pt[1] - pt[0], esp), mp); m.position.set(mid, (pt[0] + pt[1]) / 2, 0); m.receiveShadow = true; g.add(m); });
      if (v && !v.porta) { var gl = new T.Mesh(new T.BoxGeometry(b - a, 1.3, 0.02), mv); gl.position.set(mid, 1.55, 0); g.add(gl); }
    }
    // coloca a parede no sítio; normal para fora
    if (lado === 'cima') { g.position.set(0, 0, -esp / 2); g.userData.n = new T.Vector3(0, 0, -1); }
    if (lado === 'baixo') { g.position.set(0, 0, C + esp / 2); g.userData.n = new T.Vector3(0, 0, 1); }
    if (lado === 'esq') { g.rotation.y = -Math.PI / 2; g.position.set(-esp / 2, 0, 0); g.userData.n = new T.Vector3(-1, 0, 0); }
    if (lado === 'dir') { g.rotation.y = -Math.PI / 2; g.position.set(L + esp / 2, 0, 0); g.userData.n = new T.Vector3(1, 0, 0); }
    return g;
  }

  function fechar() {
    if (raf) cancelAnimationFrame(raf); raf = null;
    if (ren) { ren.dispose(); ren = null; } if (ctl) { ctl.dispose(); ctl = null; }
    if (ov) { ov.remove(); ov = null; } document.body.style.overflow = ''; window.removeEventListener('resize', ajusta);
  }
  function ajusta() { if (!ren || !ov) return; var c = ov.querySelector('.v3c'), w = c.clientWidth, h = c.clientHeight; ren.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix(); }

  function abrir(d, itens, corDe) {
    fechar();
    ov = document.createElement('div'); ov.className = 'v3o';
    ov.innerHTML = '<div class="v3h"><b>' + String(d.nome || 'Divisão').replace(/</g, '&lt;') + ' · 3D</b><button class="v3x" aria-label="Fechar">✕</button></div><div class="v3c"><div class="v3l">A preparar o 3D…</div></div><div class="v3t">Arraste para rodar · dois dedos para aproximar</div>';
    document.body.appendChild(ov); document.body.style.overflow = 'hidden';
    ov.querySelector('.v3x').onclick = fechar;
    return libs().then(function () {
      if (!ov) return; T = G.THREE;
      var L = +d.largura, C = +d.comprimento, H = 2.6, box = ov.querySelector('.v3c');
      box.innerHTML = '';
      ren = new T.WebGLRenderer({ antialias: true }); ren.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
      ren.shadowMap.enabled = true; ren.shadowMap.type = T.PCFSoftShadowMap; if (T.sRGBEncoding) ren.outputEncoding = T.sRGBEncoding; ren.toneMapping = T.ACESFilmicToneMapping; ren.toneMappingExposure = 1.05;
      box.appendChild(ren.domElement);
      cena = new T.Scene(); cena.background = new T.Color('#eeebe5');
      cena.add(new T.HemisphereLight(0xffffff, 0xb8a78c, 0.62));
      var sol = new T.DirectionalLight(0xfff3e0, 0.85); sol.position.set(L * 0.3 - 2, 6, C * 0.2 - 3); sol.target.position.set(L / 2, 0, C / 2);
      sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); var sc = sol.shadow.camera, M = Math.max(L, C) + 1; sc.left = -M; sc.right = M; sc.top = M; sc.bottom = -M; sc.far = 30; sol.shadow.bias = -0.0005; sol.shadow.radius = 4;
      cena.add(sol); cena.add(sol.target);
      var amb = new T.PointLight(0xfff0d8, 0.12, 0); amb.position.set(L / 2, 2.4, C / 2); cena.add(amb);
      // chão e paredes
      var ch = new T.Mesh(new T.PlaneGeometry(L, C), pavimento(L, C)); ch.rotation.x = -Math.PI / 2; ch.position.set(L / 2, 0, C / 2); ch.receiveShadow = true; cena.add(ch);
      var base = new T.Mesh(new T.BoxGeometry(L + 0.2, 0.05, C + 0.2), mat('#cfc8bc')); base.position.set(L / 2, -0.026, C / 2); cena.add(base);
      var mp = mat('#f4f1ec', { r: 0.95 }), mv = new T.MeshStandardMaterial({ color: '#bcd8f0', transparent: true, opacity: 0.35, roughness: 0.1 });
      paredes = ['cima', 'baixo', 'esq', 'dir'].map(function (lado) {
        var vs = (d.portas || []).filter(function (v) { return v.parede === lado; }).map(function (v) { return { inicio: v.inicio, largura: v.largura, porta: true }; })
          .concat((d.janelas || []).filter(function (v) { return v.parede === lado; }).map(function (v) { return { inicio: v.inicio, largura: v.largura }; }));
        var w = parede(L, C, lado, vs, H, mp, mv); cena.add(w); return w;
      });
      // rodapé
      // móveis
      itens.forEach(function (it) {
        var f = MOV[it.id]; if (!f) return;
        var r = ((it.rot || 0) % 360 + 360) % 360, lw = (r === 90 || r === 270) ? it.h : it.w, ld = (r === 90 || r === 270) ? it.w : it.h;
        var g = new T.Group(); f(g, lw, ld, corDe(it), it);
        g.rotation.y = Math.PI - r * Math.PI / 180;
        g.position.set(it.x + it.w / 2, 0, it.y + it.h / 2); cena.add(g);
      });
      cam = new T.PerspectiveCamera(45, 1, 0.05, 200);
      var R = Math.max(L, C);
      ctl = new T.OrbitControls(cam, ren.domElement); ctl.target.set(L / 2, 0.6, C / 2);
      ctl.enableDamping = true; ctl.maxPolarAngle = 1.32; ctl.minDistance = 1.5; ctl.maxDistance = R * 3 + 3; ctl.enablePan = false; ctl.update();
      ajusta(); window.addEventListener('resize', ajusta);
      // câmara: o lado comprido da divisão fica "para dentro" do ecrã
      var curto = Math.min(L, C), longo = Math.max(L, C), asp = cam.aspect, tv = Math.tan(22.5 * Math.PI / 180), th = tv * asp;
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
  G.MOB3D = { abrir: abrir, fechar: fechar };
})(window);
