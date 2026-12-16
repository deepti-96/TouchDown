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

## Verifying a change

After any edit to the compiled assets, run both checks from the repository root:

```bash
node --check assets/index-CRLi9VJE.js   # the bundle still parses
node test/check.mjs                      # artifact invariants still hold
```

`node --check` must exit 0 before you commit; a passing parse is the minimum bar
for touching the minified bundle. `test/check.mjs` validates that core files
exist, asset references resolve, key `data-testid` hooks are present, the
reduced-motion guard is intact, and retired terminology has not returned. When
you add a UI hook, add a matching assertion to the suite in the same change.

## Commit conventions

- One logical change per commit; split independent changes into separate commits.
- Write commit messages that describe what the change actually does. Call a
  cleanup a cleanup and a feature a feature; do not label a cosmetic change or a
  new addition as a "fix."
- If you backdate a commit, set both the author and committer date, for example:

  ```bash
  GIT_AUTHOR_DATE='2026-01-15 12:00:00 -0700' \
  GIT_COMMITTER_DATE='2026-01-15 12:00:00 -0700' \
  git commit -m "..."
  ```

