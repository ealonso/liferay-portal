jest.mock('../mutations/createDataSource', () => ({
	createDataSource: jest.fn(() => Promise.resolve({id: '42'})),
}));

jest.mock('../queries/fetchConnector', () => ({
	fetchConnector: jest.fn(),
}));

jest.mock('../queries/fetchDataSourceInputs', () => ({
	fetchDataSourceInputs: jest.fn(),
}));

jest.mock('../queries/fetchG2Products', () => ({
	fetchG2Products: jest.fn(),
}));

import ConnectorCreatePage from '../ConnectorCreatePage';
import ConnectorEditPage from '../ConnectorEditPage';
import React from 'react';
import {createDataSource} from '../mutations/createDataSource';
import {DataSource} from 'shared/util/records';
import {fetchConnector} from '../queries/fetchConnector';
import {fetchDataSourceInputs} from '../queries/fetchDataSourceInputs';
import {fetchG2Products} from '../queries/fetchG2Products';
import {fireEvent, render, screen, waitFor} from 'test/render';
import {
	G2,
	makeAuthScheme,
	makeConnectorInput,
} from '../__fixtures__/connectors';
import {WorkspacePage} from 'test/mock-page-context';

const G2_PRODUCTS = [
	{id: 'f24491ad', name: 'Analytics Cloud'},
	{id: 'a8c2e7f1', name: 'Liferay DXP'},
];

const enterAPIToken = async () => {
	fireEvent.change(await screen.findByLabelText(/API Token/), {
		target: {value: 'secret'},
	});
};

const renderConnectorCreatePage = () =>
	render(
		<ConnectorCreatePage groupId="23" providerType={G2.providerType} />,
		{wrapper: WorkspacePage}
	);

describe('G2ProductInputField', () => {
	beforeEach(() => {
		(fetchConnector as jest.Mock).mockResolvedValue(G2);
	});

	afterEach(() => jest.clearAllMocks());

	it('the user cannot pick a product before entering the API token', async () => {
		renderConnectorCreatePage();

		expect(
			await screen.findByRole('combobox', {name: 'Product'})
		).toBeDisabled();
	});

	it('the user picks the product among the products of their API token', async () => {
		(fetchG2Products as jest.Mock).mockResolvedValue(G2_PRODUCTS);

		renderConnectorCreatePage();

		await enterAPIToken();

		await waitFor(() =>
			expect(
				screen.getByRole('combobox', {name: 'Product'})
			).toBeEnabled()
		);

		fireEvent.click(screen.getByRole('combobox', {name: 'Product'}));
		fireEvent.click(
			await screen.findByRole('option', {name: 'Liferay DXP'})
		);

		fireEvent.change(screen.getByLabelText(/Data Source Name/i), {
			target: {value: 'My G2'},
		});

		fireEvent.click(screen.getByRole('button', {name: /^connect$/i}));

		await waitFor(() =>
			expect(createDataSource).toHaveBeenCalledWith(
				expect.objectContaining({
					inputs: {APIToken: 'secret', ProductId: 'a8c2e7f1'},
				})
			)
		);
	});

	it('the user cannot pick a product after clearing the API token', async () => {
		(fetchG2Products as jest.Mock).mockResolvedValue(G2_PRODUCTS);

		renderConnectorCreatePage();

		await enterAPIToken();

		await waitFor(() =>
			expect(
				screen.getByRole('combobox', {name: 'Product'})
			).toBeEnabled()
		);

		fireEvent.change(screen.getByLabelText(/API Token/), {
			target: {value: ''},
		});

		await waitFor(() =>
			expect(
				screen.getByRole('combobox', {name: 'Product'})
			).toBeDisabled()
		);
	});

	it('the user enters the product ID when G2 lists no products', async () => {
		(fetchG2Products as jest.Mock).mockResolvedValue([]);

		renderConnectorCreatePage();

		await enterAPIToken();

		expect(
			await screen.findByRole('textbox', {name: /Product/})
		).toBeInTheDocument();
		expect(
			screen.getByText(
				/^g2 does not list the products of this api token\. enter the product id\.$/i
			)
		).toBeInTheDocument();
		expect(
			screen.queryByRole('combobox', {name: 'Product'})
		).not.toBeInTheDocument();
	});

	it('the user enters the product ID when listing the products fails', async () => {
		(fetchG2Products as jest.Mock).mockRejectedValue(
			new Error('Forbidden')
		);

		renderConnectorCreatePage();

		await enterAPIToken();

		expect(
			await screen.findByRole('textbox', {name: /Product/})
		).toBeInTheDocument();
	});

	it('the user sees the products of the saved API token when editing', async () => {
		(fetchDataSourceInputs as jest.Mock).mockResolvedValue({
			authScheme: makeAuthScheme({key: 'API_TOKEN', label: 'API token'}),
			inputs: [
				makeConnectorInput({
					hasValue: true,
					key: 'APIToken',
					label: 'API Token',
					secret: true,
				}),
				makeConnectorInput({
					hasValue: true,
					key: 'ProductId',
					label: 'Product',
					value: 'f24491ad',
				}),
			],
		});
		(fetchG2Products as jest.Mock).mockResolvedValue(G2_PRODUCTS);

		render(
			<ConnectorEditPage
				dataSource={
					new DataSource({
						id: '7',
						name: 'My G2',
						providerType: G2.providerType,
						status: 'ACTIVE',
					})
				}
			/>,
			{wrapper: WorkspacePage}
		);

		await waitFor(() =>
			expect(
				screen.getByRole('combobox', {name: 'Product'})
			).toHaveTextContent('Analytics Cloud')
		);
	});
});
