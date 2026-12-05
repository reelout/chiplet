# AGENTS.md

## Testing

- `.browser.test.tsx` files belong to the `browser` Vitest project.
- Run only affected files or a single project locally. Leave full `pnpm test run` and `pnpm validate` to CI; `validate` deletes generated output.

## Git

- Commit on the current branch/worktree. Never commit directly to `main`, and do not switch branches just to commit.
- PRs target `main`; do not merge your own PR, and merge only after CI is green.
- Use Conventional Commits with a module scope.
- Never force-push, rebase, or amend pushed commits. Do not bypass Husky hooks with `--no-verify`.
