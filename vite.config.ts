import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  build: {
    rolldownOptions: {
      onwarn(warning, defaultHandler) {
        // xyflow が同梱する react-compiler-runtime の "use no memo" は、まとめると効かないという通知だけで害はない
        const fromDeps = warning.id?.includes('node_modules') ?? false;
        if (warning.code === 'MODULE_LEVEL_DIRECTIVE' && fromDeps) return;
        defaultHandler(warning);
      },
      output: {
        // 大きなライブラリは別のファイルにして、アプリ側の更新でキャッシュが無駄にならないようにする
        codeSplitting: {
          groups: [
            {
              name: 'chakra',
              test: /node_modules[\\/](@chakra-ui|@ark-ui|@zag-js|@emotion|@pandacss|@floating-ui|@internationalized|@swc)[\\/]/,
            },
            {
              name: 'react',
              test: /node_modules[\\/](react|react-dom|scheduler|react-router|zustand|use-sync-external-store)[\\/]/,
            },
            { name: 'xyflow', test: /node_modules[\\/](@xyflow|d3-[a-z-]+|classcat)[\\/]/ },
          ],
        },
      },
    },
  },
});
