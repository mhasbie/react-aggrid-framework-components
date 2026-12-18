import { useId, useMemo } from 'react';
import { Typeahead } from 'react-bootstrap-typeahead';
import { getFieldName, toOptionSets } from './utils';

// Controlled filter display for AG Grid 37 filter handlers
// (`enableFilterHandlers: true`). The grid owns the model
// (`{ value: [{ key, name }] } | null`); this component only renders it
// and reports changes via `onModelChange`.
// Pair with `multiSelectFilterDoesFilterPass` from the package root.
export default function MultiSelectFilter({ model, onModelChange, onUiChange, colDef, options }) {
	const fieldName = getFieldName(colDef);
	const sets = useMemo(() => toOptionSets(options), [options]);
	const selectedValues = model && Array.isArray(model.value) ? model.value : [];
	// react-bootstrap-typeahead v6 requires an `id` for accessibility.
	const typeaheadId = `multiselect-${useId().replace(/:/g, '')}`;

	const onChange = (selected) => {
		if (onUiChange) onUiChange();
		if (onModelChange) onModelChange(!selected || selected.length === 0 ? null : { value: selected });
	};

	return (
		<span className="multiselect-filter" style={{ width: '50px' }}>
			<Typeahead
				id={typeaheadId}
				labelKey="name"
				multiple
				clearButton
				positionFixed
				options={sets}
				selected={selectedValues}
				onChange={onChange}
				placeholder={`Select ${fieldName}...`}
			/>
		</span>
	);
}
