import { describe, it, expect } from 'vitest';
import {
	capitalize,
	getFieldName,
	resolveFieldName,
	toOptionSets,
	selectFilterDoesFilterPass,
	multiSelectFilterDoesFilterPass,
} from './utils';
import { selectFilterDoesFilterPass as exportedSelect, multiSelectFilterDoesFilterPass as exportedMulti } from './index';

const withValue = (model, value) => ({
	model,
	node: {},
	handlerParams: { getValue: () => value },
});

describe('capitalize / getFieldName', () => {
	it('capitalizes the first character', () => {
		expect(capitalize('fruit')).toBe('Fruit');
		expect(capitalize('')).toBe('');
		expect(capitalize(null)).toBe('');
		expect(capitalize(undefined)).toBe('');
	});

	it('prefers headerName, falls back to capitalized field', () => {
		expect(getFieldName({ field: 'fruit', headerName: 'Citrus?' })).toBe('Citrus?');
		expect(getFieldName({ field: 'fruit' })).toBe('Fruit');
		expect(getFieldName(undefined)).toBe('');
	});
});

describe('resolveFieldName', () => {
	const column = { getColDef: () => ({ field: 'citrus', headerName: 'Citrus ?' }) };

	it('prefers an explicit colDef', () => {
		expect(resolveFieldName({ field: 'fruit', headerName: 'Fruit' }, column)).toBe('Fruit');
	});

	it('falls back to column.getColDef() when colDef is missing or empty', () => {
		// AG Grid 37 floating filter params carry `column` but no `colDef`.
		expect(resolveFieldName(undefined, column)).toBe('Citrus ?');
		expect(resolveFieldName({}, column)).toBe('Citrus ?');
		expect(resolveFieldName(null, { getColDef: () => ({ field: 'fruit' }) })).toBe('Fruit');
	});

	it('returns empty string without a usable colDef or column', () => {
		expect(resolveFieldName(undefined, undefined)).toBe('');
		expect(resolveFieldName(undefined, {})).toBe('');
	});
});

describe('toOptionSets', () => {
	it('maps a key=>label object to [{key, name}]', () => {
		expect(toOptionSets({ lemon: 'Lemon', apple: 'Apple' })).toEqual([
			{ key: 'lemon', name: 'Lemon' },
			{ key: 'apple', name: 'Apple' },
		]);
	});

	it('handles missing options', () => {
		expect(toOptionSets(undefined)).toEqual([]);
		expect(toOptionSets(null)).toEqual([]);
	});
});

describe('selectFilterDoesFilterPass', () => {
	it('passes when model is inactive', () => {
		expect(selectFilterDoesFilterPass(withValue(null, 'lemon'))).toBe(true);
		expect(selectFilterDoesFilterPass(withValue({ value: '' }, 'lemon'))).toBe(true);
	});

	it('matches on string-equal cell values', () => {
		expect(selectFilterDoesFilterPass(withValue({ value: 'lemon' }, 'lemon'))).toBe(true);
		expect(selectFilterDoesFilterPass(withValue({ value: 'lemon' }, 'apple'))).toBe(false);
	});

	it('coerces numbers and booleans to strings', () => {
		expect(selectFilterDoesFilterPass(withValue({ value: '1' }, 1))).toBe(true);
		expect(selectFilterDoesFilterPass(withValue({ value: 'false' }, false))).toBe(true);
		expect(selectFilterDoesFilterPass(withValue({ value: '0' }, 0))).toBe(true);
	});

	it('fails null/undefined cells for an active filter', () => {
		expect(selectFilterDoesFilterPass(withValue({ value: 'lemon' }, null))).toBe(false);
		expect(selectFilterDoesFilterPass(withValue({ value: 'lemon' }, undefined))).toBe(false);
	});

	it('falls back to data[colDef.field] without handlerParams.getValue', () => {
		const params = { model: { value: 'lemon' }, data: { fruit: 'lemon' }, colDef: { field: 'fruit' } };
		expect(selectFilterDoesFilterPass(params)).toBe(true);
		const miss = { model: { value: 'lemon' }, node: { data: { fruit: 'apple' } }, colDef: { field: 'fruit' } };
		expect(selectFilterDoesFilterPass(miss)).toBe(false);
	});
});

describe('multiSelectFilterDoesFilterPass', () => {
	const model = { value: [{ key: 'lemon', name: 'Lemon' }, { key: 'apple', name: 'Apple' }] };

	it('passes when model is inactive or empty', () => {
		expect(multiSelectFilterDoesFilterPass(withValue(null, 'lemon'))).toBe(true);
		expect(multiSelectFilterDoesFilterPass(withValue({ value: [] }, 'lemon'))).toBe(true);
	});

	it('passes when the cell matches any selected key', () => {
		expect(multiSelectFilterDoesFilterPass(withValue(model, 'lemon'))).toBe(true);
		expect(multiSelectFilterDoesFilterPass(withValue(model, 'apple'))).toBe(true);
		expect(multiSelectFilterDoesFilterPass(withValue(model, 'durian'))).toBe(false);
	});

	it('coerces cell values and selected keys to strings', () => {
		expect(multiSelectFilterDoesFilterPass(withValue({ value: [{ key: '1', name: 'One' }] }, 1))).toBe(true);
		expect(multiSelectFilterDoesFilterPass(withValue({ value: [{ key: 'false', name: 'No' }] }, false))).toBe(true);
	});

	it('fails null/undefined cells for an active filter', () => {
		expect(multiSelectFilterDoesFilterPass(withValue(model, null))).toBe(false);
		expect(multiSelectFilterDoesFilterPass(withValue(model, undefined))).toBe(false);
	});
});

describe('package root exports', () => {
	it('re-exports the doesFilterPass helpers', () => {
		expect(exportedSelect).toBe(selectFilterDoesFilterPass);
		expect(exportedMulti).toBe(multiSelectFilterDoesFilterPass);
	});
});
