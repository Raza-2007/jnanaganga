// Serverless entry for Vercel: the whole Express API runs as one function at /api/*.
import { assertProductionSecrets } from './config';
import { createApp } from './app';

assertProductionSecrets();
const app = createApp();
export default app;
