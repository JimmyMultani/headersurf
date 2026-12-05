// Builds the self-hosted Firefox update site: the signed .xpi plus updates.json.
// Usage: node scripts/updates-json.mjs <manifest.json> <signed.xpi> <out-dir>
// The public base URL comes from the manifest's gecko.update_url, so it's set in one place
// (wxt.config.ts). Firefox only follows https update URLs and checks the file against update_hash.
import { createHash } from 'node:crypto';
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const [manifestPath, xpiPath, outDir] = process.argv.slice(2);
if (!outDir) {
  throw new Error('Usage: node scripts/updates-json.mjs <manifest.json> <signed.xpi> <out-dir>');
}

const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
const { id, update_url: updateUrl } = manifest.browser_specific_settings?.gecko ?? {};
if (!id || !updateUrl?.startsWith('https://')) {
  throw new Error('The manifest needs gecko.id and an https gecko.update_url');
}

const file = `surfheader-${manifest.version}.xpi`;
const xpi = readFileSync(xpiPath);
mkdirSync(outDir, { recursive: true });
copyFileSync(xpiPath, join(outDir, file));

const update = {
  version: manifest.version,
  update_link: new URL(file, updateUrl).href,
  update_hash: `sha256:${createHash('sha256').update(xpi).digest('hex')}`,
};
writeFileSync(
  join(outDir, 'updates.json'),
  `${JSON.stringify({ addons: { [id]: { updates: [update] } } }, null, 2)}\n`,
);
console.log(`${update.version} → ${update.update_link}`);
