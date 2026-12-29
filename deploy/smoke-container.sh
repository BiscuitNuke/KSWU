#!/usr/bin/env bash
set -euo pipefail

image=${1:-kswu-check}
name=kswu-check-${GITHUB_RUN_ID:-local}-${GITHUB_RUN_ATTEMPT:-1}
cleanup() {
    local status=$?
    set +e
    if [ "$status" -ne 0 ]; then
        echo "Container smoke test failed (exit $status). Container state:"
        docker inspect --format '{{json .State}}' "$name"
        echo 'Container logs:'
        docker logs "$name"
    fi
    docker rm -f "$name" >/dev/null
    exit "$status"
}
trap cleanup EXIT
docker run -d --name "$name" --read-only --tmpfs /tmp:rw,size=32m,mode=1777 --cap-drop ALL --security-opt no-new-privileges --pids-limit 100 --memory 128m -p 127.0.0.1:8088:8080 "$image"

origin=http://127.0.0.1:8088
ready=false
# A newly published Docker port can accept and reset connections before nginx
# listens. Retry all startup failures, including curl exit 56, for at most 44s.
for attempt in {1..15}; do
    if curl --fail --silent --show-error --connect-timeout 1 --max-time 2 "$origin/healthz" >/dev/null; then
        ready=true
        break
    fi
    if [ "$(docker inspect --format '{{.State.Running}}' "$name")" != true ]; then
        echo 'Container exited before becoming ready.' >&2
        break
    fi
    if [ "$attempt" -lt 15 ]; then sleep 1; fi
done
if [ "$ready" != true ]; then
    echo 'Container did not become ready within the startup retry window.' >&2
    exit 1
fi

request_limits=(--connect-timeout 2 --max-time 5)
# The image has the site as it was built, and not a page of nginx. A 200 alone does not show that.
site=$(mktemp -d)
docker cp "$name:/usr/share/nginx/html/." "$site"
other=$(diff -rq out "$site" | grep -v ': 50x\.html$' || true)
if [ -n "$other" ]; then echo "the image does not have the pages that were built: $other" >&2; exit 1; fi
rm -rf "$site"
curl "${request_limits[@]}" --fail --silent --show-error "$origin/" | cmp - out/index.html
for route in / /projects/ /projects/raskal/ /projects/hamlab/ /projects/wannacry/ /contact/ /resume/ /attacks/ /matrix/ /detections/ /activity.json /.well-known/security.txt /humans.txt /pgp.asc /writeups/feed.xml; do
    curl "${request_limits[@]}" --fail --silent --show-error "$origin$route" >/dev/null
done
# Next's trailingSlash export creates route/index.html. nginx should redirect the
# directory URL and serve it, while missing pages/assets retain HTTP 404.
test "$(curl "${request_limits[@]}" -s -o /dev/null -w '%{http_code}' "$origin/projects")" = 301
for route in /404 /route-must-not-exist-827491 /projects/does-not-exist/ /_next/static/missing.js; do
    test "$(curl "${request_limits[@]}" -s -o /dev/null -w '%{http_code}' "$origin$route")" = 404
done
# A hidden file stays hidden, the pages are compressed, and the page for a wrong address has the strict policy.
test "$(curl "${request_limits[@]}" -s -o /dev/null -w '%{http_code}' "$origin/.env")" = 403
header() { curl "${request_limits[@]}" -s -o /dev/null -D - -H 'Accept-Encoding: gzip' "$origin$1" | tr -d '\r' | grep -i "^$2:" || { echo "$1 has no $2 header" >&2; exit 1; }; }
header / Content-Encoding | grep -qi gzip
# An address without the last slash goes to the same place with it. No port, no other host.
header /projects Location | grep -qix 'location: /projects/' || { echo 'the redirect shows a host or a port' >&2; exit 1; }
header /route-must-not-exist-827491 Cache-Control | grep -qi no-store
# A share picture still answers at its first address.
header /projects/raskal/opengraph-image Content-Type | grep -qi image/png
header / X-Content-Type-Options | grep -qi nosniff
header /route-must-not-exist-827491 Content-Security-Policy | grep -q "default-src 'none'"
asset=$(curl "${request_limits[@]}" -s "$origin/route-must-not-exist-827491" | grep -o '/k/[0-9a-f]*/site\.css' | head -1)
header "$asset" Cache-Control | grep -q immutable
test "$(docker exec "$name" id -u)" != 0
docker exec "$name" nginx -t
