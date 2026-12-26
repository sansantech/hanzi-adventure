"""Serves the game locally and tells the browser never to reuse old files."""
import functools
import sys
import webbrowser
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

PORT = 8000
URL = f"http://127.0.0.1:{PORT}/"


class Handler(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()


game = Path(__file__).resolve().parent / "dist"
try:
    server = ThreadingHTTPServer(("127.0.0.1", PORT), functools.partial(Handler, directory=str(game)))
except OSError:
    sys.exit(f"Port {PORT} is busy. Close the program using it, then try again.")

# A new address each time skips a page the browser saved before no-store was sent.
webbrowser.open(f"{URL}?v={int((game / 'index.html').stat().st_mtime)}")
print(f"Playing at {URL}  Press Ctrl-C to stop.")
try:
    server.serve_forever()
except KeyboardInterrupt:
    print("\nBye!")
