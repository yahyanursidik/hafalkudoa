# AGENTS.md

## Mission
Build a calm, child-first web app for memorizing doa and dzikir sesuai sunnah.

## Stack
React, TypeScript, Neon PostgreSQL, Vercel. No admin framework and no animation library.

## Upstream
eQuran Doa API.

## Absolute Rules
1. Arabic always exists in learning UI.
2. Never create Latin-only mode.
3. Translation comes from imported upstream content.
4. Source/reference comes from imported upstream content.
5. Never invent hadith/source references.
6. Never paraphrase religious content with AI in production.
7. No ACTIVE item without source_reference.
8. Browser never calls eQuran directly.
9. Sound is a companion's own recording, kept on the device. Never synthetic speech for religious text, never an upload.
10. No speech recognition.
11. No AI pronunciation scoring.
12. Mobile first.
13. Child UI is custom: a house with rooms, one step per screen, one main action.
14. Do not show 228 items at once to children.
15. Pictures show objects and places only. No people, animals, or mascots. Nothing shaped like a bell or a cross, to stay clear of tasyabbuh.
16. Motion explains what just happened, and stops for "reduce motion".
17. Anything a child reads is at least 19px; a PAUD child never has to read.

## Before Coding
Read active `.md`, inspect repo, state phase, plan minimal changes.

## After Coding
Run lint, typecheck, tests, build.

## Priority
Content integrity → source traceability → child usability → accessibility → anti-slop → visual preference.
