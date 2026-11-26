#!/usr/bin/env bash
# ============================================================
#  Liga o Estúdio da Íris em modo quiosque (tela cheia).
#  Para sair do quiosque: Alt+F4
# ============================================================
cd "$(dirname "$0")" || exit 1
PORTA=8765

# servidor local (a câmera só funciona em http://localhost)
if ! curl -s "http://localhost:$PORTA" >/dev/null 2>&1; then
  python3 -m http.server "$PORTA" --bind 127.0.0.1 >/dev/null 2>&1 &
  sleep 1
fi

NAVEGADOR=$(command -v chromium || command -v chromium-browser || command -v google-chrome)
PERFIL="$HOME/.config/estudio-iris-quiosque"

exec "$NAVEGADOR" \
  --kiosk "http://localhost:$PORTA/index.html" \
  --user-data-dir="$PERFIL" \
  --use-fake-ui-for-media-stream \
  --autoplay-policy=no-user-gesture-required \
  --noerrdialogs \
  --disable-infobars \
  --disable-session-crashed-bubble \
  --disable-features=TranslateUI,Translate \
  --disable-pinch \
  --overscroll-history-navigation=0 \
  --no-first-run \
  --check-for-update-interval=31536000
