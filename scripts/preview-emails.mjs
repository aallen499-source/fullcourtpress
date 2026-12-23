// Write every sample email to a folder as HTML, to look at in a browser.
// Run: node scripts/preview-emails.mjs <folder>
import { mkdirSync, writeFileSync } from 'node:fs';
import { emailSamples } from './email-samples.mjs';
const out = process.argv[2];
if (!out) { console.error('Usage: node scripts/preview-emails.mjs <folder>'); process.exit(1); }
mkdirSync(out, { recursive: true });
const all = await emailSamples();
for (const [k, m] of Object.entries(all)) writeFileSync(`${out}/${k}.html`, m.html);
writeFileSync(`${out}/subjects.json`, JSON.stringify(Object.fromEntries(Object.entries(all).map(([k, m]) => [k, m.subject])), null, 1));
console.log(`${Object.keys(all).length} emails written to ${out}`);
