// Runs all checks. Needs Node 22+ (node:sqlite).
import { execFileSync } from 'node:child_process';
let failed = 0;
for (const t of ['test.mjs', 'test2.mjs', 'test3.mjs', 'test4.mjs', 'test5.mjs', 'test6.mjs', 'test7.mjs']) {
  try { process.stdout.write(execFileSync(process.execPath, ['--no-warnings', new URL(t, import.meta.url).pathname], { encoding: 'utf8' })); }
  catch (e) { process.stdout.write(e.stdout || ''); failed++; }
}
process.exit(failed ? 1 : 0);
