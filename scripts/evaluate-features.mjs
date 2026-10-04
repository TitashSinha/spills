import { execFileSync } from 'node:child_process';
execFileSync(process.execPath, ['node_modules/vitest/vitest.mjs', 'run', 'src/lib/image-relevance.test.ts'], { stdio: 'inherit' });
