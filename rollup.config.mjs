import swc from '@rollup/plugin-swc';
import resolve from '@rollup/plugin-node-resolve';

const extensions = ['.js', '.jsx'];

export default {
	input: 'src/index.js',
	external: [
		'react',
		'react-dom',
		'react-bootstrap-typeahead',
		// automatic JSX runtime imports 'react/jsx-runtime'
		/^react($|\/)/,
		/^react-dom($|\/)/,
	],
	plugins: [
		resolve({ extensions }),
		swc({
			swc: {
				jsc: {
					parser: { syntax: 'ecmascript', jsx: true },
					transform: { react: { runtime: 'automatic' } },
					// Down-level newer syntax (e.g. optional chaining,
					// nullish coalescing) for ES-module browsers.
					target: 'es2019',
				},
			},
		}),
	],
	output: [
		{
			file: 'dist/react-aggrid-framework-components.esm.js',
			format: 'esm',
			sourcemap: true,
		},
		{
			file: 'dist/react-aggrid-framework-components.cjs.js',
			format: 'cjs',
			exports: 'named',
			sourcemap: true,
		},
	],
};
