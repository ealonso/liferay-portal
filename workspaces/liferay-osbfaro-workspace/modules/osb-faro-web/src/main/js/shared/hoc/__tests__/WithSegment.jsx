import * as API from 'shared/api';
import React from 'react';
import withSegment from '../WithSegment';
import {render, screen} from '@testing-library/react';
import {WorkspacePage} from 'test/mock-page-context';

describe('WithSegment', () => {
	it('fetches the segment of the page and passes it to the component', async () => {
		API.individualSegment.fetch.mockReturnValueOnce(
			Promise.resolve({id: 'test', name: 'Active Buyers'})
		);

		const WrappedComponent = withSegment(({segment}) => segment.name);

		render(
			<WorkspacePage>
				<WrappedComponent groupId="23" id="test" />
			</WorkspacePage>
		);

		expect(await screen.findByText('Active Buyers')).toBeInTheDocument();
		expect(API.individualSegment.fetch).toHaveBeenCalledWith({
			groupId: '23',
			includeReferencedObjects: false,
			segmentId: 'test'
		});
	});
});
