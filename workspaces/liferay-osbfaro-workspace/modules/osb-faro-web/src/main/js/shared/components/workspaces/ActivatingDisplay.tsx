import * as API from 'shared/api';
import ClayLink from '@clayui/link';
import React, {useEffect} from 'react';
import Sheet from 'shared/components/Sheet';
import URLConstants from 'shared/util/url-constants';
import WorkspacesBasePage from 'shared/components/workspaces/BasePage';
import {ProjectStates} from 'shared/util/constants';

const POLLING_INTERVAL = 3000;

interface IActivatingDisplayProps {
	groupId: string;
}

const ActivatingDisplay: React.FC<IActivatingDisplayProps> = ({groupId}) => {
	useEffect(() => {
		let timeoutId: ReturnType<typeof setTimeout>;

		const checkProject = () =>
			API.projects
				.fetch({groupId})
				.then(({state}: {state: ProjectStates}) => {
					if (state === ProjectStates.Activating) {
						timeoutId = setTimeout(checkProject, POLLING_INTERVAL);
					}
					else {
						Liferay.Util.navigate(window.location.href);
					}
				})
				.catch(() => {});

		checkProject();

		return () => clearTimeout(timeoutId);
	}, [groupId]);

	return (
		<WorkspacesBasePage
			title={Liferay.Language.get('activating-workspace')}
		>
			<Sheet>
				<Sheet.Header className="mb-4">
					<h3 className="title">
						{Liferay.Language.get(
							'your-workspace-is-being-activated'
						)}
					</h3>
				</Sheet.Header>
				<Sheet.Body>
					<Sheet.Section>
						<p>
							{Liferay.Language.get(
								'this-process-will-take-a-couple-minutes'
							)}
						</p>
						<p>
							{Liferay.Language.get(
								'in-the-meantime-check-out-our-documentation-to-get-familiar-with-the-features'
							)}
						</p>
					</Sheet.Section>
				</Sheet.Body>

				<Sheet.Footer divider={false}>
					<ClayLink
						button
						className="button-root"
						displayType="primary"
						href={URLConstants.DocumentationAdminLink}
						target="_blank"
					>
						{Liferay.Language.get('check-out-docs')}
					</ClayLink>
				</Sheet.Footer>
			</Sheet>
		</WorkspacesBasePage>
	);
};

export default ActivatingDisplay;
