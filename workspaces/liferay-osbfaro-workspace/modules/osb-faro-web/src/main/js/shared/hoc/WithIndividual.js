import * as API from 'shared/api';
import withEntity from './WithEntity';
import {Individual} from '../util/records';

export default withEntity(
	({channelId, groupId, id}) =>
		API.individuals.fetch({channelId, groupId, individualId: id}),
	Individual,
	{
		errorPageProps: ({pageConfig}) => ({
			href: pageConfig.individualsURL,
			linkLabel: Liferay.Language.get('go-to-individuals'),
			message: Liferay.Language.get(
				'the-individual-you-are-looking-for-does-not-exist'
			),
			subtitle: Liferay.Language.get('individual-was-not-found'),
		}),
		propName: 'individual',
	}
);
