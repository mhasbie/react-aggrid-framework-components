import { useState } from 'react';
import { AgGridProvider, AgGridReact } from 'ag-grid-react';
import { ClientSideRowModelModule, CustomFilterModule, themeQuartz } from 'ag-grid-community';
import {
	SelectFilter,
	SelectFloatingFilter,
	MultiSelectFilter,
	MultiSelectFloatingFilter,
	selectFilterDoesFilterPass,
	multiSelectFilterDoesFilterPass,
} from '../../src/index.js';

const modules = [ClientSideRowModelModule, CustomFilterModule];

const bool = {
	true: 'Yes',
	false: 'No',
};

const fruit = {
	lemon: 'Lemon',
	orange: 'Orange',
	grapefruit: 'Grapefruit',
	apple: 'Apple',
	mangosteen: 'Mangosteen',
	durian: 'Durian',
};

export default function App() {
	const [filterModelText, setFilterModelText] = useState('null');

	const [columnDefs] = useState([
		{
			field: 'fruit',
			headerName: 'Fruit',
			width: 340,
			filter: { component: MultiSelectFilter, doesFilterPass: multiSelectFilterDoesFilterPass },
			filterParams: { options: fruit },
			floatingFilter: true,
			floatingFilterComponent: MultiSelectFloatingFilter,
			floatingFilterComponentParams: { options: fruit },
			suppressFloatingFilterButton: true,
		},
		{
			field: 'citrus',
			headerName: 'Citrus ?',
			width: 340,
			valueFormatter: ({ value }) => bool[value],
			filter: { component: SelectFilter, doesFilterPass: selectFilterDoesFilterPass },
			filterParams: { options: bool },
			floatingFilter: true,
			floatingFilterComponent: SelectFloatingFilter,
			floatingFilterComponentParams: { options: bool },
			suppressFloatingFilterButton: true,
		},
	]);

	const [rowData] = useState([
		{ fruit: 'lemon', citrus: true },
		{ fruit: 'orange', citrus: true },
		{ fruit: 'grapefruit', citrus: true },
		{ fruit: 'apple', citrus: false },
		{ fruit: 'mangosteen', citrus: false },
		{ fruit: 'durian', citrus: false },
	]);

	const syncFilterModel = (api) => {
		try {
			setFilterModelText(JSON.stringify(api.getFilterModel()));
		} catch (e) {
			setFilterModelText('null');
		}
	};

	return (
		<AgGridProvider modules={modules}>
			<div data-testid="grid" style={{ width: '100%', height: 450 }}>
				<AgGridReact
					theme={themeQuartz}
					rowData={rowData}
					columnDefs={columnDefs}
					enableFilterHandlers
					onGridReady={(e) => {
						window.__gridApi = e.api;
						syncFilterModel(e.api);
					}}
					onFilterChanged={(e) => syncFilterModel(e.api)}
				/>
			</div>
			<output data-testid="filter-model">{filterModelText}</output>
		</AgGridProvider>
	);
}
