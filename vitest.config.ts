import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { voucherPlugin } from './voucher-plugin';

export default defineConfig({
  plugins: [react(), voucherPlugin()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    css: false,
    coverage: {
      provider: 'v8',
      include: ['src/lib/**', 'src/types.ts'],
      reporter: ['text', 'html'],
    },
  },
});
