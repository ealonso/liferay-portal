import ErrorPage from '../pages/ErrorPage';
import Loading from 'shared/components/Loading';
import React, {useEffect, useState} from 'react';
import {fromJS} from 'immutable';
import {get, isFunction} from 'lodash';
import {getStatusErrorPageProps} from './WithAction';
import {usePageConfig} from 'shared/context/pageConfig';

/**
 * HOC that fetches the entity a page shows and renders its loading and error
 * states.
 * @param {function} requestFn - Returns a Promise with the entity, given the
 * props of the component.
 * @param {function} Record - The Immutable record the entity is wrapped in.
 * @param {object} options
 * @param {string} options.propName - The prop the entity is passed in.
 * @param {object|function} options.errorPageProps - The props passed to
 * ErrorPage. If this is a function, it is passed the channelId, groupId and
 * pageConfig, and is expected to return the props.
 * @returns {Function} - The new component
 */
export default (requestFn, Record, {errorPageProps = {}, propName}) =>
	(WrappedComponent) =>
		(props) => {
			const {channelId, className, groupId} = props;

			const pageConfig = usePageConfig();

			const [state, setState] = useState({
				data: null,
				errorStatus: null,
				failed: false,
			});

			useEffect(() => {
				let ignore = false;

				requestFn(props)
					.then((data) => {
						if (!ignore) {
							setState({
								data: new Record(fromJS(data)),
								errorStatus: null,
								failed: false,
							});
						}
					})
					.catch((error) => {
						if (!ignore) {
							setState({
								data: null,
								errorStatus: get(error, ['status'], null),
								failed: true,
							});
						}
					});

				return () => {
					ignore = true;
				};
			}, []);

			if (state.failed) {
				return (
					<ErrorPage
						className={className}
						{...getStatusErrorPageProps(state.errorStatus)}
						{...(isFunction(errorPageProps)
							? errorPageProps({channelId, groupId, pageConfig})
							: errorPageProps)}
					/>
				);
			}

			if (!state.data) {
				return <Loading className={className} />;
			}

			return <WrappedComponent {...props} {...{[propName]: state.data}} />;
		};
