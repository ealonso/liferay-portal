import * as breadcrumbs from 'shared/util/breadcrumbs';
import BasePage from 'settings/components/base-page/BasePage';
import ClayAlert from '@clayui/alert';
import ClayButton from '@clayui/button';
import ConnectorDataSourceForm from './components/ConnectorDataSourceForm';
import Form from 'shared/components/form';
import Loading from 'shared/components/Loading';
import React, {useState} from 'react';
import RouteNotFound from 'shared/components/RouteNotFound';
import {addAlert} from 'shared/util/alerts';
import {Alert} from 'shared/types';
import {Card} from 'shared/components/revamping/Card';
import {ConnectorStatus} from 'settings/components/3rd-party-connector/types';
import {DataSource} from 'shared/util/records';
import {DataSourceEditableTitle} from 'settings/components/data-source/DataSourceEditableTitle';
import {fetch} from 'shared/api/data-source';
import {
	findAuthScheme,
	getChangedInputs,
	getInitialValues,
	IConnectorFormValues,
	withDataSourceValues,
} from './utils/connectorForm';
import {getConnectorStatus} from 'settings/components/3rd-party-connector/getConnectorStatus';
import {getConnectorStatusDisplay} from 'settings/components/3rd-party-connector/getConnectorStatusDisplay';
import {setUriQueryValues} from 'shared/util/url';
import {useConnector, useDataSource, useDataSourceInputs} from './hooks';
import {usePageConfig} from 'shared/context/pageConfig';

interface IConnectorEditPageProps {
	dataSource: DataSource;
}

export const ConnectorEditPage: React.FC<IConnectorEditPageProps> = ({
	dataSource: initialDataSource,
}) => {
	const pageConfig = usePageConfig();

	const {currentUser, deleteDataSourceURL, groupId = ''} = pageConfig;

	const [dataSource, setDataSource] = useState(initialDataSource);
	const [errorMessage, setErrorMessage] = useState<string>();

	const id = dataSource.id ?? '';

	const {connector, isLoadingConnector} = useConnector({
		groupId,
		providerType: dataSource.providerType ?? '',
	});
	const {dataSourceInputs, isLoadingDataSourceInputs} = useDataSourceInputs(
		{groupId, id}
	);
	const {updateConnectorDataSource} = useDataSource({groupId});

	if (isLoadingConnector || isLoadingDataSourceInputs) {
		return <Loading />;
	}

	if (!connector) {
		return <RouteNotFound />;
	}

	const refreshDataSource = async () => {
		const newDataSource = await fetch({groupId, id});

		setDataSource(new DataSource(newDataSource));
	};

	const initialValues = getInitialValues(
		connector.authSchemes,
		connector.name,
		dataSourceInputs
	);

	const handleSubmit = async (values: IConnectorFormValues) => {
		const authScheme = findAuthScheme(
			connector.authSchemes,
			values.authScheme
		);

		setErrorMessage(undefined);

		try {
			await updateConnectorDataSource({
				authScheme: authScheme.key,
				id,
				inputs: getChangedInputs(
					withDataSourceValues(authScheme, dataSourceInputs),
					initialValues.inputs[authScheme.key],
					values.inputs[authScheme.key]
				),
				name: values.name,
			});

			await refreshDataSource();
		}
		catch {
			setErrorMessage(
				Liferay.Language.get(
					'there-was-an-error-processing-your-request.-try-again.-if-the-problem-persists,-please-contact-support'
				)
			);

			return;
		}

		addAlert({
			alertType: Alert.Types.Success,
			message: Liferay.Language.get('the-data-source-was-updated-successfully'),
		});
	};

	const {display, label} = getConnectorStatusDisplay(dataSource);

	return (
		<BasePage
			breadcrumbItems={[
				breadcrumbs.getDataSources(pageConfig),
				breadcrumbs.getDataSourceName(
					{
						active: true,
						label: dataSource.name ?? '',
					},
					pageConfig
				),
			]}
			documentTitle={Liferay.Language.get('configure-data-source')}
		>
			<DataSourceEditableTitle
				dataSource={dataSource}
				description={`${Liferay.Language.get('id').toUpperCase()}: ${id}`}
				displayType={display}
				editable={currentUser.isAdmin()}
				groupId={groupId}
				label={label}
				onUpdateName={async (name: string) => {
					await updateConnectorDataSource({id, name});

					await refreshDataSource();
				}}
			/>

			{getConnectorStatus(dataSource) === ConnectorStatus.Inactive &&
				dataSource.stateMessage && (
					<ClayAlert
						displayType="warning"
						title={Liferay.Language.get('warning')}
					>
						{dataSource.stateMessage}
					</ClayAlert>
				)}

			<Form<IConnectorFormValues>
				enableReinitialize
				initialValues={initialValues}
				onSubmit={handleSubmit}
			>
				<ConnectorDataSourceForm
					authSchemes={connector.authSchemes}
					connectorName={connector.name}
					dataSourceId={id}
					dataSourceInputs={dataSourceInputs}
					errorMessage={errorMessage}
					isConnected
					providerType={dataSource.providerType ?? ''}
				/>
			</Form>

			{currentUser.isAdmin() && (
				<Card title={Liferay.Language.get('delete-data-source')}>
					<ClayButton
						displayType="danger"
						onClick={() =>
							Liferay.Util.navigate(
								setUriQueryValues({id}, deleteDataSourceURL)
							)
						}
						outline
					>
						{Liferay.Language.get('delete-data-source')}
					</ClayButton>
				</Card>
			)}
		</BasePage>
	);
};

export default ConnectorEditPage;
