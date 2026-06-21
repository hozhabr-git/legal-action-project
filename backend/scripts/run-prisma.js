require('./load-env');

const { spawnSync } = require('child_process');
const { resolve } = require('path');

const backendRoot = resolve(__dirname, '..');
const prismaBin = resolve(backendRoot, 'node_modules/.bin/prisma');
const args = process.argv.slice(2);

const result = spawnSync(prismaBin, args, {
  stdio: 'inherit',
  env: process.env,
  cwd: backendRoot,
});

process.exit(result.status ?? 1);
