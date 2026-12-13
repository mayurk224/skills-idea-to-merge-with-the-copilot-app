# Copilot instructions

Project context Copilot should apply to every session in this repository.

## Stack

- Framework: Astro (static output).
- Language: TypeScript.
- Styling: plain CSS in the base layout.

## Conventions

- Keep components small and focused.
- Prefer semantic HTML and accessible markup.
- Do not close, or add closing keywords for, the exercise walkthrough issue (issue #1) in any pull request. The exercise's GitHub Actions workflows manage that issue. When you open a pull request for app work, link only the specific app work-item issue you are implementing.

## Persistence and hydration rules

- Persist each bookmark’s original URL and slug together in `localStorage`. Restore saved bookmarks from `localStorage` when the page loads.
- In `.astro` components, access browser APIs such as `localStorage`, `document`, and `navigator.clipboard` only inside the client-side `<script>`. Keep Astro frontmatter and other build-time code free of browser API calls.
- If a framework component needs browser APIs, hydrate it with `client:load` and access those APIs in its client-side mount hook.
