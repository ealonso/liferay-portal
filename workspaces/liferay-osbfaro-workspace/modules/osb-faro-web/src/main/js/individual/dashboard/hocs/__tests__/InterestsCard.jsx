import InterestsCard from '../InterestsCard';
import React from 'react';
import {act, cleanup, render} from '@testing-library/react';
import {
	mockCompositionBag,
	mockIndividualInterestsReq
} from 'test/graphql-data';
import {MockedProvider} from '@apollo/client/testing';
import {omit} from 'lodash';
import {WorkspacePage} from 'test/mock-page-context';

describe('InterestsCard', () => {
	afterEach(cleanup);

	it('renders', async () => {
		const {findByText} = render(
			<MockedProvider
				mocks={[
					mockIndividualInterestsReq(variables =>
						omit(variables, 'keywords')
					)
				]}
			>
				<WorkspacePage channelId='456' groupId='123'>
					<InterestsCard />
				</WorkspacePage>
			</MockedProvider>
		);

		await act(async () => {
			await jest.advanceTimersByTimeAsync(0);
		});

		expect(
			await findByText(/^top interests as of yesterday$/i)
		).toBeInTheDocument();
	});

	it('renders with empty data', async () => {
		const {findByText} = render(
			<MockedProvider
				mocks={[
					mockIndividualInterestsReq(
						variables => omit(variables, 'keywords'),
						{
							data: mockCompositionBag({
								compositionBagName: 'individualInterests',
								compositions: []
							})
						}
					)
				]}
			>
				<WorkspacePage channelId='456' groupId='123'>
					<InterestsCard />
				</WorkspacePage>
			</MockedProvider>
		);

		await act(async () => {
			await jest.advanceTimersByTimeAsync(0);
		});

		expect(
			await findByText(/^no interests were found\.$/i)
		).toBeInTheDocument();
	});
});
