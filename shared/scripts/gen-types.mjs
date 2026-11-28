import { spawnSync } from 'node:child_process';

const projectId = process.env.SUPABASE_PROJECT_ID;
if (!projectId) {
  console.error('Set SUPABASE_PROJECT_ID before generating database types.');
  process.exit(1);
}
const command = process.platform === 'win32' ? 'npx.cmd' : 'npx';
const result = spawnSync(command, ['supabase', 'gen', 'types', 'typescript', '--project-id', projectId, '--schema', 'public'], { encoding: 'utf8' });
if (result.error) throw result.error;
if (result.status !== 0) {
  process.stderr.write(result.stderr);
  process.exit(result.status ?? 1);
}
await import('node:fs/promises').then(({ writeFile }) => writeFile(new URL('../src/database.types.ts', import.meta.url), result.stdout));
