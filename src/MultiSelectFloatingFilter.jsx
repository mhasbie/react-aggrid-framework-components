import { useId, useMemo } from 'react';
import { Typeahead } from 'react-bootstrap-typeahead';
import { getFieldName, toOptionSets } from './utils';

// Controlled floating filter display for AG Grid 37 filter handlers.
// Receives the parent filter's model as a prop, so it stays in sync with
// the main filter without any internal state. Options may be passed via
// `floatingFilterComponentParams` (top-level `options`) or inherited from
// the parent filter's `filterParams.options`.
export default function MultiSelectFloatingFilter({ model, onModelChange, onUiChange, colDef, options, filterParams }) {
	const fieldName = getFieldName(colDef);
	const opts = options || (filterParams && filterParams.options) || {};
	const sets = useMemo(() => toOptionSets(opts), [opts]);
	const selectedValues = model && Array.isArray(model.value) ? model.value : [];
	const typeaheadId = `multiselect-floating-${useId().replace(/:/g, '')}`;

	const onChange = (selected) => {
		if (onUiChange) onUiChange();
		if (onModelChange) onModelChange(!selected || selected.length === 0 ? null : { value: selected });
	};

	return (
		<span className="multiselect-floating-filter">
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
