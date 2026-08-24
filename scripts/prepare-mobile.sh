#!/usr/bin/env bash
set -euo pipefail

project_root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
prerendered="${project_root}/dist/server/prerendered-routes/index.html"
mobile_root="${project_root}/dist/client"

if [[ ! -f "${prerendered}" ]]; then
  echo "Missing prerendered route: ${prerendered}" >&2
  exit 2
fi

cp "${prerendered}" "${mobile_root}/index.html"
echo "Prepared Capacitor web root at ${mobile_root}"
