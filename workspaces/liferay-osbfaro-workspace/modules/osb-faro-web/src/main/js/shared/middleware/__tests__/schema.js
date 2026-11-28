import {getDistributionSchema} from 'shared/middleware/schema';
import {normalize} from 'normalizr';

describe('Schema', () => {
	describe('getDistributionSchema', () => {
		it('should normalize distribution data', () => {
			const payload = [{count: 2, values: ['foo', 'bar']}];

			expect(normalize(payload, getDistributionSchema(3))).toMatchObject({
				entities: {
					distributions: {
						3: {
							data: payload,
						},
					},
				},
			});
		});
	});
});
