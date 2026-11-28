import * as data from 'test/data';
import mockStore from 'test/mock-store';
import React from 'react';
import {InMemoryCache} from '@apollo/client';
import {mockDataSourcesReq} from 'test/graphql-data';
import {MockedProvider} from '@apollo/client/testing';
import {Provider} from 'react-redux';
import {render, screen} from '@testing-library/react';
import {SubscriptionNames} from 'shared/util/subscriptions';
import {
	UsageApp,
	UsageExternalApp,
} from '../../../fragments/settings/SettingsApps';
import {WorkspacePage} from 'test/mock-page-context';
import {mockCurrentUser} from 'test/mock-page-context';

jest.mock('../../../fragments/PageApp', () => ({children}) => children);

const renderUsagePage = (App, project, ldpEnabled = false) =>
	render(
		<Provider store={mockStore()}>
			<MockedProvider
				cache={new InMemoryCache({addTypename: false})}
				mocks={[
					mockDataSourcesReq([
						{
							__typename: 'DataSource',
							id: '123',
							name: 'foo datasource',
							url: 'foo.url'
						}
					])
				]}
			>
				<WorkspacePage
					channelId=''
					groupId='23'
					ldpEnabled={ldpEnabled}
					project={project}
				>
					<App channelId='' groupId='23' pageURLs={{}} />
				</WorkspacePage>
			</MockedProvider>
		</Provider>
	);

const mockSubscriptionProject = (name) =>
	data.mockProject('23', {faroSubscription: {name}});

describe('Settings usage page', () => {
	beforeEach(() => {
		mockCurrentUser();
	});

	it('should render the classic Usage Overview page', async () => {
		renderUsagePage(UsageApp, data.mockProject('23'));

		expect(
			await screen.findByTestId('subscription-details')
		).toBeInTheDocument();
	});

	it('should render the external Usage Overview page for an LDP project', async () => {
		renderUsagePage(
			UsageExternalApp,
			mockSubscriptionProject(
				SubscriptionNames.LiferayDataPlatformPrivateBeta
			),
			true
		);

		expect(
			await screen.findByText(/^view your workspace metrics$/i)
		).toBeInTheDocument();
	});

	it('should render the external Usage Overview page for a SaaS project', async () => {
		renderUsagePage(
			UsageExternalApp,
			mockSubscriptionProject(SubscriptionNames.LiferaySaasEnterprisePlan)
		);

		expect(
			await screen.findByText(/^view your saas project metrics$/i)
		).toBeInTheDocument();
	});
});
