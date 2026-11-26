/* ============================================================
   CÂMERA — abre a webcam, reconecta sozinha e captura quadros
   ============================================================ */
(function () {
  let video = null;
  let stream = null;
  let ok = false;
  let tentando = false;
  const ouvintes = [];

  function avisar() {
    ouvintes.forEach((fn) => fn(ok));
  }

  async function escolherDispositivo() {
    const nome = (CONFIG.camera.nomeContem || "").toLowerCase();
    if (!nome || !navigator.mediaDevices.enumerateDevices) return undefined;
    const devs = await navigator.mediaDevices.enumerateDevices();
    const cam = devs.find((d) => d.kind === "videoinput" && d.label.toLowerCase().includes(nome));
    return cam ? cam.deviceId : undefined;
  }

  async function abrir() {
    if (tentando) return;
    tentando = true;
    try {
      parar();
      const deviceId = await escolherDispositivo();
      const video_c = {
        width: { ideal: CONFIG.camera.largura },
        height: { ideal: CONFIG.camera.altura },
      };
      if (deviceId) video_c.deviceId = { exact: deviceId };
      stream = await navigator.mediaDevices.getUserMedia({ video: video_c, audio: false });

      // Na primeira vez os nomes das câmeras só aparecem depois da permissão
      if (!deviceId && CONFIG.camera.nomeContem) {
        const id2 = await escolherDispositivo();
        const atual = stream.getVideoTracks()[0].getSettings().deviceId;
        if (id2 && id2 !== atual) {
          parar();
          stream = await navigator.mediaDevices.getUserMedia({
            video: { ...video_c, deviceId: { exact: id2 } },
            audio: false,
          });
        }
      }

      video.srcObject = stream;
      await video.play().catch(() => {});
      stream.getVideoTracks().forEach((t) => (t.onended = falhou));
      ok = true;
      avisar();
    } catch (e) {
      console.warn("Câmera:", e);
      falhou();
    } finally {
      tentando = false;
    }
  }

  function falhou() {
    ok = false;
    avisar();
    setTimeout(abrir, 3000);
  }

  function parar() {
    if (stream) stream.getTracks().forEach((t) => t.stop());
    stream = null;
  }

  // Desenha o vídeo "cobrindo" um canvas 16:9 (corta as sobras)
  function desenharCover(ctx, w, h) {
    const vw = video.videoWidth;
    const vh = video.videoHeight;
    if (!vw || !vh) return false;
    const escala = Math.max(w / vw, h / vh);
    const sw = w / escala;
    const sh = h / escala;
    const sx = (vw - sw) / 2;
    const sy = (vh - sh) / 2;
    ctx.save();
    if (CONFIG.camera.espelhar) {
      ctx.translate(w, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(video, sx, sy, sw, sh, 0, 0, w, h);
    ctx.restore();
    return true;
  }

  function capturar() {
    if (!ok) return null;
    const c = document.createElement("canvas");
    c.width = CONFIG.quadroLargura;
    c.height = CONFIG.quadroAltura;
    const ctx = c.getContext("2d");
    if (!desenharCover(ctx, c.width, c.height)) return null;
    return c;
  }

  // Se a câmera "congelar" (sem novos quadros), reabre
  let ultimoTempo = -1;
  let parado = 0;
  setInterval(() => {
    if (!ok || !video) return;
    if (video.currentTime === ultimoTempo) {
      parado++;
      if (parado >= 3) {
        parado = 0;
        falhou();
      }
    } else parado = 0;
    ultimoTempo = video.currentTime;
  }, 2000);

  if (navigator.mediaDevices && navigator.mediaDevices.addEventListener) {
    navigator.mediaDevices.addEventListener("devicechange", () => {
      if (!ok) abrir();
    });
  }

  window.Camera = {
    iniciar(el) {
      video = el;
      video.muted = true;
      video.playsInline = true;
      if (CONFIG.camera.espelhar) video.classList.add("espelhado");
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        console.error("Este navegador não permite usar a câmera aqui (precisa de http://localhost).");
        ok = false;
        avisar();
        return;
      }
      abrir();
    },
    capturar,
    aoMudar(fn) {
      ouvintes.push(fn);
    },
    get ok() {
      return ok;
    },
  };
})();
