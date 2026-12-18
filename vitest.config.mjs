import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
	plugins: [react()],
	test: {
		environment: 'jsdom',
		globals: true,
		setupFiles: ['./test/setup.js'],
		include: ['src/**/*.test.{js,jsx}', 'test/**/*.test.{js,jsx}'],
	},
});
