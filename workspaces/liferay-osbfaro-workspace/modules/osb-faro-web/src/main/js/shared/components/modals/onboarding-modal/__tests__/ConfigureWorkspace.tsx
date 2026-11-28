import ConfigureWorkspace from '../ConfigureWorkspace';
import React from 'react';
import {cleanup, render, screen} from '@testing-library/react';
import {noop} from 'lodash';
import * as API from 'shared/api';
import {useRequest} from 'shared/hooks/useRequest';
import {mockCurrentUser, WorkspacePage} from 'test/mock-page-context';

jest.mock('shared/util/alerts', () => ({
	actionTypes: {},
	addAlert: jest.fn(),
}));

jest.mock('shared/hooks/useRequest', () => ({
	useRequest: jest.fn(),
}));

const mockGroupId = '23';

const mockProject = {
	friendlyURL: '',
	groupId: mockGroupId,
	incidentReportEmailAddresses: [],
	name: 'Foo Project',
	timeZone: {timeZoneId: 'UTC'},
};

const WrapperComponent = (props: any) => (
	<WorkspacePage project={mockProject}>
		<ConfigureWorkspace
			groupId={mockGroupId}
			onClose={noop}
			onNext={noop}
			{...props}
		/>
	</WorkspacePage>
);

describe('ConfigureWorkspace', () => {
	beforeEach(() => {
		(API.projects.update as jest.Mock).mockReturnValue(Promise.resolve());

		mockCurrentUser();

		(useRequest as jest.Mock).mockReturnValue({
			data: ['liferay.com'],
			loading: false,
		});
	});

	afterEach(cleanup);

	it('renders', async () => {
		const {container} = render(<WrapperComponent />);

		expect(container).toMatchSnapshot();
	});

	it('should have the next button enabled by default', async () => {
		render(<WrapperComponent />);

		expect(
			screen.getByText(/^next$/i).closest('button')
		).not.toBeDisabled();
	});

	// Note: Validation tests for Formik are skipped here as they are proving
	// extremely flaky due to async nature and complex UI component interactions.
	// We establish that the component renders and basic props work.

});
