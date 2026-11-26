/* ============================================================
   EFEITOS SONOROS — sintetizados com Web Audio (sem arquivos)
   ============================================================ */
(function () {
  let ctx = null;
  let mestre = null;
  let ruidoBuf = null;

  function iniciar() {
    if (ctx) {
      if (ctx.state === "suspended") ctx.resume();
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    mestre = ctx.createGain();
    mestre.gain.value = CONFIG.volume;
    // compressor suave para nada estourar
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -12;
    comp.ratio.value = 4;
    mestre.connect(comp).connect(ctx.destination);

    ruidoBuf = ctx.createBuffer(1, ctx.sampleRate * 1, ctx.sampleRate);
    const d = ruidoBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }

  function pronto() {
    return ctx && ctx.state === "running";
  }

  // --- blocos básicos ---
  function tom({ tipo = "sine", f0 = 440, f1 = null, ini = 0, dur = 0.15, vol = 0.3, ataque = 0.005 }) {
    const t = ctx.currentTime + ini;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = tipo;
    o.frequency.setValueAtTime(f0, t);
    if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + ataque);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(mestre);
    o.start(t);
    o.stop(t + dur + 0.02);
  }

  function ruido({ ini = 0, dur = 0.1, vol = 0.3, filtro = "bandpass", f0 = 2000, f1 = null, q = 1 }) {
    const t = ctx.currentTime + ini;
    const s = ctx.createBufferSource();
    s.buffer = ruidoBuf;
    const fl = ctx.createBiquadFilter();
    fl.type = filtro;
    fl.Q.value = q;
    fl.frequency.setValueAtTime(f0, t);
    if (f1) fl.frequency.exponentialRampToValueAtTime(f1, t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(fl).connect(g).connect(mestre);
    s.start(t, Math.random() * 0.5);
    s.stop(t + dur + 0.02);
  }

  // --- efeitos ---
  const efeitos = {
    // toque genérico em botão
    toque() {
      tom({ tipo: "triangle", f0: 900, f1: 1300, dur: 0.07, vol: 0.18 });
    },
    // obturador de câmera: clique-claque
    foto() {
      ruido({ dur: 0.035, vol: 0.6, filtro: "highpass", f0: 3000 });
      tom({ tipo: "square", f0: 180, f1: 90, dur: 0.04, vol: 0.12 });
      ruido({ ini: 0.09, dur: 0.05, vol: 0.45, filtro: "bandpass", f0: 1800, q: 2 });
      tom({ ini: 0.09, tipo: "square", f0: 140, f1: 70, dur: 0.05, vol: 0.1 });
    },
    // quadro entrando na fita
    pop() {
      tom({ tipo: "sine", f0: 300, f1: 900, dur: 0.12, vol: 0.3 });
    },
    // pegar um quadro para arrastar
    pegar() {
      tom({ tipo: "sine", f0: 500, f1: 750, dur: 0.08, vol: 0.22 });
    },
    // soltar o quadro
    soltar() {
      tom({ tipo: "sine", f0: 750, f1: 420, dur: 0.1, vol: 0.25 });
      ruido({ dur: 0.05, vol: 0.12, filtro: "lowpass", f0: 900 });
    },
    // quadro passando por cima de outro ao arrastar
    passo() {
      tom({ tipo: "triangle", f0: 1400, dur: 0.03, vol: 0.08 });
    },
    // apagar quadro
    apagar() {
      ruido({ dur: 0.25, vol: 0.25, filtro: "bandpass", f0: 3000, f1: 300, q: 3 });
      tom({ tipo: "sine", f0: 600, f1: 150, dur: 0.22, vol: 0.2 });
    },
    desfazer() {
      tom({ tipo: "sine", f0: 300, f1: 800, dur: 0.15, vol: 0.25 });
    },
    // whoosh de transição de tela
    whoosh() {
      ruido({ dur: 0.45, vol: 0.28, filtro: "bandpass", f0: 400, f1: 4000, q: 1.5 });
    },
    // "blip" da fala da Íris (uma letra)
    blip() {
      const base = 520 + Math.random() * 180;
      tom({ tipo: "sine", f0: base, f1: base * 1.15, dur: 0.045, vol: 0.09 });
    },
    // tic do slider de velocidade
    tic(n = 0) {
      tom({ tipo: "triangle", f0: 600 + n * 45, dur: 0.04, vol: 0.12 });
    },
    // contagem do filme (3, 2, 1)
    contagem() {
      tom({ tipo: "square", f0: 880, dur: 0.08, vol: 0.1 });
    },
    // claquete!
    claquete() {
      ruido({ dur: 0.06, vol: 0.7, filtro: "highpass", f0: 1500 });
      tom({ tipo: "square", f0: 220, f1: 60, dur: 0.06, vol: 0.2 });
    },
    // fanfarra de conquista
    vitoria() {
      const notas = [523.25, 659.25, 783.99, 1046.5];
      notas.forEach((f, i) => tom({ tipo: "triangle", f0: f, ini: i * 0.09, dur: 0.25, vol: 0.2 }));
      tom({ tipo: "sine", f0: 1046.5, ini: 0.36, dur: 0.5, vol: 0.15 });
    },
    // erro / não pode
    nao() {
      tom({ tipo: "square", f0: 220, dur: 0.1, vol: 0.1 });
      tom({ tipo: "square", f0: 180, ini: 0.11, dur: 0.14, vol: 0.1 });
    },
    // projetor de cinema rodando (um clique por quadro)
    projetor() {
      ruido({ dur: 0.02, vol: 0.06, filtro: "bandpass", f0: 2500, q: 4 });
    },
  };

  window.Som = {
    iniciar,
    tocar(nome, ...args) {
      if (!pronto() || !efeitos[nome]) return;
      try {
        efeitos[nome](...args);
      } catch (e) {
        /* som nunca deve quebrar o app */
      }
    },
  };
})();
