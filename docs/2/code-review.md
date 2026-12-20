2 findings (2 security):

1. Security · Nit `.github/workflows/ci.yml:3`: The workflow has no `permissions:` block, so every job gets the repository's default GITHUB_TOKEN scope. On older repos and many org settings that scope is read/write. The trigger at lines 3-5 runs `npm ci` and `npm test`, which execute third-party package code, including esbuild's install script, while that token is available. Fix: add `permissions: contents: read` at the top level.

   Failure scenario: A compromised devDependency or install script runs during `npm ci` on a push. The token can write, so the script can push commits or change releases in the repository.

2. Security · Nit `.github/workflows/ci.yml:16`: `actions/checkout@v6` and `actions/setup-node@v6` are pinned to mutable major tags, not commit SHAs. Whoever controls those tags can change the code that runs in CI without any change to this repository. Fix: pin each action to a full commit SHA with a version comment, and let Dependabot update them.

   Failure scenario: The upstream v6 tag is moved to a malicious commit, as in the tj-actions/changed-files incident. The next CI run executes that code with the job token and the checked-out source.