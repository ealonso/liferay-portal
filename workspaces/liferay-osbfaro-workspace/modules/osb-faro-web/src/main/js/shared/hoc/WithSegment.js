import * as API from 'shared/api';
import withEntity from './WithEntity';
import {Segment} from '../util/records';

export const withSegment = (includeReferencedObjects = false) =>
	withEntity(
		({groupId, id}) =>
			API.individualSegment.fetch({
				groupId,
				includeReferencedObjects,
				segmentId: id,
			}),
		Segment,
		{
			errorPageProps: ({pageConfig}) => ({
				href: pageConfig.segmentsURL,
				linkLabel: Liferay.Language.get('go-to-segments'),
				message: Liferay.Language.get(
					'the-segment-you-are-looking-for-does-not-exist'
				),
				subtitle: Liferay.Language.get('segment-was-not-found'),
			}),
			propName: 'segment',
		}
	);

export default withSegment();
