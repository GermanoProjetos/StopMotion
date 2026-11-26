/* ============================================================
   ÍRIS — a mascote (um olho diretor de cinema)
   ============================================================ */
(function () {
  const SVG = `
<svg class="iris-svg" viewBox="0 0 290 300" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <defs>
    <radialGradient id="gOlho" cx="38%" cy="32%" r="75%">
      <stop offset="0" stop-color="#ffffff"/>
      <stop offset="0.7" stop-color="#f4f1ff"/>
      <stop offset="1" stop-color="#d9d3f0"/>
    </radialGradient>
    <radialGradient id="gIris" cx="50%" cy="50%" r="50%">
      <stop offset="0.35" stop-color="#8ff0ff"/>
      <stop offset="0.75" stop-color="#22a6cf"/>
      <stop offset="1" stop-color="#0f5f7e"/>
    </radialGradient>
    <linearGradient id="gBoina" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#ff5a68"/>
      <stop offset="1" stop-color="#c92a3f"/>
    </linearGradient>
    <linearGradient id="gMega" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#ffe27a"/>
      <stop offset="1" stop-color="#ffbe1a"/>
    </linearGradient>
    <clipPath id="cOlho"><circle cx="130" cy="150" r="76"/></clipPath>
  </defs>

  <ellipse class="i-sombra" cx="130" cy="286" rx="62" ry="8" fill="#000" opacity=".25"/>

  <!-- pernas -->
  <g class="i-pernas" stroke="#1d1640" stroke-width="7" stroke-linecap="round" fill="none">
    <path d="M108 222 L102 266"/>
    <path d="M152 222 L158 266"/>
  </g>
  <ellipse cx="94" cy="270" rx="18" ry="10" fill="#ff4d5e" stroke="#1d1640" stroke-width="5"/>
  <ellipse cx="166" cy="270" rx="18" ry="10" fill="#ff4d5e" stroke="#1d1640" stroke-width="5"/>

  <!-- braço esquerdo (acena) -->
  <g class="i-braco-e">
    <path d="M58 168 Q30 162 26 128" stroke="#1d1640" stroke-width="7" stroke-linecap="round" fill="none"/>
    <circle cx="26" cy="120" r="13" fill="#fff" stroke="#1d1640" stroke-width="5"/>
  </g>

  <!-- braço direito + megafone -->
  <g class="i-braco-d">
    <path d="M202 170 Q222 172 230 160" stroke="#1d1640" stroke-width="7" stroke-linecap="round" fill="none"/>
    <g class="i-megafone">
      <path d="M226 132 L272 108 Q286 142 272 178 L226 156 Z" fill="url(#gMega)" stroke="#1d1640" stroke-width="5" stroke-linejoin="round"/>
      <path d="M272 108 Q286 142 272 178" fill="none" stroke="#e39b00" stroke-width="5"/>
      <rect x="216" y="134" width="14" height="20" rx="4" fill="#3a2f6e" stroke="#1d1640" stroke-width="4"/>
    </g>
    <circle cx="232" cy="160" r="13" fill="#fff" stroke="#1d1640" stroke-width="5"/>
  </g>

  <!-- globo ocular -->
  <circle cx="130" cy="150" r="78" fill="url(#gOlho)" stroke="#1d1640" stroke-width="6"/>
  <g clip-path="url(#cOlho)">
    <!-- veinhas -->
    <g stroke="#ff8fb1" stroke-width="2.5" fill="none" stroke-linecap="round" opacity=".85">
      <path d="M56 168 q10 -5 18 1 q6 4 12 -1"/>
      <path d="M62 184 q8 2 12 -4"/>
      <path d="M206 140 q-10 -3 -17 3 q-5 4 -11 1"/>
      <path d="M202 168 q-7 -1 -10 5"/>
    </g>
    <!-- íris (se move) -->
    <g class="i-iris">
      <circle cx="130" cy="150" r="34" fill="url(#gIris)" stroke="#1d1640" stroke-width="4"/>
      <g stroke="#0f5f7e" stroke-width="2" opacity=".5">
        <path d="M130 120 L130 132 M130 168 L130 180 M100 150 L112 150 M148 150 L160 150 M109 129 L117 137 M143 163 L151 171 M151 129 L143 137 M117 163 L109 171"/>
      </g>
      <circle class="i-pupila" cx="130" cy="150" r="16" fill="#1d1640"/>
      <circle cx="141" cy="139" r="7" fill="#fff"/>
      <circle cx="122" cy="161" r="3.5" fill="#fff" opacity=".85"/>
    </g>
    <!-- pálpebras -->
    <g class="i-palp-cima">
      <rect x="40" y="60" width="180" height="92" fill="#ffb6c9"/>
      <path d="M40 152 L220 152" stroke="#1d1640" stroke-width="6"/>
    </g>
    <g class="i-palp-baixo">
      <path d="M40 240 L40 200 Q130 150 220 200 L220 240 Z" fill="#ffb6c9" stroke="#1d1640" stroke-width="6"/>
    </g>
  </g>
  <!-- cílios -->
  <g stroke="#1d1640" stroke-width="5" stroke-linecap="round">
    <path d="M84 88 L74 76"/><path d="M106 76 L101 62"/><path d="M178 90 L190 80"/>
  </g>

  <!-- boina de diretora -->
  <g class="i-boina">
    <path d="M62 86 Q58 40 120 32 Q196 26 204 76 Q206 92 186 92 L80 98 Q62 100 62 86 Z" fill="url(#gBoina)" stroke="#1d1640" stroke-width="6" stroke-linejoin="round"/>
    <path d="M70 90 Q130 80 196 84" stroke="#8f1c2c" stroke-width="6" fill="none" stroke-linecap="round"/>
    <path d="M128 32 Q130 20 140 16" stroke="#1d1640" stroke-width="7" fill="none" stroke-linecap="round"/>
  </g>
</svg>`;

  let raiz, svg, iris, balao, balaoTexto, balaoBotao;
  let ultimoOlhar = 0;
  let timerPiscar = null;
  let timerOlhar = null;
  let digitando = null; // { fim: fn }

  function montar() {
    raiz = document.getElementById("mascote");
    raiz.innerHTML = `
      <div class="iris-corpo">${SVG}</div>
      <div class="balao escondido" id="balao">
        <div class="balao-texto"></div>
        <button class="botao botao-amarelo balao-botao escondido" type="button"></button>
      </div>`;
    svg = raiz.querySelector(".iris-svg");
    iris = raiz.querySelector(".i-iris");
    balao = raiz.querySelector("#balao");
    balaoTexto = raiz.querySelector(".balao-texto");
    balaoBotao = raiz.querySelector(".balao-botao");

    document.addEventListener("pointerdown", seguirDedo, true);
    document.addEventListener("pointermove", seguirDedo, true);
    agendarPiscar();
    agendarOlharSozinha();
  }

  // ---------- olhar ----------
  let ultimoTx = 0;
  let ultimoTy = 0;
  function olharPara(dx, dy) {
    const max = 22;
    const d = Math.hypot(dx, dy) || 1;
    const k = Math.min(1, d / 200) * max;
    const tx = Math.round((dx / d) * k);
    const ty = Math.round((dy / d) * k);
    if (tx === ultimoTx && ty === ultimoTy) return;
    ultimoTx = tx;
    ultimoTy = ty;
    iris.style.transform = `translate(${tx}px, ${ty}px)`;
  }

  let rafOlhar = null;
  let dedo = { x: 0, y: 0 };
  let caixa = null;
  let caixaT = 0;
  function seguirDedo(e) {
    if (!svg) return;
    dedo = { x: e.clientX, y: e.clientY };
    ultimoOlhar = performance.now();
    if (rafOlhar) return;
    rafOlhar = requestAnimationFrame(() => {
      rafOlhar = null;
      const agora = performance.now();
      // mede a posição da Íris no máximo 2x por segundo (evita recalcular layout)
      if (!caixa || agora - caixaT > 500) {
        caixa = svg.getBoundingClientRect();
        caixaT = agora;
      }
      if (caixa.width === 0) return;
      const cx = caixa.left + caixa.width * (130 / 290);
      const cy = caixa.top + caixa.height * (150 / 300);
      olharPara(dedo.x - cx, dedo.y - cy);
    });
  }

  function agendarOlharSozinha() {
    clearTimeout(timerOlhar);
    timerOlhar = setTimeout(() => {
      if (performance.now() - ultimoOlhar > 2500) {
        const a = Math.random() * Math.PI * 2;
        const r = Math.random() < 0.3 ? 0 : 200;
        olharPara(Math.cos(a) * r, Math.sin(a) * r * 0.6);
      }
      agendarOlharSozinha();
    }, 1200 + Math.random() * 2200);
  }

  // ---------- piscar ----------
  function piscar() {
    raiz.classList.add("piscando");
    setTimeout(() => raiz.classList.remove("piscando"), 140);
  }
  function agendarPiscar() {
    clearTimeout(timerPiscar);
    timerPiscar = setTimeout(() => {
      piscar();
      if (Math.random() < 0.2) setTimeout(piscar, 260); // piscada dupla
      agendarPiscar();
    }, 2200 + Math.random() * 3500);
  }

  // ---------- humor ----------
  function humor(tipo) {
    raiz.classList.remove("humor-feliz", "humor-surpresa");
    if (tipo && tipo !== "normal") raiz.classList.add("humor-" + tipo);
  }

  function pular() {
    raiz.classList.remove("pulando");
    void raiz.offsetWidth;
    raiz.classList.add("pulando");
  }

  function acenar(sim = true) {
    raiz.classList.toggle("acenando", sim);
  }

  // ---------- posição ----------
  function pose(nome) {
    caixa = null;
    raiz.className = raiz.className.replace(/\bpose-\S+/g, "").trim();
    raiz.classList.add("pose-" + nome);
  }

  // ---------- fala (balão com texto digitando) ----------
  function partes(texto) {
    // "*destaque*" -> [{t, b}]
    const out = [];
    texto.split(/(\*[^*]+\*)/).forEach((p) => {
      if (!p) return;
      if (p.startsWith("*") && p.endsWith("*")) out.push({ t: p.slice(1, -1), b: true });
      else out.push({ t: p, b: false });
    });
    return out;
  }

  function esc(s) {
    return s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
  }

  // Monta o texto inteiro, letra por letra escondida; depois só revela.
  function montarLetras(ps) {
    balaoTexto.textContent = "";
    const letras = [];
    for (const p of ps) {
      const pai = p.b ? document.createElement("b") : balaoTexto;
      if (p.b) balaoTexto.appendChild(pai);
      for (const ch of Array.from(p.t)) {
        const sp = document.createElement("span");
        sp.className = "invisivel";
        sp.textContent = ch;
        pai.appendChild(sp);
        letras.push(sp);
      }
    }
    return letras;
  }

  function renderParcial(ps, n) {
    let html = "";
    let resto = n;
    for (const p of ps) {
      const chars = Array.from(p.t);
      const vis = chars.slice(0, Math.max(0, resto)).join("");
      const inv = chars.slice(Math.max(0, resto)).join("");
      resto -= chars.length;
      const abre = p.b ? "<b>" : "";
      const fecha = p.b ? "</b>" : "";
      if (vis) html += abre + esc(vis) + fecha;
      if (inv) html += `<span class="invisivel">${abre}${esc(inv)}${fecha}</span>`;
    }
    return html;
  }

  /**
   * Faz a Íris falar.
   * opts.botao: texto de um botão no balão; opts.aoBotao: callback
   * Retorna Promise que resolve quando o texto termina de aparecer.
   */
  function falar(texto, opts = {}) {
    pararDigitacao();
    balao.classList.remove("escondido");
    balao.classList.remove("entrando");
    void balao.offsetWidth;
    balao.classList.add("entrando");
    raiz.classList.add("falando");

    balaoBotao.classList.add("escondido");
    balaoBotao.onclick = null;

    const ps = partes(texto);
    const total = ps.reduce((s, p) => s + Array.from(p.t).length, 0);
    const todas = ps.map((p) => p.t).join("");
    const arr = Array.from(todas);
    let n = 0;
    const letras = montarLetras(ps);

    return new Promise((resolve) => {
      const terminar = () => {
        clearInterval(intervalo);
        balaoTexto.innerHTML = renderParcial(ps, total); // texto limpo, sem spans
        raiz.classList.remove("falando");
        digitando = null;
        if (opts.botao) {
          balaoBotao.textContent = opts.botao;
          balaoBotao.classList.remove("escondido");
          balaoBotao.onclick = (e) => {
            e.stopPropagation();
            Som.tocar("toque");
            opts.aoBotao && opts.aoBotao();
          };
        }
        resolve();
      };
      const intervalo = setInterval(() => {
        n++;
        if (n % 2 === 0 && arr[n - 1] && arr[n - 1].trim()) Som.tocar("blip");
        if (letras[n - 1]) letras[n - 1].className = "";
        if (n >= total) terminar();
      }, CONFIG.msPorLetra);
      digitando = { fim: terminar };
    });
  }

  function pararDigitacao() {
    if (digitando) digitando.fim();
  }

  // Se está digitando, completa o texto e retorna true
  function completarFala() {
    if (digitando) {
      digitando.fim();
      return true;
    }
    return false;
  }

  function calar() {
    pararDigitacao();
    balao.classList.add("escondido");
    raiz.classList.remove("falando");
  }

  window.Mascote = {
    montar, pose, falar, calar, completarFala, humor, pular, acenar, piscar,
    get digitando() { return !!digitando; },
  };
})();
