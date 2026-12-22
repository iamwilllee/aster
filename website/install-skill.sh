#!/bin/sh
# Install the Aster release used by the website and register its Skill.
set -eu
install_aster() {
  ref=aa6318e3b747d2f91519eb5e33588329604be8e8
  digest=786da563e9e1de9f187a9cdbda0bbc13bbc6fb5091c0f1b89fc3ebbc9956789d
  root=${XDG_DATA_HOME:-"$HOME/.local/share"}/aster
  skills=${ASTER_SKILLS_DIR:-"$HOME/.agents/skills"}
  dest=$root/$ref
  for tool in node pnpm curl tar; do
    command -v "$tool" >/dev/null || { echo "Missing prerequisite: $tool" >&2; return 1; }
  done
  if [ -e "$skills/aster-new" ] || [ -L "$skills/aster-new" ]; then
    node -e 'const fs=require("node:fs"); if (!fs.existsSync(process.argv[1]) || !fs.existsSync(process.argv[2]) || fs.realpathSync(process.argv[1]) !== fs.realpathSync(process.argv[2])) { console.error("An existing aster-new installation was preserved: "+process.argv[1]);process.exit(1) }' "$skills/aster-new" "$dest/skills/aster-new"
  fi
  mkdir -p "$root"
  lock=$root/install.lock
  mkdir "$lock" || { echo "Another installation is active. Check $lock." >&2; return 1; }
  trap 'rmdir "$lock"' EXIT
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
  (cd "$dest" && ASTER_SKILLS_DIR="$skills" node --input-type=module -e 'import {installSkill} from "./scripts/install-skill.mjs"; console.log("Installed:",installSkill("skills/aster-new",process.env.ASTER_SKILLS_DIR))')
}
install_aster
