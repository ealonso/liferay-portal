import ConnectorInputField from './ConnectorInputField';
import Loading from 'shared/components/Loading';
import React, {useEffect, useState} from 'react';
import {ConnectorInput, G2Product} from '../utils/types';
import {fetchG2Products} from '../queries';
import {IConnectorFormValues} from '../utils/connectorForm';
import {Option, Picker} from '@clayui/core';
import {useDebounce} from 'shared/hooks/useDebounce';
import {useFormikContext} from 'formik';
import {usePageConfig} from 'shared/context/pageConfig';

const API_TOKEN_INPUT_KEY = 'APIToken';

interface IG2ProductInputFieldProps {
	authSchemeKey: string;
	dataSourceId?: string;
	input: ConnectorInput;
}

export const G2ProductInputField: React.FC<IG2ProductInputFieldProps> = ({
	authSchemeKey,
	dataSourceId,
	input,
}) => {
	const {groupId} = usePageConfig();
	const {setFieldValue, values} = useFormikContext<IConnectorFormValues>();

	const apiToken = useDebounce(
		values.inputs[authSchemeKey]?.[API_TOKEN_INPUT_KEY] ?? '',
		500
	);

	const [g2Products, setG2Products] = useState<G2Product[]>();
	const [loading, setLoading] = useState(false);

	useEffect(() => {
		if (!apiToken && !dataSourceId) {
			setG2Products(undefined);

			return;
		}

		let ignore = false;

		setLoading(true);

		fetchG2Products({
			apiToken: apiToken || undefined,
			dataSourceId,
			groupId,
		})
			.then((newG2Products) => {
				if (!ignore) {
					setG2Products(newG2Products);
				}
			})
			.catch(() => {
				if (!ignore) {
					setG2Products([]);
				}
			})
			.finally(() => {
				if (!ignore) {
					setLoading(false);
				}
			});

		return () => {
			ignore = true;
		};
	}, [apiToken, dataSourceId, groupId]);

	if (loading) {
		return <Loading />;
	}

	const name = `inputs.${authSchemeKey}.${input.key}`;

	if (!g2Products?.length) {
		return (
			<ConnectorInputField
				authSchemeKey={authSchemeKey}
				input={
					g2Products
						? {
								...input,
								helpText: Liferay.Language.get(
									'g2-does-not-list-the-products-of-this-api-token.-enter-the-product-id'
								),
							}
						: input
				}
			/>
		);
	}

	return (
		<div className="form-group">
			<label id="g2ProductLabel">{input.label}</label>

			<Picker
				aria-labelledby="g2ProductLabel"
				items={g2Products}
				onSelectionChange={(key) => setFieldValue(name, String(key))}
				placeholder={Liferay.Language.get('select-a-product')}
				selectedKey={values.inputs[authSchemeKey]?.[input.key]}
			>
				{({id, name}) => <Option key={id}>{name}</Option>}
			</Picker>
		</div>
	);
};

export default G2ProductInputField;
