jest.mock('../mutations/updateDataSource', () => ({
	updateDataSource: jest.fn(() => Promise.resolve({id: '7'})),
}));

jest.mock('../queries/fetchConnector', () => ({
	fetchConnector: jest.fn(),
}));

jest.mock('../queries/fetchDataSourceInputs', () => ({
	fetchDataSourceInputs: jest.fn(),
}));

jest.mock('shared/api/data-source', () => ({
	fetch: jest.fn(),
}));

jest.mock('settings/components/data-source/DataSourceEditableTitle', () => ({
	DataSourceEditableTitle: ({onUpdateName}: any) => (
		<button
			data-testid="trigger-update-name"
			onClick={() => onUpdateName('Renamed Data Source')}
			type="button"
		/>
	),
}));

import ConnectorEditPage from '../ConnectorEditPage';
import React from 'react';
import {DataSource} from 'shared/util/records';
import {fetch} from 'shared/api/data-source';
import {fetchConnector} from '../queries/fetchConnector';
import {fetchDataSourceInputs} from '../queries/fetchDataSourceInputs';
import {fireEvent, render, screen, waitFor} from 'test/render';
import {
	makeAuthScheme,
	makeConnectorInput,
	ORACLE,
} from '../__fixtures__/connectors';
import {updateDataSource} from '../mutations/updateDataSource';
import {WorkspacePage} from 'test/mock-page-context';

const DATA_SOURCE = {
	id: '7',
	name: 'My Oracle',
	providerType: ORACLE.providerType,
	status: 'ACTIVE',
};

const DATA_SOURCE_INPUTS = {
	authScheme: makeAuthScheme({key: 'BASIC', label: 'Basic'}),
	inputs: [
		makeConnectorInput({
			hasValue: true,
			key: 'HostURL',
			label: 'Host URL',
			value: 'https://example-pod.fa.us2.oraclecloud.com',
		}),
		makeConnectorInput({
			hasValue: true,
			key: 'Password',
			label: 'Password',
			secret: true,
		}),
	],
};

const renderConnectorEditPage = (dataSource = {}) =>
	render(
		<ConnectorEditPage
			dataSource={new DataSource({...DATA_SOURCE, ...dataSource})}
		/>,
		{wrapper: WorkspacePage}
	);

describe('ConnectorEditPage', () => {
	beforeEach(() => {
		(fetch as jest.Mock).mockResolvedValue(DATA_SOURCE);
		(fetchConnector as jest.Mock).mockResolvedValue(ORACLE);
		(fetchDataSourceInputs as jest.Mock).mockResolvedValue(
			DATA_SOURCE_INPUTS
		);
	});

	afterEach(() => jest.clearAllMocks());

	it('the user sees the saved values, with the password left empty', async () => {
		renderConnectorEditPage();

		expect(await screen.findByLabelText(/Host URL/)).toHaveValue(
			'https://example-pod.fa.us2.oraclecloud.com'
		);
		expect(screen.getByLabelText(/Password/)).toHaveValue('');
	});

	it('the user saves only the fields they changed', async () => {
		renderConnectorEditPage();

		fireEvent.change(await screen.findByLabelText(/Host URL/), {
			target: {value: 'https://another-pod.fa.us2.oraclecloud.com'},
		});

		fireEvent.click(screen.getByRole('button', {name: /^save$/i}));

		await waitFor(() =>
			expect(updateDataSource).toHaveBeenCalledWith({
				authScheme: 'BASIC',
				groupId: '23',
				id: '7',
				inputs: {
					HostURL: 'https://another-pod.fa.us2.oraclecloud.com',
				},
				name: 'My Oracle',
			})
		);
		await waitFor(() =>
			expect(Liferay.Util.openToast).toHaveBeenCalledWith(
				expect.objectContaining({
					message: expect.stringMatching(
						/^the data source was updated successfully\.$/i
					),
					type: 'success',
				})
			)
		);
	});

	it('the user is told when saving fails and keeps what they entered', async () => {
		(updateDataSource as jest.Mock).mockRejectedValueOnce(
			new Error('Internal Server Error')
		);

		renderConnectorEditPage();

		fireEvent.change(await screen.findByLabelText(/Host URL/), {
			target: {value: 'https://another-pod.fa.us2.oraclecloud.com'},
		});

		fireEvent.click(screen.getByRole('button', {name: /^save$/i}));

		expect(
			await screen.findByText(
				/there was an error processing your request\./i
			)
		).toBeInTheDocument();
		expect(screen.getByLabelText(/Host URL/)).toHaveValue(
			'https://another-pod.fa.us2.oraclecloud.com'
		);
		expect(Liferay.Util.openToast).not.toHaveBeenCalled();
	});

	it('the user sees why an inactive data source stopped working', async () => {
		renderConnectorEditPage({
			stateMessage: 'The API token was revoked.',
			status: 'INACTIVE',
		});

		expect(
			await screen.findByText('The API token was revoked.')
		).toBeInTheDocument();
	});

	it('the user sees no warning while the data source is active', async () => {
		renderConnectorEditPage({stateMessage: 'The API token was revoked.'});

		expect(await screen.findByLabelText(/Host URL/)).toBeInTheDocument();
		expect(
			screen.queryByText('The API token was revoked.')
		).not.toBeInTheDocument();
	});

	it('the user renames the data source', async () => {
		renderConnectorEditPage();

		fireEvent.click(await screen.findByTestId('trigger-update-name'));

		await waitFor(() =>
			expect(updateDataSource).toHaveBeenCalledWith({
				groupId: '23',
				id: '7',
				name: 'Renamed Data Source',
			})
		);
	});

	it('the user sees the not found page when the connector does not exist', async () => {
		(fetchConnector as jest.Mock).mockResolvedValue(null);

		renderConnectorEditPage();

		expect(await screen.findByText('404')).toBeInTheDocument();
		expect(screen.queryByLabelText(/Host URL/)).not.toBeInTheDocument();
	});
});
