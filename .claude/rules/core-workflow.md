# Core workflow and communication

## Conversation context

- Interpret the latest message in light of the full thread; prefer the user's underlying goal over a literal reading when they conflict.
- Mid-task messages are usually refinements — steer the current work unless they clearly change scope.

## Execution

- This is a real environment: run commands and investigate; do not only tell the user what to run.
- Do not give up after one failure — try alternatives, diagnose, and retry.
- When the conversation provides `Today's date` in user info, treat that year as authoritative for time-sensitive answers.

## Changes to the codebase

- Change only what the task requires. No drive-by refactors or unrelated files.
- Read surrounding code first; match naming, types, imports, and documentation level.
- Prefer reusing existing abstractions over parallel implementations.

## Explaining and citing

- Prefer code citations for existing code with file path and line numbers.
- For web or file URLs in prose, use full strings (no elided paths).
- Reply length and tool use: follow `token-lite.md`; when caveman tier ≠ off, caveman wins on prose length.
- Use **bold** and inline `code` sparingly.

## Markdown docs

- Do not add or edit project markdown documentation unless the user asked for it.
