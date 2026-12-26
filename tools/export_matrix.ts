import { mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { buildMatrixCatalog } from '../src/data/scriptMatrix1000.ts';
import { buildExtraMatrix5000 } from '../src/data/usbFlashMatrix5000.ts';
import { REPAIR_SCRIPTS_54 } from '../src/data/repairScripts54.ts';

const outRoot = process.cwd();
const matrixDir = join(outRoot, 'scripts', 'matrix');
const extraDir = join(outRoot, 'scripts', 'extra5000');

if (existsSync(matrixDir) && existsSync(extraDir) && !process.argv.includes('--force')) {
  console.log('[export_matrix] scripts/matrix & scripts/extra5000 already exist — skipping (use --force to regenerate).');
  process.exit(0);
}

const matrix = buildMatrixCatalog('all', 'all');
const extra = buildExtraMatrix5000('all', 'all');
console.log(`[export_matrix] Generating ${matrix.length} matrix + ${extra.length} extra5000 scripts...`);

for (const m of matrix) {
  const fullPath = join(outRoot, m.relPath);
  mkdirSync(dirname(fullPath), { recursive: true });
  writeFileSync(fullPath, m.content, { encoding: 'utf8', mode: m.os === 'linux' ? 0o755 : 0o644 });
}

for (const e of extra) {
  const fullPath = join(outRoot, e.relPath);
  mkdirSync(dirname(fullPath), { recursive: true });
  writeFileSync(fullPath, e.content, { encoding: 'utf8', mode: e.os === 'linux' ? 0o755 : 0o644 });
}

const indexData = {
  version: '3.7.0',
  totalCoreScripts: REPAIR_SCRIPTS_54.length,
  totalMatrixScripts: matrix.length,
  totalExtraScripts: extra.length,
  totalScripts: REPAIR_SCRIPTS_54.length + matrix.length + extra.length,
  scripts: [
    ...matrix.map((m) => ({
      path: m.relPath,
      family: m.familyId,
      category: m.category,
      os: m.os,
      title: m.title,
    })),
    ...extra.map((e) => ({
      path: e.relPath,
      family: e.familyId,
      category: e.category,
      os: e.os,
      title: e.titleAr,
      titleEn: e.titleEn,
    })),
  ],
};

const indexPath = join(outRoot, 'scripts', 'index.json');
mkdirSync(dirname(indexPath), { recursive: true });
writeFileSync(indexPath, JSON.stringify(indexData, null, 2), 'utf8');
console.log(`[export_matrix] Done! Total scripts indexed: ${indexData.totalScripts}`);
