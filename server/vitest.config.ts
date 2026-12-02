import { defineConfig } from 'vitest/config';
export default defineConfig({ test: { testTimeout: 30000, hookTimeout: 30000, env: { NODE_ENV: 'test', STORAGE_DRIVER: 'local' }, fileParallelism: false } });
