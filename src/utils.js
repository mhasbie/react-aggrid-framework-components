// Shared helpers for the select / multi-select filters.
// Native replacements for the underscore / underscore.string helpers the
// pre-1.0 class components relied on.

export function capitalize(str) {
	if (str === null || str === undefined || str === '') return '';
	const s = String(str);
	return s.charAt(0).toUpperCase() + s.slice(1);
}

export function getFieldName(colDef) {
	if (!colDef) return '';
	return colDef.headerName || capitalize(colDef.field);
}

// AG Grid 37 main filter params include `colDef`, but floating filter
// params (`FloatingFilterDisplayParams`) do not — they carry the `column`
// object instead. Prefer an explicit colDef (manual rendering, tests) and
// fall back to `column.getColDef()` so floating filters can name their field.
export function resolveFieldName(colDef, column) {
	const fromColDef = getFieldName(colDef);
	if (fromColDef) return fromColDef;
	if (column && typeof column.getColDef === 'function') {
		return getFieldName(column.getColDef());
	}
	return '';
}

// `options` is a plain `{ key: label }` map (the public filterParams API,
// unchanged since 0.x). Typeahead wants `[{ key, name }]`.
export function toOptionSets(options) {
	const opts = options || {};
	return Object.keys(opts).map((key) => ({ key, name: opts[key] }));
}

export function isEmptyValue(value) {
	return value === null || value === undefined || value === '';
}

function resolveCellValue({ handlerParams, node, data, colDef }) {
	if (handlerParams && typeof handlerParams.getValue === 'function' && node) {
		try {
			const value = handlerParams.getValue(node);
			if (value !== undefined) return value;
		} catch (e) {
			// fall through to node/data lookups below
		}
	}
	const field = colDef && colDef.field;
	if (field) {
		if (data && data[field] !== undefined) return data[field];
		if (node && node.data && node.data[field] !== undefined) return node.data[field];
	}
	return undefined;
}

// AG Grid 37 filter-handler `doesFilterPass` callbacks.
// Each is only invoked by the grid while a model is active; a null/empty
// model defensively passes every row. Cell values are compared as strings,
// preserving the pre-1.0 behaviour (1 matches '1', false matches 'false').
export function selectFilterDoesFilterPass(params) {
	const { model } = params || {};
	if (!model || isEmptyValue(model.value)) return true;
	const value = resolveCellValue(params);
	if (value === null || value === undefined) return false;
	return String(value) === String(model.value);
}

export function multiSelectFilterDoesFilterPass(params) {
	const { model } = params || {};
	if (!model || !Array.isArray(model.value) || model.value.length === 0) return true;
	const value = resolveCellValue(params);
	if (value === null || value === undefined) return false;
	const cell = String(value);
	return model.value.some((selected) => {
		const key = selected && typeof selected === 'object' ? selected.key : selected;
		return String(key) === cell;
	});
}
