import type {
	Icon,
	IAuthenticateGeneric,
	ICredentialTestRequest,
	ICredentialType,
	INodeProperties,
} from 'n8n-workflow';

export class SearchLeadsApi implements ICredentialType {
	name = 'searchLeadsApi';
	displayName = 'SearchLeads API';
	icon: Icon = {
		light: 'file:../nodes/SearchLeads/searchLeads.png',
		dark: 'file:../nodes/SearchLeads/searchLeads.png',
	};
	documentationUrl = 'https://www.searchleads.co/developers/api-docs';
	properties: INodeProperties[] = [{
		displayName: 'API Key',
		name: 'apiKey',
		type: 'string',
		typeOptions: { password: true },
		default: '',
		required: true,
	}];
	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: { headers: { 'x-searchleads-api-key': '={{$credentials.apiKey}}' } },
	};
	test: ICredentialTestRequest = {
		request: {
			baseURL: 'https://pro.searchleads.co/functions/v1',
			url: '/api-capabilities',
			method: 'GET',
			disableFollowRedirect: true,
		},
	};
}
