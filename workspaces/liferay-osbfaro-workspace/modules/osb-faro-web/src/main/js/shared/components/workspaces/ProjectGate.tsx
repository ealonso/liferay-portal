import ProjectStateDisplay from 'shared/components/workspaces/ProjectStateDisplay';
import React from 'react';
import WorkspaceNotFound from 'shared/pages/WorkspaceNotFound';
import {usePageConfig} from 'shared/context/pageConfig';

interface IProjectGateProps {
	children: React.ReactNode;
}

const ProjectGate: React.FC<IProjectGateProps> = ({children}) => {
	const {project} = usePageConfig();

	if (!project.groupId) {
		return <WorkspaceNotFound />;
	}

	return (
		<ProjectStateDisplay
			project={{
				groupId: String(project.groupId),
				state: project.state,
				url: project.url,
			}}
		>
			{children}
		</ProjectStateDisplay>
	);
};

export default ProjectGate;
