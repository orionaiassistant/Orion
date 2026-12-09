// Prints the one command that creates your first Super Admin in D1. The password is hashed here and never stored in plain text.
// Usage: ORION_ADMIN_EMAIL=you@example.com ORION_ADMIN_PASSWORD='…' npm run admin
import { hashPassword, passwordProblems } from '../src/lib.js';
const email = (process.env.ORION_ADMIN_EMAIL || '').trim().toLowerCase(), pw = process.env.ORION_ADMIN_PASSWORD || '';
if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { console.error('Set ORION_ADMIN_EMAIL.'); process.exit(1); }
const probs = passwordProblems(pw); if (probs.length) { console.error('ORION_ADMIN_PASSWORD needs ' + probs.join(', ') + '.'); process.exit(1); }
const hash = await hashPassword(pw), id = 'ad_' + crypto.randomUUID().replace(/-/g, '').slice(0, 20);
const sql = `INSERT INTO admins(id,email,password_hash,role) VALUES('${id}','${email.replace(/'/g, "''")}','${hash}','super_admin') ON CONFLICT(email) DO UPDATE SET password_hash=excluded.password_hash, role='super_admin';`;
console.log('Run this once, then clear ORION_ADMIN_PASSWORD from your shell:\n');
console.log(`npx wrangler d1 execute orion --remote --command "${sql}"`);
