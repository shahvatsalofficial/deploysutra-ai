// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Vatsal Shah
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { checkFiles } from '../scripts/check-repo-settings.mjs';

const root = path.resolve(fileURLToPath(new URL('../', import.meta.url)));
const script = path.join(root, 'scripts', 'check-repo-settings.mjs');

function tempRepo(files) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ds-repo-'));
  fs.mkdirSync(path.join(dir, '.github'), { recursive: true });
  for (const [rel, body] of Object.entries(files)) {
    const dest = path.join(dir, rel);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, body);
  }
  return dir;
}

test('clean CODEOWNERS and PR template pass', () => {
  assert.deepEqual(checkFiles(root), []);
  const run = spawnSync(process.execPath, [script], { cwd: root, encoding: 'utf8' });
  assert.equal(run.status, 0, run.stderr);
  assert.match(run.stdout, /repo settings files ok/);
});

test('missing CODEOWNERS fails', () => {
  const dir = tempRepo({
    '.github/PULL_REQUEST_TEMPLATE.md': 'Request review from vatsalshah-ai and vatsalshah12.\n'
  });
  const errors = checkFiles(dir);
  assert.ok(errors.some(e => e.includes('CODEOWNERS')));
});

test('CODEOWNERS without required reviewers fails', () => {
  const dir = tempRepo({
    '.github/CODEOWNERS': '* @shahvatsalofficial\n',
    '.github/PULL_REQUEST_TEMPLATE.md': 'Request review from vatsalshah-ai and vatsalshah12.\n'
  });
  const errors = checkFiles(dir);
  assert.ok(errors.some(e => e.includes('vatsalshah-ai')));
  assert.ok(errors.some(e => e.includes('vatsalshah12')));
});

test('PR template without reviewers fails', () => {
  const dir = tempRepo({
    '.github/CODEOWNERS': '* @shahvatsalofficial @vatsalshah-ai @vatsalshah12\n',
    '.github/PULL_REQUEST_TEMPLATE.md': '## What changed\n'
  });
  const errors = checkFiles(dir);
  assert.ok(errors.some(e => e.includes('PR template missing vatsalshah-ai')));
});
