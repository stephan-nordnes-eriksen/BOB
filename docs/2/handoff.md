## Done
Added `.github/workflows/ci.yml`: on push and pull_request, it runs `npm ci` and `npm test` on ubuntu-latest with Node 22, 24 and `lts/*` (the newest LTS, Node 26 today). Uses actions/checkout@v6 and actions/setup-node@v6 with the npm cache. fail-fast is off, so each Node version reports its own result.

## Decisions
- I used `lts/*` and not a fixed number, so the newest LTS stays current without edits. When 22 reaches end of life (April 2027), remove it from the list.

## Not checked
- The workflow has not run on GitHub or in act. tm refuses run_actions for a changed workflow file; a person can run `tm 2 actions`. Locally `npm ci && npm test` passes, and the YAML parses.
