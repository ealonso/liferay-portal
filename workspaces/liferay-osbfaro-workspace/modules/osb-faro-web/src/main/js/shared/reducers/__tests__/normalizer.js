import reducer from '../normalizer';
import {Map} from 'immutable';
import {mockProject} from 'test/data';

describe('Normalizer Reducer', () => {
	it('should update store with normalized entities', () => {
		const action = {
			payload: {
				entities: {
					projects: {15: mockProject(15)},
				},
			},
		};

		const state = reducer(new Map(), action);

		expect(state).toMatchSnapshot();
	});

	it('should return the original state if no entities key is found', () => {
		const initialState = new Map();

		const state = reducer(initialState, {});

		expect(state).toBe(initialState);
	});

	it('should return a Map by default', () => {
		const state = reducer(undefined, {});

		expect(state).toBeInstanceOf(Map);
	});
});
