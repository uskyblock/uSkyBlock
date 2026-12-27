// The old addresses (src/data/redirects.js) as Cloudflare Bulk Redirects.
//
//   node scripts/cloudflare-redirects.mjs csv [file]   the list as the dashboard's CSV import takes it (stdout without a file)
//   node scripts/cloudflare-redirects.mjs sync         replaces the items of the Bulk Redirect List with the list
//   node scripts/cloudflare-redirects.mjs sync --dry-run   says what sync would send, and sends nothing
//
// sync needs CLOUDFLARE_API_TOKEN (a token with Account Filter Lists: Edit), CLOUDFLARE_ACCOUNT_ID and
// CLOUDFLARE_LIST_ID (the Bulk Redirect List, of kind "redirect"; README.md, "Redirects through Cloudflare"). It
// replaces every item of the list in one bulk operation and waits for Cloudflare to finish it.
import { writeFileSync } from 'node:fs';
import { redirects } from '../src/data/redirects.js';
import { bulkRedirects, bulkRedirectsCsv, ORIGIN } from '../src/lib/redirect-list.js';

const API = 'https://api.cloudflare.com/client/v4';
const [command, ...rest] = process.argv.slice(2);
const items = bulkRedirects(redirects, ORIGIN);

async function call(method, path, token, body) {
  const response = await fetch(`${API}${path}`, {
    method,
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const json = await response.json().catch(() => ({}));
  if (!response.ok || json.success === false) {
    const errors = (json.errors ?? []).map((e) => `${e.code}: ${e.message}`).join('; ');
    throw new Error(`${method} ${path}: HTTP ${response.status}${errors ? ` (${errors})` : ''}`);
  }
  return json.result;
}

async function sync(dryRun) {
  const body = items.map((redirect) => ({ redirect, comment: 'uskyblock.org old address' }));
  if (dryRun) {
    console.log(`Would replace the list's items with ${body.length} redirects:`);
    console.log(JSON.stringify(body, null, 2));
    return;
  }
  const env = (name) => process.env[name] || (() => { throw new Error(`${name} is not set; see the top of this script`); })();
  const token = env('CLOUDFLARE_API_TOKEN');
  const lists = `/accounts/${env('CLOUDFLARE_ACCOUNT_ID')}/rules/lists`;
  const { operation_id: operation } = await call('PUT', `${lists}/${env('CLOUDFLARE_LIST_ID')}/items`, token, body);
  for (let wait = 1000; ; wait = Math.min(wait * 2, 10000)) {
    const status = await call('GET', `${lists}/bulk_operations/${operation}`, token);
    if (status.status === 'completed') break;
    if (status.status === 'failed') throw new Error(`Cloudflare failed the bulk operation ${operation}: ${status.error ?? 'no reason given'}`);
    await new Promise((resolve) => setTimeout(resolve, wait));
  }
  console.log(`The list holds the ${body.length} redirects.`);
}

if (command === 'csv') {
  const csv = bulkRedirectsCsv(items);
  if (rest[0]) writeFileSync(rest[0], csv);
  else process.stdout.write(csv);
} else if (command === 'sync') {
  await sync(rest.includes('--dry-run'));
} else {
  console.error('Use: node scripts/cloudflare-redirects.mjs csv [file] | sync [--dry-run]');
  process.exit(2);
}
