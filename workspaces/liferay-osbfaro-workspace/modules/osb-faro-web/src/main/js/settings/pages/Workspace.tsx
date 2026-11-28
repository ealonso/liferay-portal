import * as API from 'shared/api';
import AddWorkspaceForm from 'shared/components/workspaces/AddWorkspaceForm';
import BasePage from 'settings/components/base-page/BasePage';
import React from 'react';
import {addAlert} from 'shared/util/alerts';
import {Alert} from 'shared/types';
import {compose, withQuery} from 'shared/hoc';
import {usePageConfig} from 'shared/context/pageConfig';

interface IWorkspaceProps extends React.HTMLAttributes<HTMLElement> {
	emailAddressDomains: string[];
	groupId: string;
}

export const Workspace: React.FC<IWorkspaceProps> = ({
	emailAddressDomains,
	groupId,
}) => {
	const {currentUser, project, workspaceSettingsURL} = usePageConfig();

	const handleSubmit = ({
		emailAddressDomains,
		friendlyURL,
		incidentReportEmailAddresses,
		name,
		timeZoneId,
	}: Record<string, any>) =>
		API.projects
			.update({
				emailAddressDomains,
				friendlyURL,
				groupId,
				incidentReportEmailAddresses,
				name,
				timeZoneId,
			})
			.then(() => {
				if (friendlyURL !== groupId) {
					Liferay.Util.navigate(workspaceSettingsURL);
				}

				addAlert({
					alertType: Alert.Types.Success,
					message: Liferay.Language.get('workspace-settings-saved'),
				});
			})
			.catch((error: {field?: string}) => {
				if (!error.field) {
					addAlert({
						alertType: Alert.Types.Error,
						message: Liferay.Language.get('unknown-error'),
						timeout: false,
					});
				}

				return Promise.reject(error);
			});

	return (
		<BasePage
			className="workspace-settings"
			key="workspaceSettingsPage"
			pageDescription={Liferay.Language.get(
				'view-and-edit-your-workspace-settings.-data-center-location-and-friendly-workspace-url-cannot-be-edited-once-it-has-been-set'
			)}
			pageTitle={Liferay.Language.get('workspace-settings')}
		>
			<AddWorkspaceForm
				className="add-workspace-root col-lg-7 pl-0"
				disabled={!currentUser.isAdmin()}
				editing
				emailAddressDomains={emailAddressDomains}
				onSubmit={handleSubmit}
				project={project}
			/>
		</BasePage>
	);
};

export default compose<React.ComponentType<any>>(
	withQuery(
		({groupId}: {groupId: string}) =>
			API.projects.fetchEmailAddressDomains({
				groupId,
			}),
		(val: any) => val,
		({data, error}: {data: any; error: any}) => ({
			emailAddressDomains: error ? [] : data,
		})
	)
)(Workspace);
