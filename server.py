"""Loopback-only static game server with paper 404 and root containment."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import sys
import webbrowser
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parent

class GameHandler(SimpleHTTPRequestHandler):
    extensions_map = {**SimpleHTTPRequestHandler.extensions_map, '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.woff': 'font/woff', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.webp': 'image/webp'}

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def translate_path(self, path):
        decoded = unquote(urlsplit(path).path)
        if '\x00' in decoded or '\\' in decoded or '..' in decoded.split('/'):
            return str(ROOT / '__unavailable_path__')
        target = (ROOT / decoded.lstrip('/')).resolve()
        try:
            target.relative_to(ROOT)
        except ValueError:
            return str(ROOT / '__unavailable_path__')
        return str(target)

    def send_error(self, code, message=None, explain=None):
        page = ROOT / '404.html'
        if code != 404 or not page.is_file():
            return super().send_error(code, message, explain)
        data = page.read_bytes()
        self.send_response(404)
        self.send_header('Content-Type', 'text/html; charset=utf-8')
        self.send_header('Content-Length', str(len(data)))
        self.send_header('Cache-Control', 'no-store')
        self.end_headers()
        if self.command != 'HEAD':
            self.wfile.write(data)

if __name__ == '__main__':
    try:
        with ThreadingHTTPServer(('127.0.0.1', 8765), GameHandler) as server:
            if '--no-browser' not in sys.argv:
                webbrowser.open('http://localhost:8765/index.html')
            server.serve_forever()
    except KeyboardInterrupt:
        pass
