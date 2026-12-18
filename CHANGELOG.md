# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.1] - 2026-12-18

Fixed demo

### Fixed

- Fixed missing task column in the live demo

## [1.0.0] - 2026-12-18

First stable release. Modernizes the library for React 18/19 and AG Grid 37.
This is a breaking release — see the migration notes in the README.

### Added

- Support for React 18 and React 19 (`react`/`react-dom` peer range
  `^18.0.0 || ^19.0.0`) and AG Grid 37 (`ag-grid-react` peer `^37.0.0`).
- AG Grid 37 filter-handlers API components: the four filters are now
  controlled functional components driven by `model` / `onModelChange`
  props, used with `enableFilterHandlers: true`.
- Exported `doesFilterPass` helpers for use in column definitions:
  `selectFilterDoesFilterPass` and `multiSelectFilterDoesFilterPass`.
- Rollup build producing ESM and CJS bundles in `dist/`
  (`react-aggrid-framework-components.esm.js` / `.cjs.js`), exposed via the
  package `exports` map.
- Vitest unit test suite (`npm test`) covering the filter components, the
  exported `doesFilterPass` helpers, and shared utilities, using Testing
  Library on jsdom.

### Changed

- Rewrote all four class components (`SelectFilter`, `SelectFloatingFilter`,
  `MultiSelectFilter`, `MultiSelectFloatingFilter`) as functional components.
  Usage is now `filter: { component, doesFilterPass }` plus a direct
  `floatingFilterComponent` reference, with `CustomFilterModule` /
  `ClientSideRowModelModule` registered via `AgGridProvider`.
- Updated `react-bootstrap-typeahead` peer to `^6.4.2` and adapted to its
  v6 API (removed `bodyContainer`, supplies the required `id`).
- Replaced the Webpack 1 / Babel 6 build with Rollup 5 + SWC
  (`@rollup/plugin-swc`); no Babel tooling is used.
- Filter models keep the `{ value }` shape for compatibility with saved
  filter models; an inactive filter is now represented by a `null` model,
  per AG Grid 37 convention. Component sources moved to `.jsx` files.

### Removed

- Legacy AG Grid component API: `isFilterActive()`, `getModel()`,
  `setModel()`, instance `doesFilterPass()`, `filterChangedCallback`,
  `onFloatingFilterChanged()`, and `onParentModelChanged()`. The
  `frameworkComponents` registration pattern (string filter names) is no
  longer supported — pass components directly in the column definition.
- `underscore` and `underscore.string` dependencies (replaced with native
  JS helpers) and the unused `react-dom-factories` peer dependency.
- Webpack/Babel 6 tooling and artifacts: `webpack.config.js`, `.babelrc`,
  the Babel `lib/` output, and the UMD/minified `dist/` bundles.
- Vendored CSS previously shipped from `src/css/` (Bootstrap 3 and the old
  Typeahead stylesheet). Import `react-bootstrap-typeahead` CSS and your
  application's Bootstrap CSS instead.
- Dead Travis CI configuration (`.travis.yml`).

### Fixed

- Floating filters now emit a `null` model when cleared; previously an
  `_.isEmpty[...]` indexing bug meant an empty selection was reported as an
  active filter with an empty value.
- Main filters no longer mutate component state directly when a model is
  restored; state is fully controlled by AG Grid via props.
- Floating filters now show the correct field name in their placeholder and
  `aria-label` (e.g. `Select Fruit...`). AG Grid 37 floating filter params
  carry `column` but no `colDef`, so `SelectFloatingFilter` and
  `MultiSelectFloatingFilter` now resolve the name via
  `column.getColDef()`; previously they rendered a bare `Select ...`.
