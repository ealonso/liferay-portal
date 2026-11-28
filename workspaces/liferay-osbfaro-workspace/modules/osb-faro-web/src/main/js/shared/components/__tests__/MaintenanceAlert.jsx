import * as data from 'test/data';
import React from 'react';
import {cleanup, render} from '@testing-library/react';
import PageMaintenanceAlert, {MaintenanceAlert} from '../MaintenanceAlert';
import {Project} from 'shared/util/records';
import {ProjectStates} from 'shared/util/constants';
import {WorkspacePage} from 'test/mock-page-context';

const mockProject = data.getImmutableMock(Project, data.mockProject, '23', {
	state: ProjectStates.Scheduled,
	stateStartDate: data.getTimestamp()
});

describe('MaintenanceAlert', () => {
	afterEach(cleanup);

	it('should render', () => {
		const {container, queryByText} = render(
			<MaintenanceAlert project={new Project()} />
		);

		// No alert shown when project state is not Scheduled
		expect(
			container.querySelector('.maintenance-alert-root')
		).toBeInTheDocument();
		expect(queryByText(/^scheduled maintenance$/i)).toBeNull();
	});

	it('should render w/ maintenance alert', () => {
		const {getByText} = render(<MaintenanceAlert project={mockProject} />);

		// Alert should be shown when project state is Scheduled
		expect(getByText(/Scheduled Maintenance/)).toBeInTheDocument();
	});

	it('should render the scheduled date and time of the maintenance', () => {
		const project = data.getImmutableMock(Project, data.mockProject, '23', {
			state: ProjectStates.Scheduled,
			stateStartDate: Date.parse('2026-06-10T14:30:00Z')
		});

		const {getByText} = render(<MaintenanceAlert project={project} />);

		expect(
			getByText(
				'A system-wide maintenance has been scheduled to take place on Jun 10, 2026 at 2:30 PM.'
			)
		).toBeInTheDocument();
	});
});

describe('the maintenance alert of the page', () => {
	afterEach(cleanup);

	const stateStartDate = Date.parse('2026-06-10T14:30:00Z');

	const project = data.mockProject('23', {
		state: ProjectStates.Scheduled,
		stateStartDate
	});

	it('shows the maintenance scheduled for the workspace', () => {
		const {getByText} = render(
			<WorkspacePage project={project}>
				<PageMaintenanceAlert />
			</WorkspacePage>
		);

		expect(getByText(/Scheduled Maintenance/)).toBeInTheDocument();
	});

	it('hides the maintenance the user closed', () => {
		const {queryByText} = render(
			<WorkspacePage
				dismissedAlerts={{maintenanceDate: String(stateStartDate)}}
				project={project}
			>
				<PageMaintenanceAlert />
			</WorkspacePage>
		);

		expect(queryByText(/Scheduled Maintenance/)).toBeNull();
	});
});
