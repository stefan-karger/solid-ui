---
name: full-send
description: Ship the planned solid-ui task end to end - own worktree and branch, implementation, PR, Greptile round, squash merge and cleanup.
disable-model-invocation: true
argument-hint: "[optional notes on the task]"
---

# Full send

Ship the task planned or described in this conversation, plus `$ARGUMENTS`. Invoking this skill is the go to squash-merge this task's PR, never another PR or a release.

Stop and ask when validation keeps failing, a review finding needs a product decision, or a conflict with main is not mechanical.

1. **Worktree:** create one on a new `<type>/<slug>` branch from `origin/main` and work only there.
2. **Implement** and pass `pnpm validate:full`. On the same branch, where needed:
   - a changeset for user-facing changes to `docs` or `solidui-cli`
   - the root `CHANGELOG.md` entry (`update-changelog`)
   - `README.md`, `REGISTRY.md`, `AGENTS.md`, `TODO.md` where affected
3. **PR:** commit, push and open the PR against `main`; the body follows the `pr` skill.
4. **Greptile:** wait for its review without polling. Fix valid findings and reply `Fixed in <sha>` in the thread; answer invalid ones with the reason. After the fix push, wait up to 15 minutes for a new review and repeat if it brings findings.
5. **Merge** with `gh pr merge --squash` once every check passed, every finding is settled and the PR is mergeable.
6. **Clean up** after the merge is confirmed: remove the worktree, the local and remote branch, and unwatch the PR.

Report the PR, the merge commit and how each Greptile finding was settled.
