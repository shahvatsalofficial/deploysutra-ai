#!/usr/bin/env node
// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Vatsal Shah
// Checks CODEOWNERS, the pull request template, and (with --live) GitHub
// collaborator access plus required status checks on main.
// Default run is offline and blocking. --live talks to GitHub and is report-only
// unless --strict is also passed.
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const REVIEWERS = ['vatsalshah-ai', 'vatsalshah12'];
const REQUIRED_CHECKS = [
  'test (ubuntu-latest, node 22)',
  'test (windows-latest, node 22)',
  'npm pack and clean install',
  'secret scan'
];

export function checkFiles(root = ROOT) {
  const errors = [];
  const ownersPath = join(root, '.github', 'CODEOWNERS');
  const templatePath = join(root, '.github', 'PULL_REQUEST_TEMPLATE.md');
  if (!existsSync(ownersPath)) errors.push('missing .github/CODEOWNERS');
  else {
    const owners = readFileSync(ownersPath, 'utf8');
    if (!/^\*\s+@/m.test(owners)) errors.push('CODEOWNERS has no * rule');
    for (const login of REVIEWERS) {
      if (!owners.includes(`@${login}`)) errors.push(`CODEOWNERS missing @${login}`);
    }
  }
  if (!existsSync(templatePath)) errors.push('missing .github/PULL_REQUEST_TEMPLATE.md');
  else {
    const template = readFileSync(templatePath, 'utf8');
    for (const login of REVIEWERS) {
      if (!template.includes(login)) errors.push(`PR template missing ${login}`);
    }
  }
  return errors;
}

function ghJson(args) {
  const result = spawnSync('gh', args, { encoding: 'utf8' });
  if (result.status !== 0) {
    const err = (result.stderr || result.stdout || 'gh failed').trim();
    throw new Error(err.slice(0, 400));
  }
  return JSON.parse(result.stdout || 'null');
}

export function checkLive(repo = process.env.GITHUB_REPOSITORY || 'shahvatsalofficial/deploysutra-ai') {
  const errors = [];
  if (!/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(repo)) {
    return ['GITHUB_REPOSITORY is not owner/name'];
  }
  let collaborators = [];
  try {
    collaborators = ghJson(['api', `repos/${repo}/collaborators`, '--jq', '[.[].login]']);
  } catch (err) {
    errors.push(`collaborators: ${err.message}`);
  }
  for (const login of REVIEWERS) {
    if (!collaborators.includes(login)) errors.push(`${login} is not a collaborator`);
  }
  try {
    const protection = ghJson(['api', `repos/${repo}/branches/main/protection`]);
    const contexts = protection?.required_status_checks?.contexts ?? [];
    if (!contexts.length) errors.push('main has no required status checks');
    for (const name of REQUIRED_CHECKS) {
      if (!contexts.includes(name)) errors.push(`required check missing: ${name}`);
    }
  } catch (err) {
    errors.push(`branch protection: ${err.message}`);
  }
  try {
    const owners = ghJson(['api', `repos/${repo}/codeowners/errors`]);
    if (Array.isArray(owners?.errors) && owners.errors.length) {
      errors.push(`CODEOWNERS invalid: ${owners.errors.length} error(s)`);
    }
  } catch (err) {
    errors.push(`CODEOWNERS API: ${err.message}`);
  }
  return errors;
}

function main(argv = process.argv.slice(2)) {
  const live = argv.includes('--live');
  const strict = argv.includes('--strict');
  const errors = checkFiles();
  if (live) errors.push(...checkLive());
  if (errors.length) {
    console.error(errors.join('\n'));
    process.exit(live && !strict ? 0 : 1);
  }
  console.log(live ? 'repo settings live check finished' : 'repo settings files ok');
}

const isDirect = process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1]);
if (isDirect) main();
