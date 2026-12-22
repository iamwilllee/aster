#!/bin/sh
# Install the Aster release used by the website and register its Skill.
set -eu
install_aster() {
  ref=6e16986fa8e9a115cabbbcc884888d874ce44f4f
  digest=0f5557d3a43e194a00f016fd681812eb5349764da9161aa49a2161f6a9cf847e
  root=${XDG_DATA_HOME:-"$HOME/.local/share"}/aster
  skills=${ASTER_SKILLS_DIR:-"$HOME/.agents/skills"}
  dest=$root/$ref
  mode=${1:---install}
  case "$mode" in
    --status|--update|--install) ;;
    *) echo "Usage: install-skill.sh [--status|--update]" >&2; return 2 ;;
  esac
  inspect_link() {
    node - "$skills/aster-new" "$root" "$ref" "$mode" "$1" <<'NODE'
const fs = require('node:fs')
const path = require('node:path')
const [link, root, ref, mode, phase] = process.argv.slice(2)
const entry = fs.lstatSync(link, { throwIfNoEntry: false })
const current = entry?.isSymbolicLink() && fs.existsSync(link) ? fs.realpathSync(link) : null
const base = fs.existsSync(root) ? fs.realpathSync(root) : path.resolve(root)
const source = current && path.dirname(path.dirname(current))
const revision = source && path.basename(source)
const managed = source && /^[a-f0-9]{40}$/.test(revision) &&
  current === path.resolve(base, revision, 'skills/aster-new') &&
  fs.existsSync(path.join(source, '.skill-ready')) && fs.existsSync(path.join(current, 'SKILL.md'))
if (mode === '--status') {
  console.log('Website revision:', ref)
  console.log('Installed:', managed ? revision : entry ? 'unmanaged or incomplete' : 'absent')
  process.exit(0)
}
if (!entry) {
  if (mode === '--install') process.exit(0)
  console.error('No installation to update. Run without --update to install.')
  process.exit(1)
}
if (!managed || (revision !== ref && mode !== '--update')) {
  console.error('Preserved existing Skill:', link, managed ? 'Run with --update to upgrade.' : 'Check its source manually.')
  process.exit(1)
}
if (phase === 'switch' && revision !== ref) {
  const next = path.resolve(base, ref, 'skills/aster-new')
  if (!fs.existsSync(path.join(next, 'SKILL.md'))) throw Error('Missing new Skill')
  const temp = fs.mkdtempSync(path.join(path.dirname(link), '.aster-update-'))
  const staged = path.join(temp, 'link')
  try {
    fs.symlinkSync(next, staged)
    fs.renameSync(staged, link)
  } finally {
    fs.rmSync(temp, { recursive: true, force: true })
  }
}
NODE
  }
  if [ "$mode" = --status ]; then inspect_link check; return; fi
  for tool in node pnpm curl tar; do
    command -v "$tool" >/dev/null || { echo "Missing prerequisite: $tool" >&2; return 1; }
  done
  mkdir -p "$root"
  lock=$root/install.lock
  mkdir "$lock" || { echo "Another installation is active. Check $lock." >&2; return 1; }
  trap 'rmdir "$lock"' EXIT
  inspect_link check
  if [ ! -f "$dest/.skill-ready" ]; then
    if [ -e "$dest" ]; then echo "Incomplete installation at $dest. Inspect it before retrying." >&2; return 1; fi
    stage=$(mktemp -d "$root/.install.XXXXXXXX")
    trap 'rm -rf "$stage"; rmdir "$lock"' EXIT
    curl -fsSL --retry 2 "https://codeload.github.com/iamwilllee/aster/tar.gz/$ref" -o "$stage/archive"
    node -e 'const fs=require("node:fs"),crypto=require("node:crypto"); if(crypto.createHash("sha256").update(fs.readFileSync(process.argv[1])).digest("hex") !== process.argv[2]) throw Error("Aster archive checksum mismatch")' "$stage/archive" "$digest"
    mkdir "$stage/source"
    tar -xzf "$stage/archive" --strip-components=1 -C "$stage/source"
    (cd "$stage/source" && pnpm install --frozen-lockfile)
    touch "$stage/source/.skill-ready"
    mv "$stage/source" "$dest"
  fi
  if [ "$mode" = --update ]; then
    inspect_link switch
    echo "Updated Skill: $skills/aster-new ($ref)"
    return
  fi
  (cd "$dest" && ASTER_SKILLS_DIR="$skills" node --input-type=module -e 'import {installSkill} from "./scripts/install-skill.mjs"; console.log("Installed:",installSkill("skills/aster-new",process.env.ASTER_SKILLS_DIR))')
}
install_aster "$@"
