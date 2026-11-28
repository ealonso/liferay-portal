import middleware from 'shared/store/configure-middleware';
import React from 'react';
import reducers from 'shared/reducers';
import {DistributionTab, RemoteData} from 'shared/util/records';
import {createStore} from 'redux';
import {fromJS, List} from 'immutable';
import {Provider} from 'react-redux';
import {render} from '@testing-library/react';
import {WorkspacePage} from './mock-page-context';

export function toRD(data) {
	return new RemoteData({data, loading: false});
}

export const mockStoreData = fromJS({
	distributions: {
		individualsDashboard: toRD({items: [], total: 0})
	},
	preferences: {
		group: {
			distributionCardTabs: {
				123: toRD(new List([])),
				individualsDashboard: toRD(
					new List([
						new DistributionTab({
							context: 'demographics',
							id: 'streets',
							numberOfBins: 0,
							propertyId: '379649776998500415',
							propertyType: 'Text',
							title: 'Streets'
						})
					])
				)
			}
		},
		user: {
			defaultChannelId: toRD('321320')
		}
	}
});

export default function mockStore(
	initialState = mockStoreData,
	reducer = reducers
) {
	return createStore(reducer, initialState, middleware);
}

export function renderWithStore(Component, props, mapStore = s => s) {
	return render(
		<WorkspacePage>
			<Provider store={mockStore(mapStore(mockStoreData))}>
				<Component key='child' {...props} />
			</Provider>
		</WorkspacePage>
	);
}
