const { config } = require('dotenv');
const { resolve } = require('path');

const backendRoot = resolve(__dirname, '..');

[
  resolve(backendRoot, '.env'),
  resolve(backendRoot, '../.env.development'),
  resolve(backendRoot, '../.env.example'),
].forEach((path) => {
  config({ path, override: false });
});
