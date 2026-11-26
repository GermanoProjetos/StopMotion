/* ============================================================
   QUADROS + FITA DE FILME (linha do tempo)
   - tocar numa foto: seleciona (a próxima foto entra DEPOIS dela)
   - segurar (ou puxar para cima) e arrastar: muda a ordem
   - deslizar para os lados: rola a fita
   ============================================================ */
(function () {
  let lista = []; // { id, img: canvas→Image (JPEG), thumb: canvas, url }
  let sel = -1; // índice selecionado; a próxima foto entra em sel+1
  let proxId = 1;
  let simples = false; // modo tutorial: sem seleção/arrasto/lixeira
  let desfazerInfo = null;
  let fita, trilho;
  let idNovo = null;
  const ouvintes = [];

  function emitir(tipo, dados) {
    ouvintes.forEach((fn) => fn(tipo, dados));
  }

  function criarThumb(img) {
    const t = document.createElement("canvas");
    t.width = 240;
    t.height = 135;
    t.getContext("2d").drawImage(img, 0, 0, t.width, t.height);
    return t;
  }

  function copiarCanvas(c) {
    const n = document.createElement("canvas");
    n.width = c.width;
    n.height = c.height;
    n.getContext("2d").drawImage(c, 0, 0);
    return n;
  }

  // Comprime o quadro em JPEG e libera o canvas grande (economiza MUITA memória
  // em tablets: ~2 MB por foto em canvas vs ~60 KB em JPEG).
  function comprimir(q) {
    const c = q.img;
    if (!c.toBlob) return;
    c.toBlob(
      (blob) => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        const im = new Image();
        im.src = url;
        const pronto = () => {
          q.img = im;
          q.url = url;
          c.width = c.height = 0; // libera a memória do canvas
        };
        if (im.decode) im.decode().then(pronto, () => URL.revokeObjectURL(url));
        else im.onload = pronto;
      },
      "image/jpeg",
      0.88
    );
  }

  function liberar(q) {
    if (q && q.url) URL.revokeObjectURL(q.url);
  }

  // ---------- dados ----------
  function adicionar(img) {
    if (lista.length >= CONFIG.maxQuadros) return -1;
    const q = { id: proxId++, img, thumb: criarThumb(img) };
    comprimir(q);
    const pos = simples ? lista.length : sel + 1;
    lista.splice(pos, 0, q);
    sel = pos;
    idNovo = q.id;
    if (desfazerInfo) liberar(desfazerInfo.q);
    desfazerInfo = null;
    render();
    rolarParaSel(true);
    emitir("add", { pos });
    return pos;
  }

  function selecionar(i) {
    if (simples) return;
    sel = Math.max(-1, Math.min(lista.length - 1, i));
    render();
    rolarParaSel(true);
    emitir("sel", { sel });
  }

  function apagar(id) {
    const i = lista.findIndex((q) => q.id === id);
    if (i < 0) return;
    const el = trilho.querySelector(`.quadro[data-id="${id}"]`);
    const q = lista[i];
    lista.splice(i, 1);
    if (desfazerInfo) liberar(desfazerInfo.q);
    desfazerInfo = { q, i };
    sel = Math.min(i - 1, lista.length - 1);
    if (sel < 0 && lista.length === 0) sel = -1;
    Som.tocar("apagar");
    const fim = () => {
      render();
      emitir("apagar", { i });
    };
    if (el) {
      el.classList.add("saindo");
      setTimeout(fim, 260);
    } else fim();
  }

  function desfazer() {
    if (!desfazerInfo) return;
    const { q, i } = desfazerInfo;
    desfazerInfo = null;
    if (lista.length >= CONFIG.maxQuadros) return;
    lista.splice(i, 0, q);
    sel = i;
    idNovo = q.id;
    Som.tocar("desfazer");
    render();
    rolarParaSel(true);
    emitir("desfazer", { i });
  }

  function limpar() {
    lista.forEach(liberar);
    if (desfazerInfo) liberar(desfazerInfo.q);
    lista = [];
    sel = -1;
    desfazerInfo = null;
    render();
    emitir("limpar");
  }

  // ---------- render ----------
  function render() {
    trilho.innerHTML = "";
    fita.classList.toggle("simples", simples);
    fita.classList.toggle("vazia", lista.length === 0);

    if (!simples && lista.length > 0) {
      const ini = document.createElement("div");
      ini.className = "slot-inicio" + (sel === -1 ? " ativo" : "");
      ini.innerHTML = `<span>⏮</span>`;
      trilho.appendChild(ini);
      if (sel === -1) trilho.appendChild(criarCursor());
    }

    lista.forEach((q, i) => {
      const el = document.createElement("div");
      el.className = "quadro";
      if (i === sel && !simples) el.classList.add("selecionado");
      if (q.id === idNovo) el.classList.add("novo");
      el.dataset.id = q.id;
      el.appendChild(q.thumb);
      const num = document.createElement("span");
      num.className = "num";
      num.textContent = i + 1;
      el.appendChild(num);
      if (!simples) {
        const lixo = document.createElement("button");
        lixo.className = "lixo";
        lixo.type = "button";
        lixo.setAttribute("aria-label", "Apagar foto");
        lixo.innerHTML = ICONE_LIXO;
        el.appendChild(lixo);
      }
      trilho.appendChild(el);
      if (i === sel && !simples && i < lista.length - 1) trilho.appendChild(criarCursor());
    });

    // cursor no fim (próxima foto vai para o final)
    if (simples || sel === lista.length - 1) {
      const fimSlot = criarCursor();
      fimSlot.classList.add("fim");
      trilho.appendChild(fimSlot);
    }
    idNovo = null;
  }

  function criarCursor() {
    const c = document.createElement("div");
    c.className = "cursor-insercao";
    c.innerHTML = `<span>${ICONE_CAMERA}</span>`;
    return c;
  }

  function rolarParaSel(suave) {
    requestAnimationFrame(() => {
      const alvo = trilho.querySelector(".cursor-insercao") || trilho.lastElementChild;
      if (!alvo) return;
      const fr = fita.getBoundingClientRect();
      const ar = alvo.getBoundingClientRect();
      const x = ar.left + ar.width / 2 - fr.left; // posição visível do cursor
      // só rola se o cursor estiver perto da borda ou fora da vista
      if (x > fr.width * 0.12 && x < fr.width * 0.88) return;
      const destino = Math.max(0, fita.scrollLeft + x - fr.width * 0.75);
      fita.scrollTo({ left: destino, behavior: suave ? "smooth" : "auto" });
    });
  }

  // ---------- gestos na fita ----------
  let g = null; // gesto em andamento
  let inercia = null;

  function aoTocar(e) {
    if (g) return;
    cancelAnimationFrame(inercia);
    let alvo = e.target.closest(".quadro");
    if (alvo && (alvo.classList.contains("saindo") || !lista.some((q) => q.id === Number(alvo.dataset.id)))) alvo = null;
    g = {
      pid: e.pointerId,
      x0: e.clientX,
      y0: e.clientY,
      scroll0: fita.scrollLeft,
      alvo,
      lixo: e.target.closest(".lixo"),
      inicio: e.target.closest(".slot-inicio"),
      modo: "?",
      vx: 0,
      ultX: e.clientX,
      ultT: performance.now(),
      timer: null,
    };
    fita.setPointerCapture(e.pointerId);
    if (alvo && !simples && !g.lixo) {
      g.timer = setTimeout(() => {
        if (g && g.modo === "?") iniciarArrasto(e.clientX, e.clientY);
      }, 380);
      alvo.classList.add("pressionado");
    }
  }

  function aoMover(e) {
    if (!g || e.pointerId !== g.pid) return;
    const dx = e.clientX - g.x0;
    const dy = e.clientY - g.y0;

    if (g.modo === "arrastar") {
      moverFantasma(e.clientX, e.clientY);
      return;
    }
    if (g.modo === "?" && Math.hypot(dx, dy) > 12) {
      clearTimeout(g.timer);
      if (g.alvo) g.alvo.classList.remove("pressionado");
      // puxar a foto para cima = pegar para arrastar
      if (g.alvo && !simples && !g.lixo && dy < 0 && Math.abs(dy) > Math.abs(dx) * 1.2) {
        iniciarArrasto(e.clientX, e.clientY);
        return;
      }
      g.modo = "rolar";
    }
    if (g.modo === "rolar") {
      const gg = g;
      gg.alvoScroll = gg.scroll0 - dx;
      if (!gg.rafRolar) {
        gg.rafRolar = requestAnimationFrame(() => {
          gg.rafRolar = null;
          fita.scrollLeft = gg.alvoScroll;
        });
      }
      const agora = performance.now();
      const dt = agora - g.ultT;
      if (dt > 0) g.vx = 0.8 * ((e.clientX - g.ultX) / dt) + 0.2 * g.vx;
      g.ultX = e.clientX;
      g.ultT = agora;
    }
  }

  function aoSoltar(e, cancelado) {
    if (!g || e.pointerId !== g.pid) return;
    clearTimeout(g.timer);
    if (g.alvo) g.alvo.classList.remove("pressionado");
    const gg = g;
    g = null;

    if (gg.modo === "arrastar") {
      soltarArrasto(gg, cancelado);
      return;
    }
    if (gg.modo === "rolar") {
      let v = -gg.vx * 16;
      const passo = () => {
        if (Math.abs(v) < 0.5) return;
        fita.scrollLeft += v;
        v *= 0.93;
        inercia = requestAnimationFrame(passo);
      };
      if (performance.now() - gg.ultT < 80) passo();
      return;
    }
    if (cancelado || simples) return;
    // toque simples
    if (gg.lixo && gg.alvo) {
      apagar(Number(gg.alvo.dataset.id));
    } else if (gg.alvo) {
      const i = lista.findIndex((q) => q.id === Number(gg.alvo.dataset.id));
      Som.tocar("toque");
      selecionar(i);
    } else if (gg.inicio) {
      Som.tocar("toque");
      selecionar(-1);
    }
  }

  // ---------- arrastar ----------
  let fantasma = null;
  let arrastando = null;
  let autoRolagem = null;
  let ultimoPonteiro = { x: 0, y: 0 };

  function iniciarArrasto(x, y) {
    if (!g || !g.alvo) return;
    g.modo = "arrastar";
    arrastando = g.alvo;
    arrastando.classList.remove("pressionado");
    Som.tocar("pegar");
    if (navigator.vibrate) navigator.vibrate(20);

    // remove cursores e slot durante o arrasto
    trilho.querySelectorAll(".cursor-insercao, .slot-inicio").forEach((c) => c.remove());

    const r = arrastando.getBoundingClientRect();
    fantasma = document.createElement("div");
    fantasma.className = "quadro fantasma";
    fantasma.style.width = r.width + "px";
    fantasma.style.height = r.height + "px";
    const q = lista.find((q) => q.id === Number(arrastando.dataset.id));
    if (q) fantasma.appendChild(copiarCanvas(q.thumb));
    document.body.appendChild(fantasma);
    arrastando.classList.add("vazio");
    tamFantasma = null;
    moverFantasma(x, y);

    const rolar = () => {
      const fr = fita.getBoundingClientRect();
      const borda = fr.width * 0.12;
      let v = 0;
      if (ultimoPonteiro.x < fr.left + borda) v = -((fr.left + borda - ultimoPonteiro.x) / borda) * 18;
      else if (ultimoPonteiro.x > fr.right - borda) v = ((ultimoPonteiro.x - (fr.right - borda)) / borda) * 18;
      if (v) {
        fita.scrollLeft += v;
        reposicionar(ultimoPonteiro.x);
      }
      autoRolagem = requestAnimationFrame(rolar);
    };
    autoRolagem = requestAnimationFrame(rolar);
  }

  let rafMover = null;
  let tamFantasma = null;
  function moverFantasma(x, y) {
    ultimoPonteiro = { x, y };
    if (rafMover) return;
    rafMover = requestAnimationFrame(() => {
      rafMover = null;
      if (!fantasma) return;
      if (!tamFantasma) tamFantasma = { w: fantasma.offsetWidth, h: fantasma.offsetHeight };
      const p = ultimoPonteiro;
      fantasma.style.transform = `translate3d(${p.x - tamFantasma.w / 2}px, ${p.y - tamFantasma.h * 0.75}px, 0) rotate(-5deg) scale(1.12)`;
      reposicionar(p.x);
    });
  }

  function reposicionar(x) {
    const outros = [...trilho.querySelectorAll(".quadro")].filter((el) => el !== arrastando);
    let antesDe = null;
    for (const el of outros) {
      const r = el.getBoundingClientRect();
      if (x < r.left + r.width / 2) {
        antesDe = el;
        break;
      }
    }
    const atualProx = proximoQuadro(arrastando);
    if (antesDe === atualProx) return;
    // FLIP: anima os outros para a nova posição
    const antes = new Map(outros.map((el) => [el, el.getBoundingClientRect().left]));
    if (antesDe) trilho.insertBefore(arrastando, antesDe);
    else {
      const ultimo = outros[outros.length - 1];
      if (ultimo) ultimo.after(arrastando);
    }
    outros.forEach((el) => {
      const d = antes.get(el) - el.getBoundingClientRect().left;
      if (!d) return;
      el.style.transition = "none";
      el.style.transform = `translateX(${d}px)`;
      requestAnimationFrame(() => {
        el.style.transition = "transform .22s cubic-bezier(.3,1.4,.5,1)";
        el.style.transform = "";
      });
    });
    Som.tocar("passo");
  }

  function proximoQuadro(el) {
    let n = el.nextElementSibling;
    while (n && !n.classList.contains("quadro")) n = n.nextElementSibling;
    return n;
  }

  function soltarArrasto(gg, cancelado) {
    cancelAnimationFrame(autoRolagem);
    cancelAnimationFrame(rafMover);
    rafMover = null;
    const el = arrastando;
    const fant = fantasma;
    arrastando = null;
    fantasma = null;

    const id = Number(el.dataset.id);
    if (!cancelado) {
      const ordem = [...trilho.querySelectorAll(".quadro")].map((e) => Number(e.dataset.id));
      const mapa = new Map(lista.map((q) => [q.id, q]));
      const nova = ordem.map((i) => mapa.get(i)).filter(Boolean);
      if (nova.length === lista.length) lista = nova;
    }
    sel = lista.findIndex((q) => q.id === id);

    // fantasma "voa" para o lugar
    const r = el.getBoundingClientRect();
    fant.style.transition = "transform .2s ease-out";
    fant.style.transform = `translate(${r.left}px, ${r.top}px) rotate(0) scale(1)`;
    Som.tocar("soltar");
    setTimeout(() => {
      fant.remove();
      render();
      emitir("mover", { sel });
    }, 200);
  }

  // ---------- montagem ----------
  const ICONE_LIXO = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const ICONE_CAMERA = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z" fill="currentColor"/><circle cx="12" cy="13" r="3.6" fill="#1d1640"/></svg>`;

  function montar(el) {
    fita = el;
    trilho = document.createElement("div");
    trilho.className = "fita-trilho";
    fita.appendChild(trilho);
    fita.addEventListener("pointerdown", aoTocar);
    fita.addEventListener("pointermove", aoMover);
    fita.addEventListener("pointerup", (e) => aoSoltar(e, false));
    fita.addEventListener("pointercancel", (e) => aoSoltar(e, true));
    fita.addEventListener(
      "wheel",
      (e) => {
        fita.scrollLeft += e.deltaY + e.deltaX;
        e.preventDefault();
      },
      { passive: false }
    );
    render();
  }

  window.Quadros = {
    montar,
    adicionar,
    selecionar,
    desfazer,
    limpar,
    render,
    aoMudar(fn) {
      ouvintes.push(fn);
    },
    setSimples(v) {
      simples = v;
      if (v) sel = lista.length - 1;
      render();
    },
    get lista() {
      return lista;
    },
    get sel() {
      return sel;
    },
    get cheio() {
      return lista.length >= CONFIG.maxQuadros;
    },
    get podeDesfazer() {
      return !!desfazerInfo;
    },
    // quadro usado como "sombra" (onion skin)
    sombra() {
      const q = lista[Math.max(0, Math.min(sel, lista.length - 1))];
      return q ? q.img : null;
    },
  };
})();
