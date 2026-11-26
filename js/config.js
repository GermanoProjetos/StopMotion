/* ============================================================
   CONFIGURAÇÕES DO ESTÚDIO — pode editar à vontade
   ============================================================ */
window.CONFIG = {
  // Máximo de quadros (fotos) por animação
  maxQuadros: 60,

  // Velocidade da animação (quadros por segundo)
  fpsMin: 1,
  fpsMax: 15,
  fpsInicial: 6,

  // Segundos sem ninguém tocar na tela até perguntar "Ainda está aí?"
  segundosInatividade: 120,
  // Segundos do aviso "Ainda está aí?" antes de recomeçar tudo
  segundosAviso: 15,

  // Transparência da "sombra" (onion skin): 0 = invisível, 1 = opaca
  opacidadeSombra: 0.4,

  // Câmera
  camera: {
    // Parte do nome da câmera a usar (ex.: "Logitech"). Vazio = primeira encontrada
    nomeContem: "",
    largura: 1280,
    altura: 720,
    espelhar: false,
  },

  // Resolução em que cada quadro é guardado (proporção 16:9)
  quadroLargura: 960,
  quadroAltura: 540,

  // Volume geral dos efeitos sonoros (0 a 1)
  volume: 0.6,

  // Modo leve: desliga enfeites para tablets/computadores fracos.
  //   "auto" = liga sozinho em aparelhos com pouca memória/processador
  //   true / false = força ligado / desligado
  // Também dá para testar pelo endereço: ...index.html?leve=1 (ou ?leve=0)
  modoLeve: "auto",

  // Velocidade do texto dos balões (milissegundos por letra)
  msPorLetra: 28,
};
