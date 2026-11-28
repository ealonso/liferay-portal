import {ITimeZone} from 'shared/util/records/TimeZone';
import {usePageConfig} from 'shared/context/pageConfig';

export const useTimeZone = (): ITimeZone => {
	const {project} = usePageConfig();

	return project.timeZone.toObject() as ITimeZone;
};
