import * as API from 'shared/api';
import React from 'react';
import withIndividual from '../WithIndividual';
import {render, screen} from '@testing-library/react';
import {WorkspacePage} from 'test/mock-page-context';

describe('WithIndividual', () => {
	it('fetches the individual of the page and passes it to the component', async () => {
		API.individuals.fetch.mockReturnValueOnce(
			Promise.resolve({id: 'test', name: 'Jane Doe'})
		);

		const WrappedComponent = withIndividual(
			({individual}) => individual.name
		);

		render(
			<WorkspacePage>
				<WrappedComponent channelId="123" groupId="23" id="test" />
			</WorkspacePage>
		);

		expect(await screen.findByText('Jane Doe')).toBeInTheDocument();
		expect(API.individuals.fetch).toHaveBeenCalledWith({
			channelId: '123',
			groupId: '23',
			individualId: 'test'
		});
	});
});
