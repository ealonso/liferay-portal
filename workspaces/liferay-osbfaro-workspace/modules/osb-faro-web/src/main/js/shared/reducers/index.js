import distributions from './distributions';
import normalizer from './normalizer';
import preferences from './preferences';
import projects from './projects';
import {combineReducers} from 'redux-immutable';
import {composeReducers} from 'redux-toolbox';

export default composeReducers(
	normalizer,
	combineReducers({
		distributions,
		preferences,
		projects,
	})
);
