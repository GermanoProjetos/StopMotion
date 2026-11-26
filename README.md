# Estúdio da Íris 👁️🎬

Brinquedo de stop motion da área dos **olhos** da exposição *Dentro do Cérebro*.
A Íris (um olho diretor de cinema) explica como o cérebro "cria" movimento juntando
fotos paradas, ensina a criança a animar e depois libera o estúdio para ela fazer o
próprio filme.

## Como ligar

```bash
./iniciar-quiosque.sh
```

Abre o Chromium em tela cheia (modo quiosque), já com a câmera liberada.
**Para sair do quiosque:** `Alt+F4`.

Para testar sem quiosque: `python3 -m http.server 8765` nesta pasta e abra
`http://localhost:8765` no navegador. (A câmera **não** funciona abrindo o
`index.html` direto pelo arquivo; precisa ser via `localhost`.)

## Fluxo

1. **Espera**: a Íris acena. Toque para começar.
2. **Apresentação**: a Íris explica o conceito com uma bolinha animada (fotos paradas, depois devagar, depois rápido).
3. **Tutorial**: a Íris guia as 5 primeiras fotos e mostra o resultado.
4. **Editor livre**: câmera ao vivo + sombra (onion skin) + fita de filme.
   - **Tocar** numa foto: seleciona; a próxima foto entra **depois** dela (a sombra mostra essa foto).
   - **⏮** no começo da fita: a próxima foto entra no início.
   - **Segurar** (ou puxar para cima) e arrastar: muda a ordem.
   - **Lixeira** na foto selecionada: apaga (com botão *Desfazer*).
5. **Cinema**: contagem 3-2-1, filme em loop, velocidade de 🐢 1 a 🐇 15 fotos/s, com a Íris comentando o que o cérebro faz em cada velocidade.
6. **Reset automático**: 2 min sem toque → "Ainda está aí?" → 15 s → volta à espera e **apaga tudo**.

Nenhuma foto é salva em disco: tudo fica só na memória e some no reset.

## O que dá para editar sem programar

| Arquivo | O quê |
|---|---|
| `js/falas.js` | Todos os textos da Íris. `*palavra*` deixa em destaque. |
| `js/config.js` | Máximo de fotos, velocidades, tempo de inatividade, opacidade da sombra, câmera, volume. |

**Escolher a câmera:** em `js/config.js`, coloque parte do nome dela em `camera.nomeContem`
(ex.: `"Logitech"`). Se a câmera estiver de cabeça para baixo ou espelhada, use `espelhar`.

**Botão físico:** as teclas **Espaço** e **Enter** também tiram foto, então um botão de
arcade USB configurado como uma dessas teclas funciona direto.

## Estrutura

```
index.html          telas
css/estilo.css      visual
js/config.js        configurações
js/falas.js         textos
js/som.js           efeitos sonoros (sintetizados, sem arquivos de áudio)
js/mascote.js       a Íris (SVG + piscar, olhar, falar)
js/camera.js        webcam (reconecta sozinha se cair)
js/quadros.js       fotos + fita de filme (selecionar, arrastar, apagar)
js/app.js           fluxo entre as telas
fontes/             fonte Fredoka (OFL), offline
```

Funciona 100% offline. Sem dependências e sem etapa de build.
