import { resolveFieldName } from './utils';

// Controlled floating filter display for AG Grid 37 filter handlers.
// Receives the parent filter's model as a prop, so it stays in sync with
// the main filter without any internal state. Options may be passed via
// `floatingFilterComponentParams` (top-level `options`) or inherited from
// the parent filter's `filterParams.options`. AG Grid 37 floating params
// carry no `colDef`, so the field name is resolved via `column.getColDef()`.
export default function SelectFloatingFilter({ model, onModelChange, onUiChange, colDef, column, options, filterParams }) {
	const fieldName = resolveFieldName(colDef, column);
	const selectedValue = model && model.value !== null && model.value !== undefined ? model.value : '';
	const placeholderClass = !selectedValue ? 'placeholder' : '';
	const opts = options || (filterParams && filterParams.options) || {};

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
			style={{ marginTop: '10px' }}
		>
			<option value="" className="placeholder">Select {fieldName}...</option>
			{Object.keys(opts).map((key) => (
				<option key={key} value={key}>{opts[key]}</option>
			))}
		</select>
	);
}
