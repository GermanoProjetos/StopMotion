#!/usr/bin/env python3
"""Servidor local do Estúdio da Íris.
Igual ao `python3 -m http.server`, mas manda o navegador NÃO guardar cache,
assim qualquer alteração nos arquivos aparece na hora.
Uso: python3 servidor.py [porta]
"""
import http.server
import os
import socketserver
import sys

PORTA = int(sys.argv[1]) if len(sys.argv) > 1 else 8765
os.chdir(os.path.dirname(os.path.abspath(__file__)))


class SemCache(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store, must-revalidate")
        self.send_header("Expires", "0")
        super().end_headers()

    def log_message(self, *args):
        pass


class Servidor(socketserver.ThreadingMixIn, http.server.HTTPServer):
    daemon_threads = True
    allow_reuse_address = True


Servidor(("127.0.0.1", PORTA), SemCache).serve_forever()
