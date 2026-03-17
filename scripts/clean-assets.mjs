import { mkdirSync, rmSync } from 'node:fs';

rmSync('dist/assets', { recursive: true, force: true });
mkdirSync('dist/assets', { recursive: true });
