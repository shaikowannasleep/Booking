# Dependency security remediation (December 2026)

This repository's current lockfiles contain vulnerable dependencies. **This branch documents remediation and adds dependency constraints; it does not claim the lockfiles have already been regenerated or audited.**

## Confirmed in the committed lockfiles

| Location | Dependency | Locked version | Proposed target |
| --- | --- | --- | --- |
| `booking/client/package-lock.json` and `booking/client/yarn.lock` | `node-forge` (via `selfsigned`) | `0.10.0` | `1.4.4` |
| `booking/sever/package-lock.json` | `mongoose` | `8.0.0` | `8.24.7` |

The frontend uses `react-scripts@4.0.1`. It depends on older tooling and a major jump of transitive `node-forge` may require compatibility testing. Both npm and Yarn lockfiles are committed; choose one package manager and remove the other lockfile from the same PR **only after** confirming the team's deployment process.

## Required work before merging

1. Use an up-to-date supported Node.js LTS and npm version and check `node --version && npm --version`.
2. In `booking/client`, run `npm install` to update the committed npm lockfile with the package override; run `npm ls node-forge selfsigned`, `npm audit --omit=dev`, `npm run build`, and `CI=true npm test -- --watch=false`. Confirm no installed `node-forge` older than 1.4.4. Review any `selfsigned` compatibility issues.
3. In `booking/sever`, run `npm install` to update the server lockfile for Mongoose 8.24.7; run `npm ls mongoose mongodb`, `npm audit --omit=dev`, and application/API integration tests against a test database. Ensure database queries and connections still work.
4. Commit the regenerated lockfiles, **do not manually replace integrity hashes**, and re-run Dependabot scanning. Review all outstanding alerts separately; fixing these two packages does not resolve unrelated vulnerabilities.
5. The repo currently tracks `booking/sever/node_modules`. Audit the tracked dependency tree and remove the vendor directory from Git in a separately reviewed cleanup if deploys do not depend on checked-in dependencies. Add an appropriate `.gitignore`.

## Security references

- https://github.com/advisories/GHSA-6qrw-m8cv-hcxf
- https://github.com/advisories/GHSA-8332-j7wj-wjw4
- https://github.com/advisories/GHSA-gg4r-jv3p-qx3c
- https://github.com/advisories/GHSA-pcrw-h46h-c93h

Do not dismiss Dependabot alerts as resolved until validated, regenerated dependency locks are committed and a scan confirms the fix.
