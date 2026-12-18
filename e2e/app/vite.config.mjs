import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const appDir = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(appDir, '../..');

export default defineConfig({
	root: appDir,
	plugins: [react()],
	server: {
		port: 5174,
		strictPort: true,
		host: '127.0.0.1',
		fs: {
			allow: [repoRoot],
		},
	},
	preview: {
		port: 5174,
		strictPort: true,
		host: '127.0.0.1',
	},
});
