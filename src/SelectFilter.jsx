import { getFieldName } from './utils';

// Controlled filter display for AG Grid 37 filter handlers
// (`enableFilterHandlers: true`). The grid owns the model; this component
// only renders it and reports changes via `onModelChange`.
// Pair with `selectFilterDoesFilterPass` from the package root.
export default function SelectFilter({ model, onModelChange, onUiChange, colDef, options }) {
	const fieldName = getFieldName(colDef);
	const selectedValue = model && model.value !== null && model.value !== undefined ? model.value : '';
	const placeholderClass = !selectedValue ? 'placeholder' : '';
	const opts = options || {};

	const onChange = (event) => {
		const newValue = event.target.value;
		if (onUiChange) onUiChange();
		if (onModelChange) onModelChange(newValue === '' ? null : { value: newValue });
	};

	return (
		<select
			aria-label={`Select ${fieldName}`}
			className={`form-control select-filter ${placeholderClass}`}
			value={selectedValue}
			onChange={onChange}
		>
			<option value="" className="placeholder">Select {fieldName}...</option>
			{Object.keys(opts).map((key) => (
				<option key={key} value={key}>{opts[key]}</option>
			))}
		</select>
	);
}
