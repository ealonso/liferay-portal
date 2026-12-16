import ConnectorInputField from './ConnectorInputField';
import Loading, {Align} from 'shared/components/Loading';
import React from 'react';
import {ConnectorInput} from '../utils/types';
import {IConnectorFormValues} from '../utils/connectorForm';
import {Option, Picker} from '@clayui/core';
import {useFormikContext} from 'formik';
import {useG2Products} from '../hooks/useG2Products';
import {usePageConfig} from 'shared/context/pageConfig';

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

	const {g2Products, hasG2ProductsError, isLoadingG2Products} = useG2Products(
		{
			apiToken: values.inputs[authSchemeKey]?.APIToken ?? '',
			dataSourceId,
			groupId,
		}
	);

	const name = `inputs.${authSchemeKey}.${input.key}`;

	if (
		!isLoadingG2Products &&
		(hasG2ProductsError || (g2Products && !g2Products.length))
	) {
		return (
			<ConnectorInputField
				authSchemeKey={authSchemeKey}
				input={{
					...input,
					helpText: Liferay.Language.get(
						'g2-does-not-list-the-products-of-this-api-token.-enter-the-product-id'
					),
				}}
			/>
		);
	}

	return (
		<div className="form-group">
			<label id="g2ProductLabel">
				{input.label}

				{isLoadingG2Products && <Loading align={Align.Right} />}
			</label>

			<Picker
				aria-labelledby="g2ProductLabel"
				disabled={isLoadingG2Products || !g2Products}
				items={g2Products ?? []}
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
