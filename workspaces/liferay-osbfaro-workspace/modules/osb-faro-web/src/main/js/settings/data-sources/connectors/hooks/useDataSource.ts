import {createDataSource, updateDataSource} from '../mutations';

export const useDataSource = ({groupId}: {groupId: string}) => {
	const createConnectorDataSource = (values: {
		authScheme: string;
		inputs: {[key: string]: string};
		name: string;
		providerType: string;
	}) => {
		return createDataSource({...values, groupId});
	};

	const updateConnectorDataSource = (values: {
		authScheme?: string;
		id: string;
		inputs?: {[key: string]: string};
		name?: string;
	}) => {
		return updateDataSource({...values, groupId});
	};

	return {
		createConnectorDataSource,
		updateConnectorDataSource,
	};
};
