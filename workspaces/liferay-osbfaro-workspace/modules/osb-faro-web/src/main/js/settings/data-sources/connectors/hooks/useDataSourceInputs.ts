import {fetchDataSourceInputs} from '../queries/fetchDataSourceInputs';
import {useRequest} from 'shared/hooks/useRequest';

export const useDataSourceInputs = ({
	groupId,
	id,
}: {
	groupId: string;
	id: string;
}) => {
	const {data, error, loading} = useRequest({
		dataSourceFn: fetchDataSourceInputs,
		variables: {groupId, id},
	});

	return {
		dataSourceInputs: data ?? undefined,
		hasDataSourceInputsError: error,
		isLoadingDataSourceInputs: loading,
	};
};
