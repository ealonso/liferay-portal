import {useDataSources} from 'shared/context/dataSources';
import * as data from 'test/data';
import mockStore from 'test/mock-store';
import React from 'react';
import {cleanup, render} from '@testing-library/react';
import {IndividualsDistribution} from '../Distribution';
import {mockEmptyState, mockSuccessState} from 'test/__mocks__/mock-objects';
import {Provider} from 'react-redux';
import {User} from 'shared/util/records';
import {WorkspacePage} from 'test/mock-page-context';

jest.mock('shared/context/dataSources', () => ({
	...jest.requireActual('shared/context/dataSources'),
	useDataSources: jest.fn(),
}));

const defaultProps = {
	currentUser: new User(data.mockUser()),
	groupId: '123'
};

const WrappedComponent = () => (
	<Provider store={mockStore()}>
		<WorkspacePage groupId='123'>
			<IndividualsDistribution {...defaultProps} />
		</WorkspacePage>
	</Provider>
);

describe('Individuals Dashboard Distribution', () => {
	afterEach(cleanup);

	it('renders', () => {
		useDataSources.mockReturnValue(mockSuccessState);

		const {container} = render(<WrappedComponent />);

		expect(
			container.querySelector('.individuals-dashboard-distribution-root')
		).toBeInTheDocument();
	});

	it('renders with data source empty state', () => {
		useDataSources.mockReturnValue(mockEmptyState);

		const {getByText} = render(<WrappedComponent />);

		expect(getByText(/^no data sources are connected$/i)).toBeInTheDocument();
	});
});
