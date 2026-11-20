import configureStore from 'shared/store/store-dev';
import Interests from '../Interests';
import React from 'react';
import {MockedProvider} from '@apollo/client/testing';
import {mockPreferenceReq, mockTimeRangeReq} from 'test/graphql-data';
import {Provider} from 'react-redux';
import {ChannelContext} from 'shared/context/channel';
import {mockChannelContext} from 'test/mock-channel-context';
import {render, screen} from '@testing-library/react';
import {waitForLoadingToBeRemoved} from 'test/helpers';
import {WorkspacePage} from 'test/mock-page-context';

const DefaultComponent = ({
	channel = mockChannelContext(),
	mocks = [mockTimeRangeReq(), mockPreferenceReq()],
	...props
}) => (
	<Provider store={configureStore()}>
		<WorkspacePage friendlyURL="/site-interests">
			<MockedProvider mocks={mocks}>
				<ChannelContext.Provider value={channel}>
					<Interests
						router={{params: {groupId: '23'}, query: {}}}
						{...props}
					/>
				</ChannelContext.Provider>
			</MockedProvider>
		</WorkspacePage>
	</Provider>
);

describe('Sites Dashboard Interests', () => {
	it('render', async () => {
		const {container} = render(<DefaultComponent />);

		await waitForLoadingToBeRemoved(container);

		expect(container).toMatchSnapshot();
	});

	it('leaves out the channel title while no channel is selected', async () => {
		render(
			<DefaultComponent channel={{channels: [], selectedChannel: null}} />
		);

		await waitForLoadingToBeRemoved();

		expect(
			screen.getByRole('button', {name: /^last 30 days$/i})
		).toBeInTheDocument();
		expect(
			screen.queryByText(/^interest topics on/i)
		).not.toBeInTheDocument();
	});
});
