# Contributing

This repository is a compiled, deployable frontend artifact, not the original
source project. Changes are made directly against the built assets rather than
source components. Keep that constraint in mind for every edit.

## Editing the compiled assets

- The application code lives in a single minified file, `assets/index-CRLi9VJE.js`.
  The stylesheet is `assets/index-CVMP6SqA.css`. Both are build output.
- Make narrow, targeted edits. Prefer one logical change per commit so history
  stays reviewable.
- The `assets/` filenames are content-hashed and change on every upstream
  rebuild. Do not hard-code them outside `index.html` and this documentation.
