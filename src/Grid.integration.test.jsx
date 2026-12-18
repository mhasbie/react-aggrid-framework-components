import { describe, it, expect, vi, beforeAll } from 'vitest';
import { render, waitFor } from '@testing-library/react';
import { StrictMode } from 'react';
import { AgGridProvider, AgGridReact } from 'ag-grid-react';
import { ClientSideRowModelModule, CustomFilterModule, ModuleRegistry, RowApiModule } from 'ag-grid-community';
import {
	SelectFilter,
	MultiSelectFilter,
	selectFilterDoesFilterPass,
	multiSelectFilterDoesFilterPass,
} from './index';

beforeAll(() => {
	// jsdom needs the row API module registered explicitly (a real browser
	// registers it via AgGridProvider's shared modules).
	ModuleRegistry.registerModules([RowApiModule, ClientSideRowModelModule, CustomFilterModule]);
	globalThis.ResizeObserver = class {
		constructor(cb) { this.cb = cb; }
		observe(el) {
			if (this.cb) {
				const entry = {
					target: el,
					contentRect: { width: 600, height: 400, top: 0, left: 0 },
					contentBoxSize: [{ inlineSize: 600, blockSize: 400 }],
					borderBoxSize: [{ inlineSize: 600, blockSize: 400 }],
				};
				queueMicrotask(() => this.cb([entry], this));
			}
		}
		unobserve() {}
		disconnect() {}
	};
	globalThis.IntersectionObserver = class {
		observe() {}
		unobserve() {}
		disconnect() {}
	};
	if (!window.matchMedia) {
		window.matchMedia = (query) => ({
			matches: false,
			media: query,
			addListener: () => {},
			removeListener: () => {},
			addEventListener: () => {},
			removeEventListener: () => {},
		});
	}
	Element.prototype.scrollIntoView = () => {};
});

const fruitOpts = { lemon: 'Lemon', apple: 'Apple', durian: 'Durian' };

describe('AG Grid 37 integration', () => {
	it('filters rows via setColumnFilterModel with {value} models', async () => {
		let api;
		const columnDefs = [
			{
				field: 'fruit',
				filter: { component: MultiSelectFilter, doesFilterPass: multiSelectFilterDoesFilterPass },
				filterParams: { options: fruitOpts },
				floatingFilter: true,
			},
			{
				field: 'citrus',
				filter: { component: SelectFilter, doesFilterPass: selectFilterDoesFilterPass },
				filterParams: { options: { true: 'Yes', false: 'No' } },
			},
		];
		const rowData = [
			{ fruit: 'lemon', citrus: true },
			{ fruit: 'apple', citrus: false },
			{ fruit: 'durian', citrus: false },
		];
		render(
			<StrictMode>
				<AgGridProvider modules={[RowApiModule, ClientSideRowModelModule, CustomFilterModule]}>
					<div style={{ width: 600, height: 400 }}>
						<AgGridReact
							rowData={rowData}
							columnDefs={columnDefs}
							enableFilterHandlers
							domLayout="normal"
							onGridReady={(e) => { api = e.api; }}
						/>
					</div>
				</AgGridProvider>
			</StrictMode>
		);
		await waitFor(() => expect(api).toBeTruthy());
		await waitFor(() => expect(api.getDisplayedRowCount()).toBe(3));

		// In jsdom the filter handler is created lazily, so re-run filtering
		// explicitly after setting a model programmatically (the UI path via
		// onModelChange applies immediately).
		await api.setColumnFilterModel('fruit', { value: [{ key: 'lemon', name: 'Lemon' }] });
		api.onFilterChanged();
		await waitFor(() => expect(api.getDisplayedRowCount()).toBe(1));
		expect(api.getColumnFilterModel('fruit')).toEqual({ value: [{ key: 'lemon', name: 'Lemon' }] });

		await api.setColumnFilterModel('fruit', null);
		api.onFilterChanged();
		await waitFor(() => expect(api.getDisplayedRowCount()).toBe(3));

		await api.setColumnFilterModel('citrus', { value: 'false' });
		api.onFilterChanged();
		await waitFor(() => expect(api.getDisplayedRowCount()).toBe(2));
	});
});
