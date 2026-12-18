# react-aggrid-framework-components

[![version](https://img.shields.io/npm/v/react-aggrid-framework-components.svg?style=plastic)](http://npm.im/react-aggrid-framework-components)
[![downloads](https://img.shields.io/npm/dt/react-aggrid-framework-components.svg?style=plastic)](http://npm-stat.com/charts.html?package=react-aggrid-framework-components&from=2018-01-01)
[![issues](https://img.shields.io/github/issues/mhasbie/react-aggrid-framework-components.svg?style=plastic)](https://github.com/mhasbie/react-aggrid-framework-components/issues)
[![MIT License](https://img.shields.io/npm/l/react-aggrid-framework-components.svg?style=plastic)](http://opensource.org/licenses/MIT)

[Ag-Grid](https://www.ag-grid.com/) custom built framework components for [ag-grid-react](https://www.npmjs.com/package/ag-grid-react).

Select and Multi-select filter components (main filter + floating filter) for Ag-Grid.

**Version 1.0.0** targets **AG Grid 37**, **React 18 or 19**, and
[react-bootstrap-typeahead](https://github.com/ericgio/react-bootstrap-typeahead) 6.
It uses AG Grid's current *filter handlers* API (`enableFilterHandlers`), so the
components are controlled displays paired with exported `doesFilterPass` helpers.
See [Migrating from 0.x](#migrating-from-0x) if you are upgrading.

## Demo

|  |  |
| --- | --- |
| GitHub Pages | [mhasbie.github.io/react-aggrid-framework-components](https://mhasbie.github.io/react-aggrid-framework-components/) |
| CodePen | [react-aggrid-framework-components example](https://codepen.io/editor/m_hasbie/pen/01a286cc-a823-74cd-9ceb-917978fedc5a) |

The GitHub Pages site is served from the committed `docs/` folder. Run
`npm run build:demo` to regenerate `docs/demo.bundle.js` after changing the
demo source in `docs/App.jsx`.

## Installation

```bash
npm install --save react-aggrid-framework-components
```

Install the peer dependencies (React 18/19, AG Grid 37, Typeahead 6):

```bash
npm install --save react react-dom ag-grid-react ag-grid-community react-bootstrap-typeahead
```

Include the Typeahead CSS and your app's Bootstrap CSS (the multi-select
components render Bootstrap markup). For AG Grid theming, import a Theming API
theme such as `themeQuartz` from `ag-grid-community` and pass it to the grid's
`theme` option (see the usage example) — in AG Grid 37 the legacy
`ag-grid.css` / `ag-theme-*` CSS files must not be loaded alongside it:

```javascript
import 'react-bootstrap-typeahead/css/Typeahead.css';
// Bootstrap 5 apps: also add the bs5 variant
// import 'react-bootstrap-typeahead/css/Typeahead.bs5.css';
```

## Usage example

```javascript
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
}
```

Notes:

- Register the modules with `AgGridProvider` and set `enableFilterHandlers` on
  `AgGridReact` — without it AG Grid ignores `{ component, doesFilterPass }`
  filter definitions (legacy mode is deprecated in AG Grid 37).
- `options` in `filterParams` / `floatingFilterComponentParams` is a plain
  `key => label` object. Keys are strings (`true`/`false` keys work, as above);
  cell values are matched against keys by string comparison.
- The floating filters also inherit `options` from the parent filter's
  `filterParams` if you don't pass `floatingFilterComponentParams`.

### Filter models

Models keep the pre-1.0 shape, so saved models remain compatible with
`api.getFilterModel()` / `api.setFilterModel()` (and
`getColumnFilterModel` / `setColumnFilterModel`):

- Select: `{ value: 'lemon' }`, or `null` when no filter is applied.
- Multi-select: `{ value: [{ key: 'lemon', name: 'Lemon' }] }`, or `null`.

A `null` model means the filter is inactive — clearing a filter reports `null`,
not an empty value.

### Props

#### options

Object containing `key => value` pairs for the Select and MultiSelect filters
(refer to the usage example).

## Migrating from 0.x

1.0.0 is a breaking release:

- **AG Grid registration changed.** `frameworkComponents`, string filter names
  (`filter: 'selectFilter'`), `enableFilter`, `gridOptions.context`, and
  `floatingFilterComponent: 'selectFloatingFilter'` are gone. Pass the
  components directly: `filter: { component, doesFilterPass }` and
  `floatingFilterComponent: SelectFloatingFilter`, register
  `CustomFilterModule` + `ClientSideRowModelModule` via `AgGridProvider`, and
  set `enableFilterHandlers`. (`suppressFilterButton` is now
  `suppressFloatingFilterButton`.)
- **Legacy component methods are removed:** `isFilterActive`, `getModel`,
  `setModel`, instance `doesFilterPass`, `filterChangedCallback`,
  `onFloatingFilterChanged`, and `onParentModelChanged` no longer exist. The
  components are controlled: the grid passes `model`/`onModelChange`, and row
  matching lives in the exported `selectFilterDoesFilterPass` /
  `multiSelectFilterDoesFilterPass` helpers.
- **Empty selection is now `null`** (previously the floating filters emitted an
  empty-value model due to a bug).
- **Dependencies:** React 18/19 and ag-grid-react 37 are required;
  `react-bootstrap-typeahead` must be v6. `underscore`, `underscore.string`,
  and `react-dom-factories` are no longer needed (no longer peers).
- **CSS:** the vendored Bootstrap/Typeahead CSS under `src/css` is removed.
  Import `react-bootstrap-typeahead/css/Typeahead.css` (+ the `.bs5` variant
  for Bootstrap 5) and your own Bootstrap CSS instead.
- **Bundle:** Webpack/Babel 6 builds (`lib/`, UMD/minified `dist/`) are replaced
  by Rollup ESM/CJS bundles in `dist/`.

See `CHANGELOG.md` for the full list.

# License

MIT License
