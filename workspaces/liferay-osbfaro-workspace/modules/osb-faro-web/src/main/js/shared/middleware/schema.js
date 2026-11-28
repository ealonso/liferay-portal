import {schema} from 'normalizr';

function processStrategy(entity) {
	return {data: entity};
}

export const project = (groupId) =>
	new schema.Entity(
		'projects',
		{},
		{
			idAttribute: ({groupId: id}) => groupId || id,
			processStrategy,
		}
	);

export const projects = new schema.Array(project);

/**
 * Returns the normalization schema for an entity's distribution. The
 * reason we need to take the contactsEntityId is that there is nothing
 * in the response that we can use to identify to what the data belongs
 * to. Eventually, we will want to refactor this to probably not rely
 * on the normalizer reducer at all
 */
export function getDistributionSchema(individualSegmentId) {
	return new schema.Entity(
		'distributions',
		{},
		{
			idAttribute: () => individualSegmentId,
			processStrategy,
		}
	);
}
