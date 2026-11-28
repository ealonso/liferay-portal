import {Distribution} from 'shared/util/records';
import {fromJS, Map} from 'immutable';
import {keys} from 'lodash';

export default (state = new Map(), action) => {
	const {meta, payload} = action;

	const distributions = payload?.entities?.distributions;

	if (!distributions) {
		return state;
	}

	return keys(distributions).reduce(
		(result, id) =>
			result.setIn(
				['distributions', id],
				new Distribution(
					fromJS({
						data: distributions[id].data,
						fieldMappingFieldName: meta.fieldMappingFieldName,
						loading: false,
					})
				)
			),
		state
	);
};
