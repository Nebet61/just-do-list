"""Make the Windows app page from the web version of Just-do list.

Usage: python scripts/sync-from-artifact.py path/to/web/index.html

Swaps the Google Fonts links for the bundled fonts, drops the web-only
manifest tag, adds a Content-Security-Policy and loads the Neutralino
client plus store.js (the file storage) before the app script.
"""
import re
import sys
from pathlib import Path

out = Path(sys.argv[1]).read_text(encoding="utf-8")

out = re.sub(r'\s*<link rel="preconnect"[^>]*>', "", out)
out = re.sub(r'<link rel="stylesheet" href="https://fonts\.googleapis\.com[^"]*">',
             '<link rel="stylesheet" href="/fonts/fonts.css">', out)
out = re.sub(r'\s*<script type="application/json" id="claude-artifacts-manifest">.*?</script>', "", out)
csp = ("<meta http-equiv=\"Content-Security-Policy\" content=\"default-src 'self'; "
       "script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; font-src 'self'; "
       "img-src 'self' data:; connect-src 'self' ws://localhost:* ws://127.0.0.1:*\">")
out = out.replace('<meta charset="utf-8">', '<meta charset="utf-8">\n' + csp, 1)

# The app is the last inline <script>; load the runtime and storage just before it.
idx = out.rfind("<script>")
assert idx > 0
# The Neutralino server prepends the NL_* globals (including the one-time token) to
# the client library itself, so don't request /__neutralino_globals.js separately:
# that would use up the token before neutralino.js loads.
loader = '<script src="/js/neutralino.js"></script>\n<script src="/js/store.js"></script>\n'
out = out[:idx] + loader + out[idx:]

assert "fonts.googleapis" not in out and "claude-artifacts-manifest" not in out
dest = Path(__file__).resolve().parent.parent / "resources" / "index.html"
dest.write_text(out, encoding="utf-8")
print("wrote", dest)
