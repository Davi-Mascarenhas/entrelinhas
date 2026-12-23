#!/usr/bin/env bash
# Perfil Linux descartável; não altera os dados da instalação normal.
set -euo pipefail
entrelinhas_test_binary="${1:-${XDG_DATA_HOME:-$HOME/.local/share}/entrelinhas/bin/entrelinhas}"
if [[ ! -x "$entrelinhas_test_binary" ]]; then
  printf 'Executável não encontrado: %s\n' "$entrelinhas_test_binary" >&2
  exit 1
fi
entrelinhas_test_profile="$(mktemp -d "${TMPDIR:-/tmp}/entrelinhas-test.XXXXXXXX")"
trap 'rm -rf -- "$entrelinhas_test_profile"' EXIT
mkdir -p "$entrelinhas_test_profile"/{data,config,cache,state,Downloads,Documents}
export XDG_DATA_HOME="$entrelinhas_test_profile/data"
export XDG_CONFIG_HOME="$entrelinhas_test_profile/config"
export XDG_CACHE_HOME="$entrelinhas_test_profile/cache"
export XDG_STATE_HOME="$entrelinhas_test_profile/state"
printf 'XDG_DOWNLOAD_DIR="%s"\nXDG_DOCUMENTS_DIR="%s"\n' \
  "$entrelinhas_test_profile/Downloads" "$entrelinhas_test_profile/Documents" \
  > "$XDG_CONFIG_HOME/user-dirs.dirs"
# Mantém o processo supervisor para limpar o perfil ao fechar a janela.
"$entrelinhas_test_binary"
