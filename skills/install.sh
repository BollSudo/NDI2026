#!/usr/bin/env bash
# install.sh — Déploie les skills vers les agents IA compatibles.
# Usage : ./install.sh [--target .claude/skills|.cursor/skills|...]

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
TARGETS=(".claude/skills" ".cursor/skills")

if [[ "${1:-}" == "--target" && -n "${2:-}" ]]; then
  TARGETS=("$2")
fi

for target in "${TARGETS[@]}"; do
  dest="$(cd "${SCRIPT_DIR}/.." && pwd)/${target}"
  mkdir -p "${dest}"
  for skill_dir in "${SCRIPT_DIR}"/*/; do
    name="$(basename "${skill_dir}")"
    [[ "${name}" == "references" ]] && continue
    rm -rf "${dest}/${name}"
    cp -r "${skill_dir}" "${dest}/${name}"
  done
  echo "Skills installés dans ${dest}"
done
