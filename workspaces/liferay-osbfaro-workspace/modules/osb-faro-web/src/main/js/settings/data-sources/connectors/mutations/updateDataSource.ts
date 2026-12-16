import sendRequest from 'shared/util/request';

export const updateDataSource = ({
	authScheme,
	groupId,
	id,
	inputs,
	name,
}: {
	authScheme?: string;
	groupId: string;
	id: string;
	inputs?: {[key: string]: string};
	name?: string;
}): Promise<{id: string}> =>
	sendRequest({
		data: {authScheme, inputs, name},
		method: 'PATCH',
		path: `contacts/${groupId}/data_source/${id}`,
	});
