import os, re
from http.server import HTTPServer, SimpleHTTPRequestHandler

class RangeHandler(SimpleHTTPRequestHandler):
    def send_head(self):
        path = self.translate_path(self.path)
        if os.path.isdir(path):
            return super().send_head()
        if not os.path.exists(path):
            self.send_error(404)
            return None
        size = os.path.getsize(path)
        range_hdr = self.headers.get('Range')
        if range_hdr:
            m = re.match(r'bytes=(\d+)-(\d*)', range_hdr)
            if m:
                start = int(m.group(1))
                end = int(m.group(2)) if m.group(2) else size - 1
                self.send_response(206)
                self.send_header('Content-Type', self.guess_type(path))
                self.send_header('Accept-Ranges', 'bytes')
                self.send_header('Content-Range', f'bytes {start}-{end}/{size}')
                self.send_header('Content-Length', str(end - start + 1))
                self.end_headers()
                f = open(path, 'rb')
                f.seek(start)
                return f
        self.send_response(200)
        self.send_header('Content-Type', self.guess_type(path))
        self.send_header('Accept-Ranges', 'bytes')
        self.send_header('Content-Length', str(size))
        self.end_headers()
        return open(path, 'rb')

HTTPServer(('0.0.0.0', 8080), RangeHandler).serve_forever()
