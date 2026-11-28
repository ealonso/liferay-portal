import distributions from './distributions';
import normalizer from './normalizer';
import preferences from './preferences';
import {combineReducers} from 'redux-immutable';
import {composeReducers} from 'redux-toolbox';

export default composeReducers(
	normalizer,
	combineReducers({
		distributions,
		preferences,
	})
);
