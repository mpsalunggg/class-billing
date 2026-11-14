import { execSync } from 'node:child_process';
import { writeFileSync, readFileSync, existsSync } from 'node:fs';

const raw = execSync('pnpm exec supabase status -o env', { encoding: 'utf8' });

const status = Object.fromEntries(
  raw
    .split('\n')
    .map((line) => line.match(/^([A-Z_]+)="(.*)"$/))
    .filter(Boolean)
    .map(([, key, value]) => [key, value]),
);

for (const key of ['API_URL', 'PUBLISHABLE_KEY']) {
  if (!status[key]) {
    console.error(`Missing ${key}. Is Supabase running? Try: pnpm db:start`);
    process.exit(1);
  }
}

const files = {
  'frontend/.env': {
    VITE_SUPABASE_URL: status.API_URL,
    VITE_SUPABASE_PUBLISHABLE_KEY: status.PUBLISHABLE_KEY,
    VITE_API_URL: 'http://localhost:3000',
  },
  'backend/.env': {
    SUPABASE_URL: status.API_URL,
    SUPABASE_PUBLISHABLE_KEY: status.PUBLISHABLE_KEY,
    PORT: '3000',
    FRONTEND_URL: 'http://localhost:5173',
  },
};

for (const [path, vars] of Object.entries(files)) {
  const content = Object.entries(vars).map(([k, v]) => `${k}=${v}`).join('\n') + '\n';
  const current = existsSync(path) ? readFileSync(path, 'utf8') : '';
  if (current === content) {
    console.log(`${path} is up to date`);
  } else {
    writeFileSync(path, content);
    console.log(`wrote ${path}`);
  }
}