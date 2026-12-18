import React, { useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { AgGridProvider, AgGridReact } from 'ag-grid-react';
import { ClientSideRowModelModule, TextFilterModule, CustomFilterModule, themeQuartz } from 'ag-grid-community';
import {
	SelectFilter,
	SelectFloatingFilter,
	MultiSelectFilter,
	MultiSelectFloatingFilter,
	selectFilterDoesFilterPass,
	multiSelectFilterDoesFilterPass,
} from '../dist/react-aggrid-framework-components.esm.js';

const modules = [ClientSideRowModelModule, TextFilterModule, CustomFilterModule];

const BOOL_OPTIONS = {
	true: 'Yes',
	false: 'No',
};

const FRUIT_OPTIONS = {
	lemon: 'Lemon',
	orange: 'Orange',
	grapefruit: 'Grapefruit',
	apple: 'Apple',
	mangosteen: 'Mangosteen',
	durian: 'Durian',
};

const STATUS_OPTIONS = {
	open: 'Open',
	'in-progress': 'In Progress',
	done: 'Done',
};

const PRIORITY_OPTIONS = {
	low: 'Low',
	medium: 'Medium',
	high: 'High',
	critical: 'Critical',
};

// When `inheritOptions` is set, `floatingFilterComponentParams` is omitted
// to demonstrate that floating filters inherit `options` from the parent
// filter's `filterParams`.
function floatingFilterParams(options, applied) {
	return applied.inheritOptions ? undefined : { options };
}

const DATASETS = {
	fruit: {
		label: 'Fruit / Citrus (README example)',
		rowData: [
			{ fruit: 'lemon', citrus: true },
			{ fruit: 'orange', citrus: true },
			{ fruit: 'grapefruit', citrus: true },
			{ fruit: 'apple', citrus: false },
			{ fruit: 'mangosteen', citrus: false },
			{ fruit: 'durian', citrus: false },
		],
		buildColumns: (applied) => [
			{
				field: 'fruit',
				headerName: 'Fruit',
				width: 340,
				filter: { component: MultiSelectFilter, doesFilterPass: multiSelectFilterDoesFilterPass },
				filterParams: { options: FRUIT_OPTIONS },
				floatingFilter: applied.floating,
				floatingFilterComponent: MultiSelectFloatingFilter,
				floatingFilterComponentParams: floatingFilterParams(FRUIT_OPTIONS, applied),
				suppressFloatingFilterButton: applied.suppressFloatingFilterButton,
			},
			{
				field: 'citrus',
				headerName: 'Citrus ?',
				width: 340,
				valueFormatter: ({ value }) => BOOL_OPTIONS[value],
				filter: { component: SelectFilter, doesFilterPass: selectFilterDoesFilterPass },
				filterParams: { options: BOOL_OPTIONS },
				floatingFilter: applied.floating,
				floatingFilterComponent: SelectFloatingFilter,
				floatingFilterComponentParams: floatingFilterParams(BOOL_OPTIONS, applied),
				suppressFloatingFilterButton: applied.suppressFloatingFilterButton,
			},
		],
		presetModel: {
			fruit: { value: [{ key: 'lemon', name: 'Lemon' }, { key: 'orange', name: 'Orange' }] },
			citrus: { value: 'true' },
		},
	},
	task: {
		label: 'Tasks (status / priority)',
		rowData: [
			{ task: 'Write documentation', status: 'open', priority: 'medium' },
			{ task: 'Fix filter sync', status: 'in-progress', priority: 'high' },
			{ task: 'Publish 1.0.0', status: 'done', priority: 'critical' },
			{ task: 'Review issues', status: 'open', priority: 'low' },
			{ task: 'Update dependencies', status: 'in-progress', priority: 'medium' },
			{ task: 'Add CodePen example', status: 'open', priority: 'high' },
		],
		buildColumns: (applied) => [
			{
				field: 'task',
				headerName: 'Task',
				width: 240,
				filter: 'agTextColumnFilter',
				filterParams: {
					filterOptions: ['contains', 'startsWith', 'equals'],
					defaultOption: 'contains',
					trimInput: true,
					debounceMs: 300,
					caseSensitive: false,
				},
				floatingFilter: applied.floating,
			},
			{
				field: 'status',
				headerName: 'Status',
				width: 240,
				filter: { component: SelectFilter, doesFilterPass: selectFilterDoesFilterPass },
				filterParams: { options: STATUS_OPTIONS },
				floatingFilter: applied.floating,
				floatingFilterComponent: SelectFloatingFilter,
				floatingFilterComponentParams: floatingFilterParams(STATUS_OPTIONS, applied),
				suppressFloatingFilterButton: applied.suppressFloatingFilterButton,
			},
			{
				field: 'priority',
				headerName: 'Priority',
				width: 240,
				filter: { component: MultiSelectFilter, doesFilterPass: multiSelectFilterDoesFilterPass },
				filterParams: { options: PRIORITY_OPTIONS },
				floatingFilter: applied.floating,
				floatingFilterComponent: MultiSelectFloatingFilter,
				floatingFilterComponentParams: floatingFilterParams(PRIORITY_OPTIONS, applied),
				suppressFloatingFilterButton: applied.suppressFloatingFilterButton,
			},
		],
		presetModel: {
			status: { value: 'open' },
			priority: { value: [{ key: 'high', name: 'High' }, { key: 'critical', name: 'Critical' }] },
		},
	},
};

const DEFAULT_OPTIONS = {
	dataset: 'task',
	floating: true,
	suppressFloatingFilterButton: true,
	inheritOptions: false,
};

const PACKAGE_INSTALL = 'npm install --save react-aggrid-framework-components';
const PEER_INSTALL = 'npm install --save react react-dom ag-grid-react ag-grid-community react-bootstrap-typeahead';

const CSS_IMPORTS = `import 'react-bootstrap-typeahead/css/Typeahead.css';
// Bootstrap 5 apps: also add the bs5 variant
// import 'react-bootstrap-typeahead/css/Typeahead.bs5.css';`;

const USAGE_EXAMPLE = `import { useState } from 'react';
import { AgGridProvider, AgGridReact } from 'ag-grid-react';
import { ClientSideRowModelModule, CustomFilterModule, themeQuartz } from 'ag-grid-community';
import {
  SelectFilter,
  SelectFloatingFilter,
  MultiSelectFilter,
  MultiSelectFloatingFilter,
  selectFilterDoesFilterPass,
  multiSelectFilterDoesFilterPass,
} from 'react-aggrid-framework-components';
import 'react-bootstrap-typeahead/css/Typeahead.css';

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
  const [columnDefs] = useState([
    {
      field: 'fruit',
      headerName: 'Fruit',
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

  return (
    <AgGridProvider modules={modules}>
      <div style={{ width: '100%', height: 250 }}>
        <AgGridReact
          theme={themeQuartz}
          rowData={rowData}
          columnDefs={columnDefs}
          enableFilterHandlers
        />
      </div>
    </AgGridProvider>
  );
}`;

function App() {
	const gridApiRef = useRef(null);
	const [options, setOptions] = useState(DEFAULT_OPTIONS);
	const [appliedOptions, setAppliedOptions] = useState(DEFAULT_OPTIONS);
	const [gridKey, setGridKey] = useState(0);
	const [filterModelText, setFilterModelText] = useState('null');

	const dataset = DATASETS[appliedOptions.dataset];
	const columnDefs = useMemo(
		() => dataset.buildColumns(appliedOptions),
		[dataset, appliedOptions],
	);

	const syncFilterModel = (api) => {
		gridApiRef.current = api;
		try {
			setFilterModelText(JSON.stringify(api.getFilterModel(), null, 2) ?? 'null');
		} catch (e) {
			setFilterModelText('null');
		}
	};

	const recreateGrid = (nextOptions) => {
		setAppliedOptions(nextOptions);
		setGridKey((current) => current + 1);
		gridApiRef.current = null;
		setFilterModelText('null');
	};

	const applyOptions = (event) => {
		event.preventDefault();
		recreateGrid({ ...options });
	};

	const resetOptions = () => {
		setOptions(DEFAULT_OPTIONS);
		recreateGrid({ ...DEFAULT_OPTIONS });
	};

	const updateOption = (event) => {
		const { name, type, value, checked } = event.target;
		setOptions((current) => ({
			...current,
			[name]: type === 'checkbox' ? checked : value,
		}));
	};

	const applyPresetModel = () => {
		gridApiRef.current?.setFilterModel(DATASETS[appliedOptions.dataset].presetModel);
	};

	const clearFilters = () => {
		gridApiRef.current?.setFilterModel(null);
	};

	return (
		<AgGridProvider modules={modules}>
			<section id="demo" className="row mb-4">
				<div className="col-lg-8 mb-4">
					<div className="card h-100">
						<div className="card-body">
							<div className="d-flex justify-content-between align-items-center mb-3">
								<h2 className="h4 mb-0">Interactive demo</h2>
								<button type="button" className="btn btn-sm btn-outline-info" onClick={resetOptions}>
									Reset
								</button>
							</div>
							<div className="grid-actions mb-3" aria-label="Filter model controls">
								<button type="button" className="btn btn-sm btn-primary" onClick={applyPresetModel}>
									Apply preset model
								</button>
								<button type="button" className="btn btn-sm btn-outline-secondary" onClick={clearFilters}>
									Clear filters
								</button>
							</div>
							<div className="grid-frame">
								<div style={{ width: '100%', height: '100%' }}>
									<AgGridReact
										key={gridKey}
										theme={themeQuartz}
										rowData={dataset.rowData}
										columnDefs={columnDefs}
										enableFilterHandlers
										onGridReady={(event) => syncFilterModel(event.api)}
										onFilterChanged={(event) => syncFilterModel(event.api)}
									/>
								</div>
							</div>
							<p className="small text-muted mt-3 mb-0">
								Open a column&apos;s main filter from its header menu, or use the floating
								filters below the headers — both stay in sync and filter the rows. Applying
								playground options recreates the grid and clears the filter model panel.
							</p>
						</div>
					</div>
				</div>

				<div className="col-lg-4 mb-4">
					<div className="card h-100">
						<div className="card-body">
							<h2 className="h4">Playground</h2>
							<hr />
							<form onSubmit={applyOptions}>
								<div className="mb-3">
									<label htmlFor="dataset" className="form-label">Dataset</label>
									<select
										className="form-select"
										id="dataset"
										name="dataset"
										value={options.dataset}
										onChange={updateOption}
									>
										{Object.entries(DATASETS).map(([key, value]) => (
											<option key={key} value={key}>{value.label}</option>
										))}
									</select>
								</div>
								<div className="form-check mb-3">
									<input
										className="form-check-input"
										id="floating"
										name="floating"
										type="checkbox"
										checked={options.floating}
										onChange={updateOption}
									/>
									<label className="form-check-label" htmlFor="floating">
										Floating filters
									</label>
								</div>
								<div className="form-check mb-3">
									<input
										className="form-check-input"
										id="suppress-floating-filter-button"
										name="suppressFloatingFilterButton"
										type="checkbox"
										checked={options.suppressFloatingFilterButton}
										onChange={updateOption}
									/>
									<label className="form-check-label" htmlFor="suppress-floating-filter-button">
										Suppress floating filter button
									</label>
								</div>
								<div className="form-check mb-3">
									<input
										className="form-check-input"
										id="inherit-options"
										name="inheritOptions"
										type="checkbox"
										checked={options.inheritOptions}
										onChange={updateOption}
									/>
									<label className="form-check-label" htmlFor="inherit-options">
										Inherit options in floating filter
									</label>
								</div>
								<p className="small text-muted">
									When checked, <code>floatingFilterComponentParams</code> is omitted and the
									floating filters take <code>options</code> from the parent filter&apos;s{' '}
									<code>filterParams</code>.
								</p>
								<button type="submit" className="btn btn-primary w-100">Apply options</button>
							</form>
						</div>
					</div>
				</div>
			</section>

			<section className="row mb-4" aria-labelledby="filter-model-heading">
				<div className="col-12">
					<div className="card">
						<div className="card-body">
							<h2 id="filter-model-heading" className="h4">Filter model</h2>
							<hr />
							<p className="small text-muted mt-2">
								Live output of <code>api.getFilterModel()</code>. A <code>null</code> model
								means the filter is inactive.
							</p>
							<pre className="card bg-dark text-white p-3 filter-model" aria-live="polite">
								<code className="text-white">{filterModelText}</code>
							</pre>
						</div>
					</div>
				</div>
			</section>

			<section id="codepen" className="row mb-4">
				<div className="col-12">
					<div className="card">
						<div className="card-body">
							<h2 className="h4">CodePen demo</h2>
							<hr />
							<iframe
								height="420"
								style={{ width: '100%' }}
								scrolling="no"
								title="react-aggrid-framework-components example"
								src="https://codepen.io/editor/m_hasbie/embed/01a286cc-a823-74cd-9ceb-917978fedc5a?default-tab=js%2Cresult&theme-id=-2"
								frameBorder="no"
								loading="lazy"
								allowTransparency
							>
								See the Pen <a href="https://codepen.io/editor/m_hasbie/pen/01a286cc-a823-74cd-9ceb-917978fedc5a">
									react-aggrid-framework-components example</a> by M. Hasbie (<a href="https://codepen.io/m_hasbie">@m_hasbie</a>)
								on <a href="https://codepen.io">CodePen</a>.
							</iframe>
						</div>
					</div>
				</div>
			</section>

			<section id="installation" className="row mb-4">
				<div className="col-12">
					<div className="card">
						<div className="card-body">
							<h2 className="h4">Installation</h2>
							<hr />
							<p>Install the package:</p>
							<pre className="card bg-dark text-white p-3"><code className="text-white">{PACKAGE_INSTALL}</code></pre>
							<p className="mt-3">
								Install the peer dependencies (React 18/19, AG Grid 37, Typeahead 6):
							</p>
							<pre className="card bg-dark text-white p-3"><code className="text-white">{PEER_INSTALL}</code></pre>
							<p className="mt-3">
								Include the Typeahead CSS and your app&apos;s Bootstrap CSS (the multi-select
								components render Bootstrap markup). For AG Grid theming in v37, import a
								Theming API theme such as <code>themeQuartz</code> from{' '}
								<code>ag-grid-community</code> and pass it to the grid&apos;s <code>theme</code>{' '}
								option — the legacy <code>ag-grid.css</code> / <code>ag-theme-*</code> CSS files
								must not be loaded alongside it:
							</p>
							<pre className="card bg-dark text-white p-3 mb-0"><code className="text-white">{CSS_IMPORTS}</code></pre>
						</div>
					</div>
				</div>
			</section>

			<section id="usage" className="row mb-4">
				<div className="col-12">
					<div className="card">
						<div className="card-body">
							<h2 className="h4">Usage</h2>
							<hr />
							<p>
								Register the modules with <code>AgGridProvider</code> and set{' '}
								<code>enableFilterHandlers</code> on <code>AgGridReact</code> — without it AG Grid
								ignores <code>{'{ component, doesFilterPass }'}</code> filter definitions (legacy
								mode is deprecated in AG Grid 37). The components are controlled displays: the grid
								owns the model and passes <code>model</code>/<code>onModelChange</code>, while row
								matching lives in the exported <code>doesFilterPass</code> helpers.
							</p>
							<pre className="card bg-dark text-white p-3 mb-0"><code className="text-white">{USAGE_EXAMPLE}</code></pre>
						</div>
					</div>
				</div>
			</section>

			<section id="options" className="row mb-5">
				<div className="col-12">
					<div className="card">
						<div className="card-body">
							<h2 className="h4">Options</h2>
							<hr />
							<p>
								The playground controls in the demo above are AG Grid column/grid configuration,
								not component props. This library has a single option, <code>options</code>,
								passed through AG Grid params:
							</p>
							<div className="table-responsive mb-4">
								<table className="table table-hover table-striped table-bordered">
									<thead className="table-dark">
										<tr><th>Option</th><th>Passed via</th><th>Type</th><th>Default</th><th>Description</th></tr>
									</thead>
									<tbody>
										<tr>
											<td><code>options</code></td>
											<td><code>filterParams</code> / <code>floatingFilterComponentParams</code></td>
											<td>object</td>
											<td><code>{'{ }'}</code></td>
											<td>Plain <code>key =&gt; label</code> map of selectable values (see the usage example). Keys are strings (<code>true</code>/<code>false</code> keys work); cell values are matched against keys by string comparison. Floating filters inherit <code>options</code> from the parent filter&apos;s <code>filterParams</code> if <code>floatingFilterComponentParams</code> is not passed.</td>
										</tr>
									</tbody>
								</table>
							</div>

							<h3 className="h5">Components &amp; helpers</h3>
							<div className="table-responsive mb-4">
								<table className="table table-hover table-striped table-bordered">
									<thead className="table-dark">
										<tr><th>Components</th><th>Filter model</th><th>Paired helper</th></tr>
									</thead>
									<tbody>
										<tr>
											<td><code>SelectFilter</code>, <code>SelectFloatingFilter</code></td>
											<td><code>{'{ value: \'lemon\' }'}</code></td>
											<td><code>selectFilterDoesFilterPass</code></td>
										</tr>
										<tr>
											<td><code>MultiSelectFilter</code>, <code>MultiSelectFloatingFilter</code></td>
											<td><code>{'{ value: [{ key: \'lemon\', name: \'Lemon\' }] }'}</code></td>
											<td><code>multiSelectFilterDoesFilterPass</code></td>
										</tr>
									</tbody>
								</table>
							</div>

							<h3 className="h5">Filter models</h3>
							<p>
								Models keep the pre-1.0 shape, so saved models remain compatible with{' '}
								<code>api.getFilterModel()</code> / <code>api.setFilterModel()</code> (and{' '}
								<code>getColumnFilterModel</code> / <code>setColumnFilterModel</code>).
							</p>
							<div className="table-responsive mb-4">
								<table className="table table-hover table-striped table-bordered">
									<thead className="table-dark">
										<tr><th>State</th><th>Select filter</th><th>Multi-select filter</th></tr>
									</thead>
									<tbody>
										<tr>
											<td>Active</td>
											<td><code>{'{ value: \'lemon\' }'}</code></td>
											<td><code>{'{ value: [{ key: \'lemon\', name: \'Lemon\' }] }'}</code></td>
										</tr>
										<tr>
											<td>Inactive</td>
											<td><code>null</code></td>
											<td><code>null</code></td>
										</tr>
									</tbody>
								</table>
							</div>

							<h3 className="h5">Notes</h3>
							<ul className="mb-4">
								<li>
									Register <code>ClientSideRowModelModule</code> and <code>CustomFilterModule</code>{' '}
									with <code>AgGridProvider</code>, pass the components directly (
									<code>filter: {'{ component, doesFilterPass }'}</code>), and set{' '}
									<code>enableFilterHandlers</code> on <code>AgGridReact</code>.
								</li>
								<li>
									Cell values are compared as strings, preserving the pre-1.0 behaviour (
									<code>false</code> matches <code>'false'</code>, <code>1</code> matches{' '}
									<code>'1'</code>).
								</li>
								<li>
									A <code>null</code> model means the filter is inactive — clearing a filter
									reports <code>null</code>, not an empty value.
								</li>
							</ul>

							<h3 className="h5">Migrating from 0.x</h3>
							<p className="mb-0">
								Version 1.0.0 is a breaking release (AG Grid 37 registration, controlled
								components, removed legacy methods, peer/CSS changes). See{' '}
								<a href="https://github.com/mhasbie/react-aggrid-framework-components#migrating-from-0x">
									Migrating from 0.x in the README
								</a>{' '}
								and <code>CHANGELOG.md</code> for the full list.
							</p>
						</div>
					</div>
				</div>
			</section>
		</AgGridProvider>
	);
}

createRoot(document.getElementById('container')).render(<App />);
