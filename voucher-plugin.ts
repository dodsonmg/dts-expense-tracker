import { build } from 'esbuild';
import type { Plugin } from 'vite';
import { fileURLToPath } from 'node:url';

// Bundle the worksheet as a classic, self-contained script: no file://
// module loading, network calls, or external assets needed at the office.
export function voucherPlugin(): Plugin {
  const id = '\0virtual:voucher-script';
  return {
    name: 'voucher-script',
    resolveId(source) { if (source === 'virtual:voucher-script') return id; },
    async load(source) {
      if (source !== id) return;
      const result = await build({
        entryPoints: [fileURLToPath(new URL('./src/voucher/entry.ts', import.meta.url))],
        bundle: true, write: false, format: 'iife', platform: 'browser',
        target: 'es2022', minify: true, define: { 'process.env.NODE_ENV': '"production"' },
      });
      return 'export default ' + JSON.stringify(result.outputFiles[0].text);
    },
  };
}
