import * as API from 'shared/api';
import withEntity from './WithEntity';
import {DataSource} from '../util/records';

export default withEntity(
	({groupId, id}) => API.dataSource.fetch({groupId, id}),
	DataSource,
	{
		errorPageProps: ({pageConfig}) => ({
			href: pageConfig.dataSourcesURL,
			linkLabel: Liferay.Language.get('go-to-data-sources'),
			message: Liferay.Language.get(
				'the-data-source-you-are-looking-for-does-not-exist'
			),
			subtitle: Liferay.Language.get('data-source-was-not-found'),
		}),
		propName: 'dataSource',
	}
);
