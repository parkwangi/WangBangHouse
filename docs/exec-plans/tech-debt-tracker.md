# Technical Debt Tracker

Track debt that affects agent performance, product correctness, or maintenance cost.

| Item                        | Area             | Impact                                                    | Next action                                              |
| --------------------------- | ---------------- | --------------------------------------------------------- | -------------------------------------------------------- |
| Sparse tests                | Workspace        | Agents have weak regression feedback for shared behavior. | Add focused tests as feature logic changes.              |
| No browser smoke checks     | `apps/web`       | UI changes rely on manual route checks.                   | Add Playwright or equivalent route smoke tests.          |
| Manual DB schema reference  | `docs/generated` | Schema docs can drift after migrations.                   | Generate schema docs from migrations or a live local DB. |
| No package boundary checker | Monorepo         | Architecture rules are documented but not enforced.       | Add a structure test for dependency direction.           |
