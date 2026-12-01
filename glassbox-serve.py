"""GlassBox's local server: the standard library's file server plus a few headers.

`python3 -m http.server` sends Last-Modified and no Cache-Control, so a browser applies heuristic
freshness and can keep showing yesterday's GlassBox.html for hours after an update (measured on
27 Sep 2026: a tab ran a build two versions old while the server had the new file). `no-cache`
makes every load revalidate — a 304 when nothing changed, so it costs nothing.

Pass 50: /linux is the same app, cross-origin isolated (COOP same-origin + COEP credentialless), so Linux can run on several
cores there — as vercel.json does for the hosted site. And single byte ranges are answered (206), because unkernel reads its
disk image with Range requests and the standard server ignores them, which stopped Linux from starting on 127.0.0.1.

Usage: python3 glassbox-serve.py [port] [directory]   (binds 127.0.0.1 only)"""
import http.server, sys, functools, os, re

class Handler(http.server.SimpleHTTPRequestHandler):
    def route(self):
        self.isolated = self.path.split('?')[0].split('#')[0] in ('/linux', '/linux/')
        if self.isolated:
            self.path = '/index.html' if os.path.exists(os.path.join(self.directory, 'index.html')) else '/GlassBox.html'
    def do_HEAD(self):
        self.route()
        super().do_HEAD()
    def do_GET(self):
        self.route()
        m = re.fullmatch(r'bytes=(\d*)-(\d*)', self.headers.get('Range', '').strip())
        path = self.translate_path(self.path)
        if not m or not os.path.isfile(path) or (m.group(1) == '' and m.group(2) == ''):
            return super().do_GET()
        size = os.path.getsize(path)
        if m.group(1) == '':
            start, end = max(0, size - int(m.group(2))), size - 1
        else:
            start, end = int(m.group(1)), min(size - 1, int(m.group(2)) if m.group(2) else size - 1)
        if start >= size or start > end:
            self.send_response(416)
            self.send_header('Content-Range', 'bytes */%d' % size)
            self.send_header('Content-Length', '0')
            return self.end_headers()
        self.send_response(206)
        self.send_header('Content-Type', self.guess_type(path))
        self.send_header('Content-Range', 'bytes %d-%d/%d' % (start, end, size))
        self.send_header('Content-Length', str(end - start + 1))
        self.send_header('Accept-Ranges', 'bytes')
        self.end_headers()
        with open(path, 'rb') as f:
            f.seek(start)
            left = end - start + 1
            while left > 0:
                chunk = f.read(min(1 << 20, left))
                if not chunk:
                    break
                self.wfile.write(chunk)
                left -= len(chunk)
    def end_headers(self):
        self.send_header('Cache-Control', 'no-cache')
        self.send_header('Accept-Ranges', 'bytes')
        if getattr(self, 'isolated', False):
            self.send_header('Cross-Origin-Opener-Policy', 'same-origin')
            self.send_header('Cross-Origin-Embedder-Policy', 'credentialless')
        super().end_headers()
    def log_message(self, *args):
        pass

if __name__ == '__main__':
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8765
    directory = sys.argv[2] if len(sys.argv) > 2 else '.'
    handler = functools.partial(Handler, directory=directory)
    http.server.ThreadingHTTPServer(('127.0.0.1', port), handler).serve_forever()
