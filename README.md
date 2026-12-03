# SearchLeads for n8n

[Set up the SearchLeads node and try the example workflow](node/README.md).

The public npm package lives in `node/`. From this directory, run `npm ci --ignore-scripts`, `npm run lint` and `npm test`. The private development workspace pins patched dependencies for n8n’s build and verification tools.

## Development-tool compatibility

Use Node.js 24 and Git and run the npm scripts from the workspace root. `npm run prepare:tools` applies the version-pinned patches in `tooling/patches/` and tests the installed libraries. The root build, lint, test and development commands run this step automatically. CI also runs it before the full dependency audit.

n8n’s legacy Zod consumers use the v3 compatibility entry in Zod 4.6.6. Native v4 consumers use Zod 4.6.7. The compatibility patch checks upper bounds before validating child items and budgets 100,000 collection items per shared legacy validation context. This limit applies to development-tool inputs. n8n’s build-time JSON reader uses the Node stream interface and completion callback from stream-json 3.9.0.

When updating these libraries, review the patches and rerun the compatibility tests and both audits. The release tarball contains the connector and excludes these development tools.
