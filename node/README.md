# SearchLeads for n8n

Find people at a company domain or check the permissions of your SearchLeads account in an n8n workflow. You need a SearchLeads API key with Search access. Searches can use your account's credits.

## Use the SearchLeads node

1. On a self-hosted n8n instance with community nodes enabled, install the npm package `n8n-nodes-searchleads` once it has been published.
2. Add a **SearchLeads** node after a **Manual Trigger**. Create a **SearchLeads API** credential and paste the Search-scoped key into its **API Key** field.
3. Choose **Get Capabilities** to check the account permissions. For **Search People**, enter a company domain or an expression such as `{{ $json.domain }}`. Page Size defaults to 1 and accepts 1–25.
4. Execute the node. Search People returns the SearchLeads response as one n8n item per input. Read the people from `results.content` and check `meta.appliedFilterFields` and `meta.skippedFilters` before using the results. Use n8n's **Split Out** node on `results.content` if each person needs a separate workflow item.

## Try the HTTP Request workflow

Import [SearchLeads.workflow.json](./SearchLeads.workflow.json) into n8n. Set your target in **Set company domain**. In **Find one matching person**, choose an **HTTP Header Auth** credential with header name `x-searchleads-api-key` and your SearchLeads key as its value. Run it manually to request one result. This workflow uses built-in n8n nodes and can be used before community-node verification.

[SearchLeads API documentation](https://www.searchleads.co/developers/api-docs) · [n8n community nodes](https://docs.n8n.io/integrations/community-nodes/)

## Development

From the repository root, use Node.js 24 and npm. Run `npm ci`, `npm run lint` and `npm test`. The test command builds the node and runs n8n's prepublication security scanner. For a local n8n development instance, run `npm run dev`. Release the dedicated public repository with its GitHub Actions workflow to generate npm provenance.

## License

MIT for this integration. SearchLeads API access uses your SearchLeads account.
