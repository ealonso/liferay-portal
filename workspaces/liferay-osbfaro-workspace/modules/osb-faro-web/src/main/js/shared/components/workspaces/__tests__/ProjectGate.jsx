jest.mock(
	'shared/components/workspaces/SuccessDisplay',
	() => () => 'SuccessDisplay'
);

jest.mock(
	'shared/components/workspaces/ErrorDisplay',
	() =>
		({errorType}) =>
			`WorkspacesErrorDisplay ${errorType}`
);

jest.mock(
	'shared/components/workspaces/ActivatingDisplay',
	() => () => 'ActivatingDisplay'
);

jest.mock('shared/pages/WorkspaceNotFound', () => () => 'WorkspaceNotFound');

import ProjectGate from '../ProjectGate';
import React from 'react';
import {mockProject} from 'test/data';
import {ProjectStates} from 'shared/util/constants';
import {render, screen} from '@testing-library/react';
import {WorkspacePage} from 'test/mock-page-context';

const renderGate = (project) =>
	render(
		<WorkspacePage project={project}>
			<ProjectGate>{'workspace page'}</ProjectGate>
		</WorkspacePage>
	);

describe('ProjectGate', () => {
	it.each([ProjectStates.Ready, ProjectStates.Scheduled])(
		'renders the page of a %s workspace',
		(state) => {
			renderGate(mockProject('23', {state}));

			expect(screen.getByText('workspace page')).toBeInTheDocument();
		}
	);

	it('renders the success display while the workspace is being created', () => {
		renderGate(mockProject('23', {state: ProjectStates.NotReady}));

		expect(screen.getByText('SuccessDisplay')).toBeInTheDocument();
	});

	it.each([
		ProjectStates.Maintenance,
		ProjectStates.Unavailable,
		ProjectStates.Deactivated,
	])('renders the error display of a %s workspace', (state) => {
		renderGate(mockProject('23', {state}));

		expect(
			screen.getByText(`WorkspacesErrorDisplay ${state}`)
		).toBeInTheDocument();
	});

	it('renders the activating display while the workspace is activating', () => {
		renderGate(mockProject('23', {state: ProjectStates.Activating}));

		expect(screen.getByText('ActivatingDisplay')).toBeInTheDocument();
	});

	it('renders WorkspaceNotFound when the page has no workspace', () => {
		renderGate(null);

		expect(screen.getByText('WorkspaceNotFound')).toBeInTheDocument();
	});
});
