import {fetchDataSourceInputs} from '../queries';
import {useRequest} from 'shared/hooks/useRequest';

export const useDataSourceInputs = ({
	groupId,
	id,
}: {
	groupId: string;
	id: string;
}) => {
	const {data, error, loading, refetch} = useRequest({
		dataSourceFn: fetchDataSourceInputs,
		variables: {groupId, id},
	});

	return {
		dataSourceInputs: data ?? undefined,
		error,
		isLoadingDataSourceInputs: loading,
		refetchDataSourceInputs: refetch,
	};
};
