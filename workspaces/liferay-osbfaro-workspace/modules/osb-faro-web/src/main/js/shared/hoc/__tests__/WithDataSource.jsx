import * as API from 'shared/api';
import React from 'react';
import withDataSource from '../WithDataSource';
import {render, screen} from '@testing-library/react';
import {WorkspacePage} from 'test/mock-page-context';

describe('WithDataSource', () => {
	it('fetches the data source of the page and passes it to the component', async () => {
		API.dataSource.fetch.mockReturnValueOnce(
			Promise.resolve({id: 'test', name: 'Liferay DXP'})
		);

		const WrappedComponent = withDataSource(
			({dataSource}) => dataSource.name
		);

		render(
			<WorkspacePage>
				<WrappedComponent groupId="23" id="test" />
			</WorkspacePage>
		);

		expect(await screen.findByText('Liferay DXP')).toBeInTheDocument();
		expect(API.dataSource.fetch).toHaveBeenCalledWith({
			groupId: '23',
			id: 'test'
		});
	});
});
