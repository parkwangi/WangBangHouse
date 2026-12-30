# Testing

Keep deterministic `*.test.ts` or `*.test.tsx` files next to the source.
Workspace configs import `@repo/vitest-config/node`. Keep isolation enabled.
Clean up mocks, timers, and temporary directories after each test. Persistence
tests use disposable directories and never read or modify household files.

Assert results once the operation under test completes. Fix timing problems
at their source. Keep the shared timeout in `configs/vitest`.

Run `pnpm test --filter=web` or `pnpm test --filter=@repo/repositories` while
working. Run `pnpm test:ci` for the same concurrency as the pre-push hook.
