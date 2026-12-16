import {createDataSource} from '../mutations/createDataSource';
import {updateDataSource} from '../mutations/updateDataSource';

export const useDataSource = ({groupId}: {groupId: string}) => {
	const createConnectorDataSource = (values: {
		authScheme: string;
		inputs: {[key: string]: string};
		name: string;
		providerType: string;
	}) => createDataSource({...values, groupId});

	const updateConnectorDataSource = (values: {
		authScheme?: string;
		id: string;
		inputs?: {[key: string]: string};
		name?: string;
	}) => updateDataSource({...values, groupId});

	return {
		createConnectorDataSource,
		updateConnectorDataSource,
	};
};
