import React from 'react';
import {useTimeZone} from 'shared/hooks/useTimeZone';

export interface IWithTimeZoneIdProps {
	timeZoneId: string;
}

export default <P extends IWithTimeZoneIdProps>(
		Component: React.ComponentType<P>
	) =>
	(props: Omit<P, 'timeZoneId'>) => {
		const {timeZoneId} = useTimeZone();

		return <Component {...(props as P)} timeZoneId={timeZoneId} />;
	};
