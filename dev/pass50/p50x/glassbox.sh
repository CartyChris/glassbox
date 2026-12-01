#!/bin/sh
# glassbox — GlassBox Jet from this shell (http://glassbox is answered by the GlassBox page). `glassbox help` lists it all.
H="${GLASSBOX:-http://glassbox}"
T=$(mktemp 2>/dev/null || echo "/tmp/glassbox.$$")
trap 'rm -f "$T"' EXIT
trap 'rm -f "$T"; exit 130' INT TERM
# req METHOD PATH [BODYFILE [TYPE]]: the reply streams to stdout; an HTTP error exits non-zero with the server's message
req() {
  if curl --version 2>/dev/null | grep -q libcurl; then
    F=-f; curl --help all 2>/dev/null | grep -q fail-with-body && F=--fail-with-body
    curl -sSN $F -X "$1" -H "content-type: ${4:-application/json}" ${3:+--data-binary "@$3"} "$H$2"; rc=$?
    [ $rc -eq 7 ] && echo "glassbox: nothing answers at $H — is GlassBox still open, with Linux running?" >&2
    [ $rc -ne 0 ] && [ $rc -ne 7 ] && echo >&2
    return $rc
  elif wget --help 2>&1 | grep -q post-file; then
    wget -qO- --header="content-type: ${4:-application/json}" ${3:+--post-file="$3"} "$H$2" || { echo "glassbox: the request failed (try: glassbox status)" >&2; return 1; }
  else
    node -e 'const[m,u,f,t]=process.argv.slice(1);fetch(u,{method:m,headers:{"content-type":t},body:f?require("fs").readFileSync(f):undefined}).then(async r=>{for await(const c of r.body)process.stdout.write(c);process.exitCode=r.ok?0:22}).catch(e=>{console.error("glassbox: "+e.message);process.exitCode=7})' "$1" "$H$2" "$3" "${4:-application/json}"
  fi
}
enc() { printf %s "$1" | sed 's/%/%25/g; s/ /%20/g; s/&/%26/g; s/#/%23/g; s/?/%3F/g; s/+/%2B/g'; }
list() { if [ "$2" = "--json" ]; then req GET "$1"; else req GET "$1?fmt=text"; fi; }
cmd="$1"; [ $# -gt 0 ] && shift
case "$cmd" in
  ""|help|-h|--help) req GET /api/help ;;
  status) req GET /api/status ;;
  models) list /v1/models "$1" ;;
  tabs) list /api/tabs "$1" ;;
  tools) list /api/tools "$1" ;;
  files) list /api/files "$1" ;;
  skills) list /api/skills "$1" ;;
  open) [ -n "$1" ] || { echo "usage: glassbox open <section>   (glassbox tabs lists them)" >&2; exit 2; }
    printf '{"tab":"%s"}' "$1" > "$T"; req POST /api/open "$T" ;;
  ask) M=""
    while [ $# -gt 0 ]; do case "$1" in -m|--model) M="$2"; shift 2 ;; --) shift; break ;; *) break ;; esac; done
    { printf %s "$*"; if [ ! -t 0 ]; then [ -n "$*" ] && printf '\n\n'; cat; fi; } > "$T"
    req POST "/api/ask?stream=1&model=$(enc "$M")" "$T" text/plain ;;
  chat) M=""; [ "$1" = "-m" ] || [ "$1" = "--model" ] && { M="$2"; shift 2; }
    S="chat-$$-$(date +%s)"
    echo "GlassBox chat${M:+ with $M} — type a message; an empty line or /exit leaves." >&2
    while printf '› ' >&2 && IFS= read -r L; do
      case "$L" in ""|/exit|/quit) break ;; esac
      printf %s "$L" > "$T"; req POST "/api/ask?stream=1&session=$S&model=$(enc "$M")" "$T" text/plain
    done ;;
  tool) [ -n "$1" ] || { echo "usage: glassbox tool <name> '{\"arg\":\"value\"}'   (glassbox tools lists them)" >&2; exit 2; }
    printf '{"name":"%s","args":%s}' "$1" "${2:-"{}"}" > "$T"; req POST /api/tool "$T" ;;
  get) [ -n "$1" ] || { echo "usage: glassbox get <path>" >&2; exit 2; }
    req GET "/api/file?path=$(enc "$1")" ;;
  put) [ -n "$1" ] || { echo "usage: glassbox put <path> [file]   (or pipe the content in)" >&2; exit 2; }
    cat "${2:--}" > "$T" || exit 1; req POST "/api/file?path=$(enc "$1")" "$T" text/plain ;;
  *) echo "glassbox: no command '$cmd' — try: glassbox help" >&2; exit 2 ;;
esac
