import { mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { buildMatrixCatalog } from '../src/data/scriptMatrix1000.ts';
import { REPAIR_SCRIPTS_54 } from '../src/data/repairScripts54.ts';

const outRoot = process.cwd();
const matrixDir = join(outRoot, 'scripts', 'matrix');

if (existsSync(matrixDir) && !process.argv.includes('--force')) {
  console.log('[export_matrix] scripts/matrix already exists — skipping (use --force to regenerate).');
  process.exit(0);
}

const matrix = buildMatrixCatalog('all', 'all');
console.log(`[export_matrix] Generating ${matrix.length} matrix scripts into scripts/matrix/...`);

for (const m of matrix) {
  const fullPath = join(outRoot, m.relPath);
  mkdirSync(dirname(fullPath), { recursive: true });
  writeFileSync(fullPath, m.content, {
    encoding: 'utf8',
    mode: m.os === 'linux' ? 0o755 : 0o644,
  });
}

const indexData = {
  version: '3.6.0',
  totalCoreScripts: REPAIR_SCRIPTS_54.length,
  totalMatrixScripts: matrix.length,
  totalScripts: REPAIR_SCRIPTS_54.length + matrix.length,
  scripts: matrix.map((m) => ({
    path: m.relPath,
    family: m.familyId,
    category: m.category,
    os: m.os,
    title: m.title,
  })),
};

const indexPath = join(outRoot, 'scripts', 'index.json');
mkdirSync(dirname(indexPath), { recursive: true });
writeFileSync(indexPath, JSON.stringify(indexData, null, 2), 'utf8');
console.log(`[export_matrix] Done! Total scripts indexed: ${indexData.totalScripts}`);
