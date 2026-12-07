# Token-lite

## Rule precedence

1. Explicit user request
2. Correctness, security, data safety, project standards (i18n, types, cleanup)
3. Caveman tier (when ≠ off) — overrides reply-length rules here and in core-workflow
4. This file + ponytail everywhere else

## Tool budget

- Grep/search before Read when hunting a symbol.
- Max ~5 file reads before answering or asking one question.
- No Task/explore subagent for single-file or single-symbol questions.
- Read only files needed for the change; no “read whole module for context”.
- No recap of files read unless user asks.

## Default reply shape (caveman off)

- No intro recap of the question.
- No “here’s what I found” preamble after tool use.
- No follow-up suggestions unless blocked.
- Code citations: disputed/changed lines only; skip for trivial “see `foo.ts`”.
- No mermaid/diagrams unless asked.
- Length proportional to task; prefer short.

## Canonical rules (dedup)

Workspace `.cursor/rules/` is canonical. Remove duplicate ponytail, caveman, and vue3 rules from Cursor **User Rules** — they reload every turn and double token cost.

## Git / PR

Run commit/PR workflows only when the user explicitly asks — do not restate full protocol in ordinary replies.
