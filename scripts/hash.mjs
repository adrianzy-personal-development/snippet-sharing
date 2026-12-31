// Pemakaian: node scripts/hash.mjs "password-baru"
import { pbkdf2Sync, randomBytes } from 'node:crypto';
const pw = process.argv[2];
if (!pw) { console.error('Pemakaian: node scripts/hash.mjs "password-baru"'); process.exit(1); }
const salt = randomBytes(16).toString('hex');
console.log(`ADMIN_PASS: '${salt}:${pbkdf2Sync(pw, Buffer.from(salt, 'hex'), 100000, 32, 'sha256').toString('hex')}'`);
