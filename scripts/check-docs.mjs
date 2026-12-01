import fs from 'node:fs';
import path from 'node:path';

const errors = [];
const read = (rel) => fs.readFileSync(path.resolve(rel), 'utf8');
const fail = (msg) => errors.push(msg);

function findFiles(dir, ext) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...findFiles(full, ext));
    else if (entry.name.endsWith(ext)) out.push(full);
  }
  return out;
}

// 1. AGENTS.md character limit
const agentsLen = read('AGENTS.md').length;
if (agentsLen >= 12000) fail(`AGENTS.md is ${agentsLen} chars (must be < 12000).`);

// 2 & 3. IMPLEMENTATION_PLAN.md chunk status sync + Activity Log + learn notes
const planMd = read('docs/IMPLEMENTATION_PLAN.md');
const planFiles = findFiles('docs/plan', '.md');
const activitySection = planMd.split('## Activity Log')[1] ?? '';

for (const line of planMd.split(/\r?\n/)) {
  const match = line.match(/^\|\s*`([A-Z]+-\d+)`\s*\|[^|]*\|[^|]*\|[^|]*\|\s*`(\[.\])`/);
  if (!match) continue;
  const [, id, status] = match;
  const specPath = planFiles.find((f) => path.basename(f).startsWith(`${id}-`));
  if (!specPath) {
    fail(`Missing chunk spec file for ${id}`);
    continue;
  }
  const specText = fs.readFileSync(specPath, 'utf8');
  const unchecked = (specText.match(/^- \[ \]/gm) ?? []).length;
  const checked = (specText.match(/^- \[x\]/gm) ?? []).length;

  if (status === '[x]' && (unchecked > 0 || checked === 0)) {
    fail(`${id} is [x] in IMPLEMENTATION_PLAN.md but has ${checked} [x] and ${unchecked} [ ] tasks.`);
  }
  if (status === '[ ]' && checked > 0) {
    fail(`${id} is [ ] in IMPLEMENTATION_PLAN.md but has ${checked} checked tasks.`);
  }
  if (status === '[x]' && id !== 'DOC-00') {
    if (!activitySection.includes(`\`${id}\``)) fail(`${id} is [x] but missing Activity Log row.`);
    const slug = path.basename(specPath);
    if (!fs.existsSync(path.resolve('docs/learn', slug))) fail(`Missing learner note docs/learn/${slug}`);
  }
}

// 4. Socket.IO protocol event coverage (active once shared/src/protocol.ts exists)
if (fs.existsSync('shared/src/protocol.ts')) {
  const proto = read('shared/src/protocol.ts');
  const netDoc = read('docs/NETWORK_PROTOCOL.md');
  for (const [, ev] of proto.matchAll(/['"]((?:room|game):[a-z_]+)['"]\s*:/g)) {
    if (!netDoc.includes(ev)) fail(`Socket event "${ev}" in protocol.ts is missing from docs/NETWORK_PROTOCOL.md`);
  }
}

// 5. Approved dependencies log coverage
const archDoc = read('docs/ARCHITECTURE.md');
for (const pkgFile of ['package.json', 'shared/package.json', 'client/package.json', 'server/package.json']) {
  const pkg = JSON.parse(read(pkgFile));
  const deps = { ...pkg.dependencies, ...pkg.devDependencies };
  for (const name of Object.keys(deps)) {
    if (!name.startsWith('@tokka/') && !archDoc.includes(`\`${name}\``)) {
      fail(`Package "${name}" in ${pkgFile} is not listed in docs/ARCHITECTURE.md Approved Dependencies Log.`);
    }
  }
}

if (errors.length > 0) {
  console.error('check:docs FAILED:\n- ' + errors.join('\n- '));
  process.exit(1);
}
console.log(`check:docs PASSED (AGENTS.md: ${agentsLen} chars).`);
