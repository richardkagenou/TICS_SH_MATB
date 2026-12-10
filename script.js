(function () {
  /* ===== 1. SINTETIZADOR DE SONIDO TÁCTICO (ESTILO NIER:AUTOMATA) ===== */
  var sfxOn = true, actx = null;
  var sfxBtn = document.getElementById("sfx-toggle");

  sfxBtn.onclick = function () {
    sfxOn = !sfxOn;
    sfxBtn.textContent = sfxOn ? "SFX: ON" : "SFX: OFF";
    sfxBtn.classList.toggle("active", sfxOn);
    if (sfxOn) beep(880, 0.05, "sine");
  };

  function beep(freq, dur, type) {
    if (!sfxOn) return;
    try {
      if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)();
      if (actx.state === "suspended") actx.resume();
      var o = actx.createOscillator(), g = actx.createGain();
      o.type = type || "triangle";
      o.frequency.setValueAtTime(freq, actx.currentTime);
      g.gain.setValueAtTime(0.06, actx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.0001, actx.currentTime + dur);
      o.connect(g);
      g.connect(actx.destination);
      o.start();
      o.stop(actx.currentTime + dur);
    } catch (e) {}
  }

  /* ===== 2. PARTÍCULAS DORADAS DE FONDO ===== */
  var cv = document.getElementById("bg-canvas"), ctx = cv.getContext("2d"), W, H, pts = [], mouse = { x: -999, y: -999 };
  function resize() { W = cv.width = window.innerWidth; H = cv.height = window.innerHeight; }
  window.addEventListener("resize", resize);
  resize();
  window.addEventListener("mousemove", function (e) { mouse.x = e.clientX; mouse.y = e.clientY; });

  for (var p = 0; p < 45; p++) {
    pts.push({
      x: Math.random() * W,
      y: Math.random() * H,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      r: Math.random() * 1.8 + 0.6
    });
  }

  (function anim() {
    ctx.clearRect(0, 0, W, H);
    for (var i = 0; i < pts.length; i++) {
      var a = pts[i];
      a.x += a.vx;
      a.y += a.vy;
      if (a.x < 0 || a.x > W) a.vx *= -1;
      if (a.y < 0 || a.y > H) a.vy *= -1;
      ctx.fillStyle = "rgba(212,175,55,0.45)";
      ctx.fillRect(a.x, a.y, a.r * 2, a.r * 2);

      for (var j = i + 1; j < pts.length; j++) {
        var b = pts[j], dx = a.x - b.x, dy = a.y - b.y, d = Math.hypot(dx, dy);
        if (d < 125) {
          ctx.strokeStyle = "rgba(212,175,55," + (0.14 * (1 - d / 125)) + ")";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
      var md = Math.hypot(a.x - mouse.x, a.y - mouse.y);
      if (md < 150) {
        ctx.strokeStyle = "rgba(255,229,136," + (0.25 * (1 - md / 150)) + ")";
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(mouse.x, mouse.y);
        ctx.stroke();
      }
    }
    requestAnimationFrame(anim);
  })();

  /* ===== 3. HUD RELOJ Y PROGRESO DE LECTURA ===== */
  var clk = document.getElementById("hud-clock"), syncTxt = document.getElementById("hud-sync"), fill = document.getElementById("scroll-fill");
  setInterval(function () {
    var d = new Date();
    clk.textContent = d.toTimeString().split(" ")[0];
  }, 1000);

  window.addEventListener("scroll", function () {
    var h = document.documentElement;
    var pct = Math.min(100, Math.round((h.scrollTop / (h.scrollHeight - h.clientHeight || 1)) * 100));
    fill.style.width = pct + "%";
    syncTxt.textContent = "LECTURA: " + pct + "%";
  });

  /* ===== 4. EFECTO 3D TILT EN TARJETAS DE EQUIPO ===== */
  document.querySelectorAll(".pod").forEach(function (card) {
    card.addEventListener("mouseenter", function () { beep(620, 0.03, "sine"); });
    card.addEventListener("mousemove", function (e) {
      var r = card.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - 0.5;
      var y = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = "rotateY(" + (x * 14) + "deg) rotateX(" + (-y * 14) + "deg) translateY(-3px)";
    });
    card.addEventListener("mouseleave", function () {
      card.style.transform = "";
    });
  });

  /* ===== 5. TYPING HERO ===== */
  var T = "Guía para trabajar en equipo sin pisarse el código.", ty = document.getElementById("typed"), n = 0;
  (function t() {
    ty.textContent = T.slice(0, n++);
    if (n <= T.length) setTimeout(t, 32);
  })();

  /* ===== 6. PESTAÑAS ===== */
  var tabs = document.querySelectorAll(".tab");
  tabs.forEach(function (b) {
    b.onclick = function () {
      beep(740, 0.05, "triangle");
      tabs.forEach(function (x) { x.setAttribute("aria-selected", x === b); });
      document.querySelectorAll(".panel").forEach(function (p) { p.hidden = p.id !== b.dataset.p; });
    };
  });

  /* ===== 7. DIAGRAMA GITFLOW ===== */
  var INFO = {
    main: ["main", "Código estable en producción. Cada punto es una versión publicada y lleva una etiqueta como v1.0. Solo recibe merges de release y hotfix."],
    develop: ["develop", "Rama de integración. Aquí se juntan las funciones terminadas. Es el punto de partida de todas las features."],
    feature: ["feature/*", "Una rama por función nueva. Nace de develop y vuelve a develop con un Pull Request. Ejemplo: feature/login."],
    release: ["release/*", "Prepara una versión: pruebas finales y ajustes menores. Nace de develop y termina en main y en develop."],
    hotfix: ["hotfix/*", "Arreglo urgente de un error en producción. Nace de main y vuelve a main y a develop."]
  };
  var info = document.getElementById("info"), ls = document.querySelectorAll(".lane");

  function sel(l) {
    beep(820, 0.06, "sine");
    ls.forEach(function (x) { x.classList.remove("on"); });
    l.classList.add("on");
    var d = INFO[l.dataset.k];
    info.innerHTML = "";
    var h = document.createElement("h3");
    h.textContent = "RAMA // " + d[0];
    var p = document.createElement("p");
    p.textContent = d[1];
    info.appendChild(h);
    info.appendChild(p);
  }
  ls.forEach(function (l) {
    l.onclick = function () { sel(l); };
    l.onkeydown = function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); sel(l); } };
  });

  /* ===== 8. TERMINAL INTERACTIVA ===== */
  var C = [
    ["git clone URL", "Clonando en 'proyecto'...\nremote: Enumerating objects: 120, done.\nReceiving objects: 100% (120/120), listo.", "main"],
    ["git switch -c feature/login", "Cambiado a nueva rama 'feature/login'", "feature/login"],
    ["git status", "En la rama feature/login\nCambios sin preparar:\n  modificado: login.js", "feature/login"],
    ["git add .", "(cambios preparados)", "feature/login"],
    ["git commit -m \"Agrega login\"", "[feature/login 3f9a1c2] Agrega login\n 1 archivo cambiado, 24 inserciones(+)", "feature/login"],
    ["git push -u origin feature/login", "Subiendo objetos: 100%, listo.\nCrea un Pull Request en GitHub para unir tu rama.", "feature/login"],
    ["git switch develop", "Cambiado a rama 'develop'", "develop"],
    ["git pull", "Actualizando 3f9a1c2..8b7d0e4\nFast-forward: 2 archivos cambiados.", "develop"],
    ["git merge feature/login", "Merge hecho con la estrategia 'ort'.\n login.js | 24 ++++++++", "develop"]
  ];
  var term = document.getElementById("term"), cm = document.getElementById("cmds"), tBranch = document.getElementById("term-branch");

  C.forEach(function (c) {
    var b = document.createElement("button");
    b.className = "cmd";
    b.textContent = c[0];
    b.onclick = function () {
      beep(540, 0.04, "square");
      tBranch.textContent = "RAMA: " + c[2];
      term.textContent += "\n$ " + c[0] + "\n" + c[1] + "\n";
      term.scrollTop = term.scrollHeight;
    };
    cm.appendChild(b);
  });

  var cl = document.createElement("button");
  cl.className = "cmd clear-btn";
  cl.textContent = "limpiar";
  cl.onclick = function () {
    beep(320, 0.08, "sawtooth");
    tBranch.textContent = "RAMA: main";
    term.textContent = "$ listo para recibir comandos...";
  };
  cm.appendChild(cl);

  /* ===== 9. EVALUACIÓN / QUIZ ===== */
  var Q = [
    { q: "¿Cuál es la diferencia entre Git y GitHub?", o: ["Son lo mismo con otro nombre", "Git controla versiones; GitHub aloja repositorios en la nube", "GitHub es el programa local y Git la web", "Git solo funciona con GitHub"], a: 1, e: "Git controla versiones en tu equipo. GitHub es la plataforma para compartirlas." },
    { q: "¿Qué comando descarga un repositorio existente?", o: ["git init", "git commit", "git clone", "git merge"], a: 2, e: "git clone copia el repositorio remoto con todo su historial." },
    { q: "¿Cuál es el orden correcto para guardar y subir un cambio?", o: ["push, add, commit", "add, commit, push", "commit, push, add", "add, push, commit"], a: 1, e: "Primero preparas (add), luego guardas (commit) y al final subes (push)." },
    { q: "En GitFlow, ¿de qué rama nace una rama feature?", o: ["main", "release", "hotfix", "develop"], a: 3, e: "Las features salen de develop y vuelven a develop." },
    { q: "¿Qué rama contiene siempre el código estable de producción?", o: ["main", "develop", "feature", "release"], a: 0, e: "main guarda las versiones publicadas." },
    { q: "Hay un error grave en producción. ¿Qué rama usas?", o: ["feature/*", "hotfix/*", "develop", "release/*"], a: 1, e: "hotfix sale de main, corrige rápido y se une a main y develop." },
    { q: "¿Para qué sirve un Pull Request?", o: ["Borrar una rama", "Descargar el repositorio", "Pedir que se unan tus cambios tras una revisión", "Crear un repositorio nuevo"], a: 2, e: "El PR permite revisar y comentar antes de integrar." },
    { q: "¿Qué hace git pull?", o: ["Sube tus commits", "Trae y une los cambios nuevos del remoto", "Crea una rama", "Deshace el último commit"], a: 1, e: "git pull actualiza tu copia local con lo que hay en el remoto." },
    { q: "¿Qué es un commit?", o: ["Una copia de GitHub", "Una rama nueva", "Una fotografía guardada del estado del proyecto", "Un error de código"], a: 2, e: "Cada commit es un punto del historial al que puedes volver." },
    { q: "¿Dónde terminan los cambios de una rama release?", o: ["Solo en feature", "En main y en develop", "Solo en hotfix", "En ninguna rama"], a: 1, e: "La release se une a main para publicar y a develop para no perder los ajustes." }
  ];

  var TIME = 20, i = 0, s = 0, st = 0, best = 0, tm, left, box = document.getElementById("game"), order;

  function shuf(a) {
    a = a.slice();
    for (var k = a.length - 1; k > 0; k--) {
      var j = Math.floor(Math.random() * (k + 1)), t = a[k];
      a[k] = a[j];
      a[j] = t;
    }
    return a;
  }

  function start() {
    i = 0; s = 0; st = 0; best = 0;
    box.innerHTML = '<p>10 preguntas. Tienes ' + TIME + ' segundos por pregunta. Las respuestas seguidas suman racha.</p><button class="btn" id="go">Iniciar</button>';
    box.querySelector("#go").onclick = function () { beep(880, 0.08, "triangle"); show(); };
  }

  function show() {
    var d = Q[i];
    order = shuf([0, 1, 2, 3]);
    box.innerHTML = '<div class="meta"><span>Pregunta ' + (i + 1) + ' de ' + Q.length + '</span><span id="sc"></span></div><div class="bar"><i style="width:' + (i / Q.length * 100) + '%"></i></div><div class="bar t"><i id="tb"></i></div><p class="q"></p><div id="opts"></div><p class="fb" aria-live="polite"></p><div id="nx"></div>';
    upd();
    box.querySelector(".q").textContent = d.q;
    var o = box.querySelector("#opts");
    order.forEach(function (k) {
      var b = document.createElement("button");
      b.className = "opt";
      b.textContent = d.o[k];
      b.dataset.k = k;
      b.onclick = function () { pick(+k); };
      o.appendChild(b);
    });
    left = TIME;
    clearInterval(tm);
    tick();
    tm = setInterval(tick, 1000);
  }

  function upd() {
    var sc = box.querySelector("#sc");
    sc.innerHTML = "Puntos: <b>" + s + "</b> · Racha: " + (st >= 2 ? '<span class="streak-hot">🔥 ' + st + 'x</span>' : st);
  }

  function tick() {
    var tb = box.querySelector("#tb");
    if (!tb) return;
    tb.style.width = (left / TIME * 100) + "%";
    if (left <= 5 && left > 0) beep(440, 0.03, "sine");
    if (left <= 0) { clearInterval(tm); pick(-1); }
    left--;
  }

  function pick(k) {
    clearInterval(tm);
    var d = Q[i], bs = box.querySelectorAll(".opt"), fb = box.querySelector(".fb");
    bs.forEach(function (b) {
      b.disabled = true;
      if (+b.dataset.k === d.a) b.classList.add("ok");
    });
    if (k === d.a) {
      beep(980, 0.1, "triangle");
      setTimeout(function () { beep(1320, 0.12, "triangle"); }, 70);
      s++;
      st++;
      if (st > best) best = st;
      fb.textContent = "Correcto. " + d.e;
    } else {
      beep(210, 0.18, "sawtooth");
      st = 0;
      bs.forEach(function (b) { if (+b.dataset.k === k) b.classList.add("bad"); });
      fb.textContent = (k < 0 ? "Tiempo agotado. " : "Incorrecto. ") + d.e;
    }
    upd();
    var nb = document.createElement("button");
    nb.className = "btn";
    nb.textContent = i < Q.length - 1 ? "Siguiente" : "Ver resultado";
    nb.onclick = function () { beep(700, 0.05, "sine"); i++; i < Q.length ? show() : end(); };
    box.querySelector("#nx").appendChild(nb);
    nb.focus();
  }

  function end() {
    beep(1046, 0.15, "triangle");
    var r = s === 10 ? "Rango S · Maestro de GitFlow" : s >= 8 ? "Rango A · Operador confiable" : s >= 6 ? "Rango B · Aprendiz en progreso" : "Rango C · Repite los módulos";
    box.innerHTML = '<div class="bar"><i style="width:100%"></i></div><p class="rank"></p><p>Aciertos: <b>' + s + '</b> de ' + Q.length + '. Mejor racha: <b>' + best + '</b>.</p><button class="btn" id="rs">Reintentar</button>';
    box.querySelector(".rank").textContent = r;
    box.querySelector("#rs").onclick = function () { beep(600, 0.06, "sine"); start(); };
  }

  start();
})();