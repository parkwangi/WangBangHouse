# Commit convention

Use English Conventional Commits with a mandatory scope. For example,
`fix(web): keep lunar holidays on their local dates`.

Use workspace names without the organization prefix. Separate multiple
scopes with commas and no spaces. Use `*` for changes across four or more
packages. The global scopes are `deps`, `config`, `ci`, and `claude`.
[Commitlint](../commitlint.config.mjs) collects package scopes automatically.

Husky formats staged files, checks the message, and runs the test suite before
a push. Never bypass hooks automatically.
