#!/bin/bash
# GlassBox terminal host: one command, one thing to paste.
#
#   bash cloud/start-terminal.sh             on this machine, or in a Codespace (the port is made public for you)
#   bash cloud/start-terminal.sh --tunnel    also open a free Cloudflare quick tunnel, so an https page can reach it
#
# It starts cloud/pfterm.py (Python 3.8+, nothing to install) and prints a CONNECT CODE. In GlassBox:
# Terminal → Your own host → paste the code → Connect with code. The code holds the address and the token, so treat it
# like a password: whoever has it can use this terminal.
#
#   GLASSBOX_TERM_PORT   port (default 8080)        GLASSBOX_TERM_ROOT   folder the terminal opens in (default: here)
# The token is generated once and kept in ~/.glassbox/term-token (0600); delete that file to change it.
set -eu
DIR="$(cd "$(dirname "$0")" && pwd)"
PFTERM="$DIR/pfterm.py"; [ -f "$PFTERM" ] || PFTERM=/opt/glassbox/cloud/pfterm.py
[ -f "$PFTERM" ] || { echo "pfterm.py not found next to this script"; exit 1; }
command -v python3 >/dev/null 2>&1 || { echo "python3 is needed (3.8 or newer)"; exit 1; }
PORT="${GLASSBOX_TERM_PORT:-8080}"; ROOT="${GLASSBOX_TERM_ROOT:-$PWD}"
mkdir -p "$HOME/.glassbox"; TF="$HOME/.glassbox/term-token"
if [ ! -s "$TF" ]; then ( umask 077; python3 -c 'import secrets; print(secrets.token_urlsafe(24))' > "$TF" ); fi
PFTERM_TOKEN="$(cat "$TF")"; export PFTERM_TOKEN
LOG="${TMPDIR:-/tmp}/glassbox-terminal.log"
code() { python3 -c 'import sys, os, json, base64
print("gbt1." + base64.urlsafe_b64encode(json.dumps({"u": sys.argv[1], "t": os.environ["PFTERM_TOKEN"]}).encode()).decode().rstrip("="))' "$1"; }
show() {
  echo "────────────────────────────────────────────────────────"
  echo " GlassBox terminal host"
  echo " address      : $1"
  echo " connect code : $(code "$1")"
  [ -n "${2:-}" ] && echo " note         : $2"
  echo " Paste the code in GlassBox → Terminal → Your own host. Keep it private."
  echo " Shared session: run  tmux attach -t glassbox  here to see the same shell."
  echo "────────────────────────────────────────────────────────"
}
wait_up() { for _ in $(seq 1 40); do python3 -c "import urllib.request,sys; urllib.request.urlopen('http://127.0.0.1:$PORT/health', timeout=1)" >/dev/null 2>&1 && return 0; sleep 0.25; done; return 1; }

if [ -n "${CODESPACE_NAME:-}" ]; then
  pkill -f "pfterm.py --port $PORT" 2>/dev/null || true
  nohup python3 "$PFTERM" --port "$PORT" --root "$ROOT" > "$LOG" 2>&1 &
  wait_up || { echo "the terminal host did not start — see $LOG"; exit 1; }
  if gh codespace ports visibility "${PORT}:public" -c "$CODESPACE_NAME" >/dev/null 2>&1; then NOTE=""; else NOTE="make port $PORT public: Ports panel → right-click $PORT → Port Visibility → Public"; fi
  show "https://${CODESPACE_NAME}-${PORT}.${GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN:-app.github.dev}" "$NOTE"
  exit 0
fi

if [ "${1:-}" = "--tunnel" ]; then
  command -v cloudflared >/dev/null 2>&1 || { echo "cloudflared is not installed (brew install cloudflared, or see developers.cloudflare.com)"; exit 1; }
  python3 "$PFTERM" --port "$PORT" --root "$ROOT" > "$LOG" 2>&1 &
  PF=$!; trap 'kill $PF 2>/dev/null; kill ${CF:-0} 2>/dev/null' EXIT INT TERM
  wait_up || { echo "the terminal host did not start — see $LOG"; exit 1; }
  CFLOG="${TMPDIR:-/tmp}/glassbox-terminal-tunnel.log"; : > "$CFLOG"
  cloudflared tunnel --url "http://127.0.0.1:$PORT" > "$CFLOG" 2>&1 &
  CF=$!; URL=""
  for _ in $(seq 1 60); do URL="$(grep -o 'https://[a-z0-9-]*\.trycloudflare\.com' "$CFLOG" | head -1)"; [ -n "$URL" ] && break; sleep 0.5; done
  [ -n "$URL" ] || { echo "the tunnel did not come up — see $CFLOG"; exit 1; }
  show "$URL" "public for as long as this runs (Ctrl-C stops both)"
  wait $PF
  exit 0
fi

show "http://127.0.0.1:$PORT" "this machine only; add --tunnel to reach it from the hosted site or a phone"
exec python3 "$PFTERM" --port "$PORT" --root "$ROOT"
