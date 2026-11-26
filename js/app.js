/* ============================================================
   APP — fluxo do Estúdio da Íris
   espera → apresentação → tutorial → editor ⇄ cinema
   ============================================================ */
(function () {
  const $ = (s) => document.querySelector(s);
  const F = window.FALAS;
  const C = window.CONFIG;

  let telaAtual = "espera";

  // ============ utilidades ============
  function mostrarTela(nome) {
    document.querySelectorAll(".tela").forEach((t) => t.classList.toggle("ativa", t.id === "tela-" + nome));
    document.body.classList.toggle("em-espera", nome === "espera");
    telaAtual = nome;
  }

  function colocarMascote(pose, tela) {
    const m = $("#mascote");
    if (pose === "canto") {
      const lugar = $(`#tela-${tela} .lugar-mascote`);
      if (m.parentElement !== lugar) lugar.appendChild(m);
    } else if (m.parentElement !== document.body) {
      document.body.appendChild(m);
    }
    Mascote.pose(pose);
  }

  function fmt(txt, vars) {
    return txt.replace(/\{(\w+)\}/g, (_, k) => vars[k]);
  }

  // ============ ESPERA ============
  function iniciarEspera() {
    pararCinema();
    pararPrevia();
    pararDemo();
    fecharJanelas();
    Quadros.limpar();
    mostrarTela("espera");
    colocarMascote("centro");
    Mascote.calar();
    Mascote.humor("normal");
    Mascote.acenar(true);
  }

  $("#tela-espera").addEventListener("pointerdown", () => {
    Som.iniciar();
    Som.tocar("whoosh");
    iniciarIntro();
  });

  // ============ APRESENTAÇÃO ============
  let passoIntro = 0;

  function iniciarIntro() {
    passoIntro = 0;
    mostrarTela("intro");
    colocarMascote("esquerda");
    Mascote.acenar(true);
    setTimeout(() => Mascote.acenar(false), 2500);
    mostrarPassoIntro();
  }

  function mostrarPassoIntro() {
    const p = F.intro[passoIntro];
    $("#dica-intro").classList.toggle("invisivel", !!p.botao);
    definirDemo(p.demo);
    if (p.demo === "rapido" && F.intro[passoIntro - 1] && F.intro[passoIntro - 1].demo !== "rapido") {
      Mascote.humor("surpresa");
      Mascote.pular();
      Som.tocar("vitoria");
    } else if (p.demo === "rapido") {
      Mascote.humor("feliz");
    } else {
      Mascote.humor("normal");
    }
    Mascote.falar(p.texto, {
      botao: p.botao,
      aoBotao: () => {
        Som.tocar("claquete");
        Mascote.pular();
        setTimeout(iniciarTutorial, 350);
      },
    });
  }

  $("#tela-intro").addEventListener("pointerdown", (e) => {
    if (e.target.closest("button")) return;
    if (Mascote.completarFala()) return;
    const p = F.intro[passoIntro];
    if (p.botao) return;
    if (passoIntro < F.intro.length - 1) {
      passoIntro++;
      Som.tocar("toque");
      mostrarPassoIntro();
    }
  });
  // tocar no balão também avança
  $("#mascote").addEventListener("pointerdown", (e) => {
    if (telaAtual !== "intro" || e.target.closest("button")) return;
    $("#tela-intro").dispatchEvent(new PointerEvent("pointerdown", { bubbles: false }));
  });

  $("#pular-intro").addEventListener("click", () => {
    Som.tocar("toque");
    iniciarTutorial();
  });

  // ---------- animação de exemplo (bolinha pulando) ----------
  const DEMO_N = 8;
  const demoQuadros = [];
  function desenharDemo(ctx, i, w, h) {
    const s = w / 640;
    ctx.save();
    ctx.scale(s, s);
    // parede e chão
    const g = ctx.createLinearGradient(0, 0, 0, 360);
    g.addColorStop(0, "#ffe7a8");
    g.addColorStop(1, "#ffd27a");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 640, 360);
    ctx.fillStyle = "#c9875a";
    ctx.fillRect(0, 290, 640, 70);
    ctx.fillStyle = "#b07048";
    ctx.fillRect(0, 290, 640, 8);
    // quadrinho na parede
    ctx.fillStyle = "#3ec6e0";
    ctx.strokeStyle = "#1d1640";
    ctx.lineWidth = 6;
    ctx.fillRect(470, 50, 110, 80);
    ctx.strokeRect(470, 50, 110, 80);
    ctx.fillStyle = "#3ddc84";
    ctx.beginPath();
    ctx.moveTo(476, 124); ctx.lineTo(515, 80); ctx.lineTo(545, 110); ctx.lineTo(560, 95); ctx.lineTo(574, 124);
    ctx.fill();

    const t = i / DEMO_N;
    const alt = 1 - Math.pow(1 - 2 * t, 2); // 0 no chão, 1 no alto
    const r = 42;
    const chao = 290;
    let sx = 1, sy = 1;
    if (i === 0) { sx = 1.3; sy = 0.72; }
    else if (alt < 0.5) { sx = 0.9; sy = 1.12; }
    const y = chao - r * sy - alt * 200;
    const x = 300;
    // sombra
    ctx.fillStyle = `rgba(80,40,20,${0.35 - alt * 0.2})`;
    ctx.beginPath();
    ctx.ellipse(x, chao + 4, r * (1.2 - alt * 0.5), 9 * (1 - alt * 0.4), 0, 0, Math.PI * 2);
    ctx.fill();
    // bola
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(sx, sy);
    const gb = ctx.createRadialGradient(-14, -16, 4, 0, 0, r);
    gb.addColorStop(0, "#ff98a3");
    gb.addColorStop(1, "#e2283f");
    ctx.fillStyle = gb;
    ctx.strokeStyle = "#1d1640";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // olhinhos
    ctx.fillStyle = "#fff";
    [-13, 13].forEach((ox) => {
      ctx.beginPath();
      ctx.ellipse(ox, -6, 9, 11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });
    ctx.fillStyle = "#1d1640";
    [-11, 15].forEach((ox) => {
      ctx.beginPath();
      ctx.arc(ox, -4 + (alt < 0.5 ? 2 : -2), 4.5, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
    ctx.restore();
  }

  function prepararDemo() {
    const tira = $("#demo-tira");
    for (let i = 0; i < DEMO_N; i++) {
      const c = document.createElement("canvas");
      c.width = 320;
      c.height = 180;
      desenharDemo(c.getContext("2d"), i, 320, 180);
      demoQuadros.push(c);
      tira.appendChild(c);
    }
  }

  let demoRAF = null;
  let demoModo = null;
  function definirDemo(modo) {
    if (modo === demoModo) return;
    pararDemo();
    demoModo = modo || null;
    const demo = $("#demo");
    const tira = $("#demo-tira");
    const telaD = $("#demo-tela");
    demo.classList.toggle("escondido", !modo);
    if (!modo) return;
    tira.classList.toggle("escondido", modo !== "tira");
    telaD.classList.toggle("escondido", modo === "tira");

    if (modo === "tira") {
      [...tira.children].forEach((c, i) => {
        c.classList.remove("mostrar");
        setTimeout(() => {
          if (demoModo !== "tira") return;
          c.classList.add("mostrar");
          Som.tocar("pop");
        }, 150 + i * 170);
      });
      return;
    }
    const fps = modo === "devagar" ? 1.5 : 12;
    $("#demo-fps").textContent =
      modo === "devagar" ? "🐢 1 foto e meia por segundo..." : "🐇 12 fotos por segundo!";
    const ctx = $("#demo-canvas").getContext("2d");
    const t0 = performance.now();
    let ultimo = -1;
    const loop = (agora) => {
      const i = Math.floor((Math.max(0, agora - t0) / 1000) * fps) % DEMO_N;
      if (i !== ultimo) {
        ultimo = i;
        ctx.drawImage(demoQuadros[i], 0, 0, 640, 360);
        $("#demo-contador").textContent = `foto ${i + 1} de ${DEMO_N}`;
        if (modo === "devagar") Som.tocar("projetor");
      }
      demoRAF = requestAnimationFrame(loop);
    };
    demoRAF = requestAnimationFrame(loop);
  }
  function pararDemo() {
    cancelAnimationFrame(demoRAF);
    demoModo = null;
  }

  // ============ ESTÚDIO ============
  const telaEstudio = $("#tela-estudio");
  const palco = $("#palco");
  const ctxSombra = $("#sombra").getContext("2d");
  let modoTutorial = false;
  let dicas = {};
  let fotosNoEditor = 0;

  palco.style.setProperty("--opacidade-sombra", C.opacidadeSombra);

  function entrarEstudio() {
    pararDemo();
    pararCinema();
    mostrarTela("estudio");
    colocarMascote("canto", "estudio");
    Mascote.acenar(false);
    Som.tocar("whoosh");
  }

  function iniciarTutorial() {
    modoTutorial = true;
    telaEstudio.classList.add("modo-tutorial");
    telaEstudio.classList.remove("tutorial-fim");
    Quadros.limpar();
    Quadros.setSimples(true);
    entrarEstudio();
    Mascote.humor("normal");
    Mascote.falar(F.tutorial[0]);
    atualizarEstudio();
  }

  function iniciarEditor(limpar = true) {
    modoTutorial = false;
    pararPrevia();
    telaEstudio.classList.remove("modo-tutorial", "tutorial-fim");
    if (limpar) {
      Quadros.limpar();
      dicas = {};
      fotosNoEditor = 0;
    }
    Quadros.setSimples(false);
    entrarEstudio();
    Mascote.humor("feliz");
    Mascote.falar(limpar ? F.editorInicio : F.voltarEditar);
    atualizarEstudio();
  }

  $("#pular-tutorial").addEventListener("click", () => {
    Som.tocar("toque");
    iniciarEditor(true);
  });

  function atualizarEstudio() {
    const n = Quadros.lista.length;
    // sombra (onion skin)
    ctxSombra.clearRect(0, 0, 960, 540);
    const s = Quadros.sombra();
    if (s) ctxSombra.drawImage(s, 0, 0, 960, 540);
    $("#contador-quadros").textContent = `📷 ${n} / ${C.maxQuadros}`;
    $("#botao-assistir").disabled = n < 2;
    const fimTutorial = modoTutorial && n >= F.tutorialFotos;
    $("#botao-foto").disabled = Quadros.cheio || fimTutorial || !Camera.ok;
  }

  // ---------- tirar foto ----------
  let ultimaFoto = 0;
  function tirarFoto() {
    if (telaAtual !== "estudio") return;
    const agora = performance.now();
    if (agora - ultimaFoto < 350) return;
    if (modoTutorial && Quadros.lista.length >= F.tutorialFotos) return;
    if (Quadros.cheio) {
      Som.tocar("nao");
      Mascote.falar(fmt(F.limite, { n: C.maxQuadros }));
      return;
    }
    const c = Camera.capturar();
    if (!c) {
      Som.tocar("nao");
      return;
    }
    ultimaFoto = agora;
    const flash = $("#flash");
    flash.classList.remove("ativo");
    void flash.offsetWidth;
    flash.classList.add("ativo");
    Som.tocar("foto");
    setTimeout(() => Som.tocar("pop"), 140);
    Quadros.adicionar(c);
  }
  $("#botao-foto").addEventListener("click", tirarFoto);

  // botão físico / teclado (espaço ou enter tira foto)
  document.addEventListener("keydown", (e) => {
    if ((e.code === "Space" || e.code === "Enter" || e.code === "NumpadEnter") && !e.repeat) {
      e.preventDefault();
      if (telaAtual === "estudio") tirarFoto();
    }
  });

  $("#botao-sombra").addEventListener("click", () => {
    Som.tocar("toque");
    telaEstudio.classList.toggle("sem-sombra");
  });

  $("#botao-assistir").addEventListener("click", () => {
    if (Quadros.lista.length < 2) {
      Som.tocar("nao");
      Mascote.falar(F.poucasFotos);
      return;
    }
    Som.tocar("toque");
    iniciarCinema();
  });

  // ---------- reações da Íris aos quadros ----------
  let timerDesfazer = null;
  Quadros.aoMudar((tipo, d) => {
    atualizarEstudio();
    if (tipo !== "desfazer" && tipo !== "apagar") esconderDesfazer();
    if (telaAtual !== "estudio") return;

    if (modoTutorial) {
      if (tipo !== "add") return;
      const n = Quadros.lista.length;
      if (n < F.tutorialFotos) {
        Mascote.humor("feliz");
        Mascote.falar(F.tutorial[Math.min(n, F.tutorial.length - 1)]);
      } else {
        terminarTutorial();
      }
      return;
    }

    const n = Quadros.lista.length;
    if (tipo === "add") {
      fotosNoEditor++;
      if (Quadros.cheio) {
        Som.tocar("vitoria");
        Mascote.pular();
        Mascote.falar(fmt(F.limite, { n: C.maxQuadros }));
      } else if (n >= 3 && !dicas.sel) {
        dicas.sel = true;
        Mascote.falar(F.dicaSelecionar);
      } else if (n >= 6 && !dicas.arr) {
        dicas.arr = true;
        Mascote.falar(F.dicaArrastar);
      } else if (n >= 9 && !dicas.ass) {
        dicas.ass = true;
        Mascote.falar(F.dicaAssistir);
      } else if (fotosNoEditor % 4 === 0 && Math.random() < 0.6) {
        Mascote.humor("feliz");
        Mascote.pular();
        Mascote.falar(F.elogios[Math.floor(Math.random() * F.elogios.length)]);
      }
    } else if (tipo === "sel") {
      if (d.sel === -1) Mascote.falar(F.inserirNoComeco);
      else if (d.sel === n - 1) Mascote.falar(F.inserirNoFim);
      else Mascote.falar(fmt(F.inserirNoMeio, { n: d.sel + 1 }));
    } else if (tipo === "apagar") {
      mostrarDesfazer();
    } else if (tipo === "desfazer") {
      esconderDesfazer();
    }
  });

  function mostrarDesfazer() {
    $("#desfazer").classList.remove("escondido");
    clearTimeout(timerDesfazer);
    timerDesfazer = setTimeout(esconderDesfazer, 5000);
  }
  function esconderDesfazer() {
    clearTimeout(timerDesfazer);
    $("#desfazer").classList.add("escondido");
  }
  $("#desfazer button").addEventListener("click", () => {
    Quadros.desfazer();
    esconderDesfazer();
  });

  // ---------- fim do tutorial: mostra a animação no palco ----------
  let previaRAF = null;
  function terminarTutorial() {
    $("#botao-foto").disabled = true;
    telaEstudio.classList.add("tutorial-fim");
    setTimeout(() => {
      Som.tocar("vitoria");
      Mascote.humor("feliz");
      Mascote.pular();
      iniciarPrevia();
      Mascote.falar(F.tutorialFim, {
        botao: F.tutorialBotao,
        aoBotao: () => iniciarEditor(true),
      });
    }, 500);
  }

  function iniciarPrevia() {
    palco.classList.add("mostrando-previa");
    const ctx = $("#previa").getContext("2d");
    const t0 = performance.now();
    const loop = (agora) => {
      const l = Quadros.lista;
      if (l.length) {
        const i = Math.floor((Math.max(0, agora - t0) / 1000) * 6) % l.length;
        ctx.drawImage(l[i].img, 0, 0, 960, 540);
      }
      previaRAF = requestAnimationFrame(loop);
    };
    previaRAF = requestAnimationFrame(loop);
  }
  function pararPrevia() {
    cancelAnimationFrame(previaRAF);
    palco.classList.remove("mostrando-previa");
  }

  // ---------- câmera ----------
  Camera.aoMudar((ok) => {
    const av = $("#aviso-camera");
    av.textContent = F.semCamera;
    av.classList.toggle("escondido", ok);
    atualizarEstudio();
  });

  // ============ CINEMA ============
  const fpsInput = $("#fps");
  fpsInput.min = C.fpsMin;
  fpsInput.max = C.fpsMax;
  fpsInput.step = 1;
  fpsInput.value = C.fpsInicial;
  let fps = C.fpsInicial;
  let cinemaRAF = null;
  let pausado = false;
  let faixaFps = null;
  let contagemTimer = null;

  function iniciarCinema() {
    pararPrevia();
    mostrarTela("cinema");
    colocarMascote("canto", "cinema");
    Mascote.calar();
    Mascote.humor("feliz");
    Som.tocar("whoosh");
    pausado = false;
    atualizarBotaoPausa();
    faixaFps = null;
    atualizarRotuloFps();
    desenharCinema(0);
    contagem(() => {
      Som.tocar("claquete");
      Mascote.pular();
      comentarVelocidade(true);
      rodarCinema();
    });
  }

  function desenharCinema(i) {
    const l = Quadros.lista;
    if (!l.length) return;
    const ctx = $("#cinema-canvas").getContext("2d");
    ctx.drawImage(l[i % l.length].img, 0, 0, 960, 540);
    $("#cinema-barra").style.width = (((i % l.length) + 1) / l.length) * 100 + "%";
  }

  let quadroCinema = 0;
  function rodarCinema() {
    cancelAnimationFrame(cinemaRAF);
    let acumulado = 0;
    let anterior = performance.now();
    const loop = (agora) => {
      const dt = agora - anterior;
      anterior = agora;
      if (!pausado) {
        acumulado += dt;
        const passo = 1000 / fps;
        if (acumulado >= passo) {
          acumulado %= passo;
          quadroCinema = (quadroCinema + 1) % Quadros.lista.length;
          desenharCinema(quadroCinema);
          if (fps <= 8) Som.tocar("projetor");
        }
      }
      cinemaRAF = requestAnimationFrame(loop);
    };
    quadroCinema = 0;
    desenharCinema(0);
    cinemaRAF = requestAnimationFrame(loop);
  }

  function pararCinema() {
    cancelAnimationFrame(cinemaRAF);
    clearInterval(contagemTimer);
    $("#contagem").classList.add("escondido");
  }

  // contagem regressiva de filme antigo: 3, 2, 1
  function contagem(fim) {
    const el = $("#contagem");
    const ctx = $("#contagem-canvas").getContext("2d");
    el.classList.remove("escondido");
    let n = 3;
    const t0 = performance.now();
    const durNum = 600;
    Som.tocar("contagem");
    const desenhar = () => {
      const t = performance.now() - t0;
      const numAtual = 3 - Math.floor(t / durNum);
      if (numAtual < 1) {
        el.classList.add("escondido");
        clearInterval(contagemTimer);
        fim();
        return;
      }
      if (numAtual !== n) {
        n = numAtual;
        Som.tocar("contagem");
      }
      const frac = (t % durNum) / durNum;
      ctx.clearRect(0, 0, 400, 400);
      ctx.fillStyle = "#f2ecd9";
      ctx.beginPath();
      ctx.arc(200, 200, 190, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#c9bfa0";
      ctx.beginPath();
      ctx.moveTo(200, 200);
      ctx.arc(200, 200, 190, -Math.PI / 2, -Math.PI / 2 + frac * Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#1d1640";
      ctx.lineWidth = 8;
      [190, 150].forEach((r) => {
        ctx.beginPath();
        ctx.arc(200, 200, r, 0, Math.PI * 2);
        ctx.stroke();
      });
      ctx.beginPath();
      ctx.moveTo(0, 200); ctx.lineTo(400, 200);
      ctx.moveTo(200, 0); ctx.lineTo(200, 400);
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.fillStyle = "#1d1640";
      ctx.font = "700 200px Fredoka, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(String(n), 200, 214);
    };
    clearInterval(contagemTimer);
    contagemTimer = setInterval(desenhar, 1000 / 30);
    desenhar();
  }

  function atualizarRotuloFps() {
    $("#fps-rotulo").textContent = fps === 1 ? "1 foto por segundo" : `${fps} fotos por segundo`;
  }

  function comentarVelocidade(forcar) {
    const faixa = fps <= 3 ? "devagar" : fps <= 8 ? "medio" : "rapido";
    if (faixa === faixaFps && !forcar) return;
    faixaFps = faixa;
    const txt = { devagar: F.cinemaDevagar, medio: F.cinemaMedio, rapido: F.cinemaRapido }[faixa];
    Mascote.humor(faixa === "devagar" ? "normal" : faixa === "rapido" ? "surpresa" : "feliz");
    Mascote.falar(txt);
  }

  fpsInput.addEventListener("input", () => {
    const novo = Number(fpsInput.value);
    if (novo === fps) return;
    fps = novo;
    Som.tocar("tic", fps);
    atualizarRotuloFps();
    comentarVelocidade(false);
  });

  function atualizarBotaoPausa() {
    $("#botao-pausa").textContent = pausado ? "▶ Continuar" : "⏸ Pausar";
  }
  $("#botao-pausa").addEventListener("click", () => {
    Som.tocar("toque");
    pausado = !pausado;
    atualizarBotaoPausa();
  });

  $("#botao-editar").addEventListener("click", () => {
    Som.tocar("toque");
    iniciarEditor(false);
  });

  // janela de confirmação usada por "Filme novo" e "Terminar"
  let acaoConfirmar = null;
  function confirmar(texto, acao) {
    acaoConfirmar = acao;
    $("#novo-texto").textContent = texto;
    $("#janela-novo").classList.remove("escondido");
  }

  $("#botao-novo").addEventListener("click", () => {
    Som.tocar("toque");
    confirmar(F.novoFilmeConfirma, () => {
      Som.tocar("apagar");
      iniciarEditor(true);
    });
  });
  $("#botao-terminar").addEventListener("click", () => {
    Som.tocar("toque");
    confirmar(F.terminarConfirma, () => {
      Som.tocar("vitoria");
      iniciarEspera();
    });
  });
  $("#novo-nao").addEventListener("click", () => {
    Som.tocar("toque");
    $("#janela-novo").classList.add("escondido");
  });
  $("#novo-sim").addEventListener("click", () => {
    $("#janela-novo").classList.add("escondido");
    const acao = acaoConfirmar;
    acaoConfirmar = null;
    if (acao) acao();
  });

  // ============ INATIVIDADE ============
  let ultimaAtividade = performance.now();
  let avisoAberto = false;
  let avisoTimer = null;

  ["pointerdown", "keydown"].forEach((ev) =>
    document.addEventListener(ev, () => (ultimaAtividade = performance.now()), true)
  );

  setInterval(() => {
    if (telaAtual === "espera" || avisoAberto) return;
    if (performance.now() - ultimaAtividade > C.segundosInatividade * 1000) abrirAviso();
  }, 1000);

  function abrirAviso() {
    avisoAberto = true;
    const jan = $("#janela-ainda");
    $("#ainda-titulo").textContent = F.aindaAi;
    $("#ainda-sub").textContent = F.aindaAiSub;
    jan.classList.remove("escondido");
    Som.tocar("nao");
    let resta = C.segundosAviso;
    const anel = $("#anel-tempo");
    const total = 276.5;
    const atualizar = () => {
      $("#ainda-num").textContent = resta;
      anel.style.strokeDashoffset = total * (1 - resta / C.segundosAviso);
    };
    anel.style.transition = "none";
    atualizar();
    requestAnimationFrame(() => (anel.style.transition = ""));
    clearInterval(avisoTimer);
    avisoTimer = setInterval(() => {
      resta--;
      atualizar();
      if (resta <= 0) {
        fecharAviso();
        iniciarEspera();
      }
    }, 1000);
  }

  function fecharAviso() {
    avisoAberto = false;
    clearInterval(avisoTimer);
    $("#janela-ainda").classList.add("escondido");
  }

  $("#janela-ainda").addEventListener("pointerdown", (e) => {
    e.stopPropagation();
    Som.tocar("toque");
    fecharAviso();
  });

  function fecharJanelas() {
    fecharAviso();
    $("#janela-novo").classList.add("escondido");
    esconderDesfazer();
  }

  // ============ PROTEÇÕES DE QUIOSQUE ============
  ["contextmenu", "dragstart", "selectstart", "gesturestart", "dblclick"].forEach((ev) =>
    document.addEventListener(ev, (e) => e.preventDefault())
  );
  document.addEventListener(
    "wheel",
    (e) => {
      if (e.ctrlKey) e.preventDefault();
    },
    { passive: false }
  );
  document.addEventListener("keydown", (e) => {
    if (e.ctrlKey && ["+", "-", "=", "0"].includes(e.key)) e.preventDefault();
  });
  // qualquer toque destrava o áudio (navegadores exigem um gesto)
  document.addEventListener("pointerdown", () => Som.iniciar(), true);

  // ============ MODO LEVE ============
  (function () {
    const q = new URLSearchParams(location.search).get("leve");
    let leve = C.modoLeve;
    if (q === "1") leve = true;
    else if (q === "0") leve = false;
    else if (leve === "auto") {
      const mem = navigator.deviceMemory || 8;
      const cpus = navigator.hardwareConcurrency || 8;
      leve = mem <= 2 || cpus <= 4;
    }
    document.body.classList.toggle("leve", !!leve);
  })();

  // ============ INÍCIO ============
  $("#titulo-espera").textContent = F.espera.titulo;
  $("#convite-espera").textContent = F.espera.convite;
  Mascote.montar();
  Quadros.montar($("#fita"));
  prepararDemo();
  Camera.iniciar($("#video"));
  iniciarEspera();
})();
