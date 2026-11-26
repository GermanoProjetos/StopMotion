/* ============================================================
   FALAS DA ÍRIS — pode editar os textos à vontade
   Use *asteriscos* para destacar uma palavra.
   ============================================================ */
window.FALAS = {
  espera: {
    titulo: "Estúdio da Íris",
    convite: "Toque para fazer o seu filme!",
  },

  // Apresentação. "demo" mostra a animação de exemplo:
  //   "tira"   = as fotos paradas lado a lado
  //   "devagar" = passando uma por uma, devagar
  //   "rapido" = passando rápido (vira movimento!)
  intro: [
    { texto: "Oi! Eu sou a *Íris*, diretora de cinema! 🎬" },
    { texto: "E sabe o que mais? Eu sou um *olho*! É comigo que você enxerga o mundo." },
    { texto: "Olha só estas fotos. Cada uma está *paradinha*, né?", demo: "tira" },
    { texto: "Agora vou mostrar uma depois da outra... bem devagar...", demo: "devagar" },
    { texto: "E agora... *BEM RÁPIDO!*", demo: "rapido" },
    { texto: "A bolinha pulou! Mas eram só fotos paradas... Quem fez ela se mexer foi o seu *cérebro*! 🧠", demo: "rapido" },
    { texto: "Eu mando as fotos pro cérebro, e ele junta tudo e *imagina* o movimento que falta no meio.", demo: "rapido" },
    { texto: "Esse truque se chama *stop motion*. Muitos filmes de massinha são feitos assim!" },
    { texto: "Bora fazer um juntos? Luz... câmera...", botao: "AÇÃO! 🎬" },
  ],

  // Tutorial: a fala muda conforme o número de fotos já tiradas
  tutorial: [
    "Coloque o boneco no cenário e aperte o *botão vermelho* para tirar a primeira foto!",
    "Foto tirada! 📸 Agora mexa o boneco *só um pouquinho* e tire outra.",
    "Viu a imagem clarinha por cima? É a *foto anterior*! Ela ajuda a ver quanto você mexeu.",
    "Isso! Mexe mais um pouquinho e fotografa...",
    "Falta só *uma*! Mais um pouquinho...",
  ],
  tutorialFotos: 5, // quantas fotos no tutorial
  tutorialFim: "Olha só! Seu cérebro juntou as fotos e o boneco *se mexeu*! 🤩",
  tutorialBotao: "Agora quero fazer o MEU filme!",

  // Editor livre
  editorInicio: "Agora o filme é *seu*! Tire quantas fotos quiser. 🎥",
  dicaSelecionar: "Dica: toque numa fotinho lá embaixo para escolher *onde* a próxima foto vai entrar.",
  dicaArrastar: "Quer mudar a ordem? *Segure* uma fotinho e arraste!",
  dicaAssistir: "Quando terminar, aperte *▶ Assistir*!",
  inserirNoMeio: "A próxima foto vai entrar *depois* da foto {n}. A sombra mostra ela!",
  inserirNoFim: "A próxima foto vai para o *final* do filme.",
  inserirNoComeco: "A próxima foto vai entrar *no começo* do filme!",
  voltarEditar: "Pode mudar o que quiser: tirar mais fotos, apagar ou trocar a ordem! ✂️",
  poucasFotos: "Tire pelo menos *2 fotos* para assistir!",
  elogios: ["Ficou ótimo!", "Continua!", "Que cena!", "Isso aí!", "Uau!", "Muito bom!", "Mais uma!"],
  limite: "Uau, {n} fotos! O filme está completo. Aperte *▶ Assistir*!",
  apagou: "Foto apagada.",

  // Cinema (play). Comentário conforme a velocidade:
  cinemaDevagar: "Devagar assim, o cérebro vê *cada foto separada*. 🐢",
  cinemaMedio: "Agora o cérebro já *junta as fotos* e vê movimento!",
  cinemaRapido: "Rapidinho! O movimento fica *suave*, igual no cinema! 🐇",

  // Inatividade
  aindaAi: "Ainda está aí?",
  aindaAiSub: "Toque na tela para continuar",
  novoFilmeConfirma: "Começar um filme novo? Este vai ser apagado.",
  terminarConfirma: "Terminar e voltar para o início? Seu filme vai ser apagado.",

  semCamera: "Câmera não encontrada 😵 Chame alguém da equipe!",
};
