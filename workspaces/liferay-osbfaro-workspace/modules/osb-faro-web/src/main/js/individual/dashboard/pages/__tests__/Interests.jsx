import {useDataSources} from 'shared/context/dataSources';
import Interests from '../Interests';
import mockStore from 'test/mock-store';
import React from 'react';
import {cleanup, render} from '@testing-library/react';
import {MockedProvider} from '@apollo/client/testing';
import {mockEmptyState, mockSuccessState} from 'test/__mocks__/mock-objects';
import {mockIndividualInterestsReq} from 'test/graphql-data';
import {Provider} from 'react-redux';
import {waitForLoadingToBeRemoved} from 'test/helpers';
import {WorkspacePage} from 'test/mock-page-context';

jest.mock('shared/context/dataSources', () => ({
	...jest.requireActual('shared/context/dataSources'),
	useDataSources: jest.fn(),
}));

const WrappedComponent = () => (
	<MockedProvider
		mocks={[
			mockIndividualInterestsReq(defaultVars => ({
				...defaultVars,
				id: undefined,
				keywords: '',
				size: 2
			}))
		]}
	>
		<Provider store={mockStore()}>
			<WorkspacePage channelId='456' groupId='123'>
				<Interests />
			</WorkspacePage>
		</Provider>
	</MockedProvider>
);

describe('Individuals Dashboard Individuals Interests', () => {
	afterEach(cleanup);

	it('renders', async () => {
		useDataSources.mockReturnValue(mockSuccessState);

		const {getByText} = render(<WrappedComponent />);

		await waitForLoadingToBeRemoved(document.body);

		jest.runAllTimers();

		expect(getByText(/^interest topics$/i)).toBeInTheDocument();
	});

	it('renders with data source empty state', () => {
		useDataSources.mockReturnValue(mockEmptyState);

		const {getByText} = render(<WrappedComponent />);

		expect(
			getByText(/^no sites have been synced from data sources$/i)
		).toBeInTheDocument();
	});
});
