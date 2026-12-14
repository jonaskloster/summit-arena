"""Liten lokal server for å se på siden. Støtter spoling i lydfilen (Range), som python -m http.server ikke gjør.
python3 server.py [port]"""
import http.server, functools, os, re, sys

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'site')

class Handler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Accept-Ranges', 'bytes'); self.send_header('Cache-Control', 'no-cache'); super().end_headers()

    def do_GET(self):
        m = re.fullmatch(r'bytes=(\d+)-(\d*)', self.headers.get('Range', '')); path = self.translate_path(self.path)
        if not m or not os.path.isfile(path): return super().do_GET()
        size = os.path.getsize(path); a = int(m[1]); b = min(int(m[2] or size - 1), size - 1)
        if a > b: self.send_response(416); self.send_header('Content-Range', f'bytes */{size}'); self.end_headers(); return
        self.send_response(206); self.send_header('Content-Type', self.guess_type(path)); self.send_header('Content-Range', f'bytes {a}-{b}/{size}'); self.send_header('Content-Length', str(b - a + 1)); self.end_headers()
        with open(path, 'rb') as f:
            f.seek(a); left = b - a + 1
            try:
                while left > 0 and (d := f.read(min(65536, left))): self.wfile.write(d); left -= len(d)
            except (BrokenPipeError, ConnectionResetError): pass

if __name__ == '__main__':
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 4220
    print(f'http://localhost:{port}'); http.server.ThreadingHTTPServer(('127.0.0.1', port), functools.partial(Handler, directory=ROOT)).serve_forever()
