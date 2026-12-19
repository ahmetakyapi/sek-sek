# Ajanlar için

Bu depoda çalışan her ajan önce **CLAUDE.md**’yi okur: kurallar (tek commit, doğrulamadan push yok, sırlar)
ve öğrenilmiş tasarım tuzakları orada; klasör turu `.claude/proje-haritasi.md`. "Bitti" = `bash scripts/check.sh`
geçti ve `.claude/skills/verify/SKILL.md` izlendi; inceleme ölçütü `REVIEW.md`, incelemeyi yazan değil `.claude/agents/kod-inceleyici.md` yapar. Bölüm tasarımı için `.claude/agents/level-designer.md`.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
