import { resolve } from 'path';
import { defineConfig } from 'vite';
export default defineConfig({
  build: {
    lib: {
      entry: resolve(__dirname, 'src/index.js'),
      name: 'perf-mark',
      fileName: (format) => 'perf-mark.' + format + '.js',
    },
  },
});
