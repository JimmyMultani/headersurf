// Talks to the AMO API so signing can resume after a timeout instead of re-uploading.
//
//   node scripts/amo-signed-xpi.mjs exists   <manifest.json>
//     Exit 0 if this version is already on AMO, 3 if it isn't, 1 on any other error.
//   node scripts/amo-signed-xpi.mjs download <manifest.json> <out-dir> [--timeout-minutes N]
//     Waits until AMO has signed this version, then saves surfheader-<version>.xpi to <out-dir>.
//
// The add-on ID and version come from the built manifest. Credentials come from WEB_EXT_API_KEY
// (JWT issuer) and WEB_EXT_API_SECRET, which scripts/sign-firefox.sh sets. They're only used to
// sign short-lived request tokens and are never printed.
import { createHmac, randomUUID } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';

const API = 'https://addons.mozilla.org/api/v5';
const POLL_INTERVAL_MS = 30_000;
const EXIT_NOT_FOUND = 3;

const [command, manifestPath, outDir, ...rest] = process.argv.slice(2);
const usage =
  'Usage: amo-signed-xpi.mjs exists <manifest.json> | download <manifest.json> <out-dir> [--timeout-minutes N]';
if (!manifestPath || !['exists', 'download'].includes(command)) fail(usage);
if (command === 'download' && !outDir) fail(usage);

const issuer = process.env.WEB_EXT_API_KEY;
const secret = process.env.WEB_EXT_API_SECRET;
if (!issuer || !secret)
  fail('Set WEB_EXT_API_KEY and WEB_EXT_API_SECRET (the AMO JWT issuer and secret).');

const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
const guid = manifest.browser_specific_settings?.gecko?.id;
const { version } = manifest;
if (!guid || !version) fail('The manifest needs gecko.id and a version.');

const timeoutFlag = rest.indexOf('--timeout-minutes');
const timeoutMinutes = timeoutFlag === -1 ? 60 : Number(rest[timeoutFlag + 1]);

if (command === 'exists') {
  const found = await getVersion();
  console.log(
    found
      ? `${version} is already on AMO (${found.file?.status}).`
      : `${version} isn't on AMO yet.`,
  );
  process.exit(found ? 0 : EXIT_NOT_FOUND);
}

const deadline = Date.now() + timeoutMinutes * 60_000;
for (;;) {
  const found = await getVersion();
  if (!found) fail(`${version} isn't on AMO; upload it first.`);

  const status = found.file?.status;
  if (status === 'public' && found.file.url) {
    const file = join(outDir, `surfheader-${version}.xpi`);
    mkdirSync(outDir, { recursive: true });
    writeFileSync(file, Buffer.from(await request(found.file.url).then((r) => r.arrayBuffer())));
    console.log(`Downloaded signed ${version} to ${file}`);
    break;
  }
  if (status === 'disabled') {
    fail(`AMO rejected or disabled ${version}. Check the version in the AMO Developer Hub.`);
  }
  if (Date.now() >= deadline) {
    fail(
      `${version} is still "${status}" after ${timeoutMinutes} minutes. Re-run the Release workflow ` +
        'for this tag once AMO approves it; the upload is kept and signing resumes.',
    );
  }
  console.log(`${version} is "${status}" on AMO; checking again in ${POLL_INTERVAL_MS / 1000}s…`);
  await sleep(POLL_INTERVAL_MS);
}

/** The AMO version record, or null if this version hasn't been uploaded. */
async function getVersion() {
  const url = `${API}/addons/addon/${encodeURIComponent(guid)}/versions/v${encodeURIComponent(version)}/`;
  const response = await request(url, { allowNotFound: true });
  return response.status === 404 ? null : response.json();
}

async function request(url, { allowNotFound = false } = {}) {
  const response = await fetch(url, { headers: { Authorization: `JWT ${token()}` } });
  if (response.ok || (allowNotFound && response.status === 404)) return response;
  fail(`AMO request failed: HTTP ${response.status} ${await response.text()}`);
}

/** A short-lived HS256 JWT, as AMO's API expects. */
function token() {
  const encode = (value) => Buffer.from(JSON.stringify(value)).toString('base64url');
  const now = Math.floor(Date.now() / 1000);
  const body = `${encode({ alg: 'HS256', typ: 'JWT' })}.${encode({ iss: issuer, jti: randomUUID(), iat: now, exp: now + 60 })}`;
  return `${body}.${createHmac('sha256', secret).update(body).digest('base64url')}`;
}

function fail(message) {
  console.error(message);
  process.exit(1);
}
