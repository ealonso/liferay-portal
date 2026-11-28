import HelpWidget from '../HelpWidget';
import mockStore from 'test/mock-store';
import React from 'react';
import {Provider} from 'react-redux';
import {fireEvent, render, screen} from '@testing-library/react';
import {MockedProvider} from '@apollo/client/testing';
import {PLANS} from 'shared/util/subscriptions';
import {mockProject} from 'test/data';
import {WorkspacePage} from 'test/mock-page-context';

describe('HelpWidget', () => {
	it('should render', () => {
		const {getByRole} = render(
			<Provider store={mockStore()}><WorkspacePage>
				<HelpWidget />
			</WorkspacePage></Provider>
		);

		expect(getByRole('button', {name: /^help$/i})).toBeInTheDocument();
	});

	it('should render a dropdown', () => {
		const {getByText} = render(
			<Provider store={mockStore()}><WorkspacePage>
				<HelpWidget />
			</WorkspacePage></Provider>
		);

		expect(getByText(/^report an issue$/i)).toBeTruthy();
	});

	it('should open the report an issue modal on the basic plan', async () => {
		render(
			<Provider store={mockStore()}>
				<WorkspacePage
					project={mockProject('23', {
						faroSubscription: {name: PLANS.basic.name}
					})}
				>
				<MockedProvider>
					<HelpWidget groupId='23' />
				</MockedProvider>
			</WorkspacePage></Provider>
		);

		expect(screen.queryByRole('dialog')).toBeNull();

		fireEvent.click(screen.getByRole('button', {name: /^help$/i}));
		fireEvent.click(screen.getByText(/^report an issue$/i));

		expect(await screen.findByRole('dialog')).toBeInTheDocument();
	});
});
