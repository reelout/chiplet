# Contributing

Use Corepack to run the pnpm version pinned in the root `package.json`.

| Task                                             | Command                             |
| ------------------------------------------------ | ----------------------------------- |
| Install dependencies                             | `pnpm install`                      |
| Start Storybook                                  | `pnpm dev`                          |
| Run all tests once                               | `pnpm test run`                     |
| Run one test file                                | `pnpm test run <path>`              |
| Type-check the project                           | `pnpm typecheck`                    |
| Type-check tests and their imported source       | `pnpm test run --project=typecheck` |
| Build the library and Storybook                  | `pnpm build`                        |
| Apply lint fixes and formatting                  | `pnpm format`                       |
| Lint with ESLint, Prettier, and use-client check | `pnpm lint`                         |
| Run the full validation sequence                 | `pnpm validate`                     |
