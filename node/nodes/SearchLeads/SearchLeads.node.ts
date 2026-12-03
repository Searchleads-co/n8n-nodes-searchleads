import {
	NodeConnectionTypes,
	NodeOperationError,
	type IExecuteSingleFunctions,
	type IHttpRequestOptions,
	type INodeType,
	type INodeTypeDescription,
} from 'n8n-workflow';

async function preparePeopleSearch(this: IExecuteSingleFunctions, request: IHttpRequestOptions) {
	const domain = String(this.getNodeParameter('domain')).trim();
	const pageSize = this.getNodeParameter('pageSize');
	if (!domain || typeof pageSize !== 'number' || !Number.isInteger(pageSize) || pageSize < 1 || pageSize > 25) {
		throw new NodeOperationError(this.getNode(), 'Enter a company domain and a page size from 1 to 25.');
	}
	request.body = { searchType: 'people', page: 0, size: pageSize, filters: { 'account.domain': [domain] } };
	return request;
}

export class SearchLeads implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'SearchLeads',
		name: 'searchLeads',
		icon: { light: 'file:searchLeads.png', dark: 'file:searchLeads.png' },
		group: ['transform'],
		version: 1,
		subtitle: '={{$parameter.operation === "search" ? "Search People" : "Get Capabilities"}}',
		description: 'Find people at a company domain using SearchLeads',
		defaults: { name: 'SearchLeads' },
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		usableAsTool: true,
		credentials: [{ name: 'searchLeadsApi', required: true }],
		requestDefaults: {
			baseURL: 'https://pro.searchleads.co/functions/v1',
			headers: { 'X-SearchLeads-Response-Version': '2' },
			disableFollowRedirect: true,
		},
		properties: [
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				default: 'capabilities',
				options: [
					{
						name: 'Get Capabilities',
						value: 'capabilities',
						action: 'Get capabilities',
						description: 'Read the current account permissions and limits',
						routing: { request: { method: 'GET', url: '/api-capabilities' } },
					},
					{
						name: 'Search People',
						value: 'search',
						action: 'Search people',
						description: 'Run one search page, which may consume credits for returned people',
						routing: {
							request: { method: 'POST', url: '/people-search' },
							send: { preSend: [preparePeopleSearch] },
						},
					},
				],
			},
			{
				displayName: 'Company Domain',
				name: 'domain',
				type: 'string',
				required: true,
				default: '',
				placeholder: 'example.com',
				displayOptions: { show: { operation: ['search'] } },
			},
			{
				displayName: 'Page Size',
				name: 'pageSize',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 25 },
				displayOptions: { show: { operation: ['search'] } },
				description: 'Number of people to request on the first page',
			},
		],
	};
}
