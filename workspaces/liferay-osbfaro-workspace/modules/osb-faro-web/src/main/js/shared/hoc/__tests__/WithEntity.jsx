import React from 'react';
import withEntity from '../WithEntity';
import {render, screen} from '@testing-library/react';
import {Segment} from 'shared/util/records';
import {WorkspacePage} from 'test/mock-page-context';

const renderEntity = (requestFn) => {
	const WrappedComponent = withEntity(requestFn, Segment, {
		errorPageProps: {
			message: 'The segment you are looking for does not exist.'
		},
		propName: 'segment'
	})(({segment}) => segment.name);

	return render(
		<WorkspacePage>
			<WrappedComponent groupId="23" id="test" />
		</WorkspacePage>
	);
};

describe('withEntity', () => {
	it('shows a loading indicator until the entity arrives', async () => {
		renderEntity(() => Promise.resolve({name: 'Active Buyers'}));

		expect(screen.queryByText('Active Buyers')).toBeNull();
		expect(await screen.findByText('Active Buyers')).toBeInTheDocument();
	});

	it('passes the props of the component to the request', async () => {
		const requestFn = jest.fn(() => Promise.resolve({name: 'Active Buyers'}));

		renderEntity(requestFn);

		await screen.findByText('Active Buyers');

		expect(requestFn).toHaveBeenCalledWith({groupId: '23', id: 'test'});
	});

	it('shows the error page of the entity when the request fails', async () => {
		renderEntity(() => Promise.reject({status: 404}));

		expect(
			await screen.findByText(
				'The segment you are looking for does not exist.'
			)
		).toBeInTheDocument();
	});

	it('tells the user that they lack permission when the request is forbidden', async () => {
		renderEntity(() => Promise.reject({status: 403}));

		expect(await screen.findByText('403')).toBeInTheDocument();
	});
});
