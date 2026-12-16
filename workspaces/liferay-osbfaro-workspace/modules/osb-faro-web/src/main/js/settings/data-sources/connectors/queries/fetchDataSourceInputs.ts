import sendRequest from 'shared/util/request';
import {GetDataSourceInputsResponse} from '../utils/types';

export const fetchDataSourceInputs = ({
	groupId,
	id,
}: {
	groupId: string;
	id: string;
}): Promise<GetDataSourceInputsResponse> =>
	sendRequest({
		method: 'GET',
		path: `contacts/${groupId}/data_source/${id}/inputs`,
	});
