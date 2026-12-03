#!/usr/bin/env node
/**
 * create-nest-docker
 * ==================
 *
 * Creates a new project from the nest-docker template:
 *
 *   npm create nest-docker@latest my-api
 *   pnpm create nest-docker my-api
 *   npx create-nest-docker my-api --ref v1.4.0
 *
 * The NestJS project itself is generated on the first `make start`, inside Docker:
 * this command only lays down the template and prepares the folder.
 */

import { execSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { parseArgs } from 'node:util';

import * as prompts from '@clack/prompts';
import { downloadTemplate } from 'giget';

// Replace <your-account> with the GitHub account or organization hosting the template.
const TEMPLATE_REPOSITORY = 'gh:<your-account>/nest-docker';

/** Files that describe the template itself, not the new project. */
const TEMPLATE_ONLY_FILES = ['CHANGELOG.md'];

const PROJECT_NAME_PATTERN = /^[a-z0-9][a-z0-9-]*$/;

const { positionals, values } = parseArgs({
  allowPositionals: true,
  options: {
    ref: { type: 'string', default: 'main' },
    'skip-git': { type: 'boolean', default: false },
    help: { type: 'boolean', short: 'h', default: false },
  },
});

if (values.help) {
  console.log(`Usage: npm create nest-docker@latest [project-name] [-- options]

Options:
  --ref <branch|tag>  Template version to use (default: main), e.g. --ref v1.4.0
  --skip-git          Do not initialize a git repository
  -h, --help          Show this help`);
  process.exit(0);
}

prompts.intro('create-nest-docker');

const name = await askProjectName(positionals[0]);
const target = resolve(name);

if (existsSync(target) && readdirSync(target).length > 0) {
  prompts.cancel(`The folder "${name}" already exists and is not empty.`);
  process.exit(1);
}

const spinner = prompts.spinner();
spinner.start(`Downloading the template (${values.ref})`);
try {
  await downloadTemplate(`${TEMPLATE_REPOSITORY}#${values.ref}`, { dir: target });
} catch (error) {
  spinner.stop('Download failed');
  prompts.cancel(error instanceof Error ? error.message : String(error));
  process.exit(1);
}
for (const file of TEMPLATE_ONLY_FILES) {
  rmSync(join(target, file), { force: true });
}
spinner.stop('Template ready');

createEnvFile(target, name);
prompts.log.success('.env created from .env.example');

if (!values['skip-git']) {
  initGitRepository(target);
}

if (!isDockerComposeAvailable()) {
  prompts.log.warn('Docker Compose was not found. Install Docker Desktop before running make start.');
}

prompts.outro(`Project created. Next steps:

  cd ${name}
  make start

The first start generates the NestJS project (a minute or two).
Then open https://localhost/api and https://localhost/api/docs`);

// -----------------------------------------------------------------------------

/** Uses the name given on the command line, or asks for one. */
async function askProjectName(fromArgs) {
  if (fromArgs) {
    if (!PROJECT_NAME_PATTERN.test(fromArgs)) {
      prompts.cancel('The project name may only contain lowercase letters, digits and dashes.');
      process.exit(1);
    }
    return fromArgs;
  }

  const answer = await prompts.text({
    message: 'Project name?',
    placeholder: 'my-api',
    validate: (value) =>
      PROJECT_NAME_PATTERN.test(value ?? '') ? undefined : 'Use lowercase letters, digits and dashes',
  });

  if (prompts.isCancel(answer)) {
    prompts.cancel('Cancelled.');
    process.exit(0);
  }

  return answer;
}

/** .env from the documented example, with the project name filled in. */
function createEnvFile(directory, projectName) {
  const example = readFileSync(join(directory, '.env.example'), 'utf8');
  writeFileSync(join(directory, '.env'), example.replace(/^APP_NAME=.*$/m, `APP_NAME=${projectName}`));
}

/** git init + the commit message hook. Skipped silently when git is missing. */
function initGitRepository(directory) {
  try {
    execSync('git init --quiet --initial-branch=main', { cwd: directory, stdio: 'ignore' });
    execSync('git config core.hooksPath .githooks', { cwd: directory, stdio: 'ignore' });
    prompts.log.success('Git repository initialized, commit message check enabled');
  } catch {
    prompts.log.warn('Git is not available: skipped repository initialization.');
  }
}

function isDockerComposeAvailable() {
  try {
    execSync('docker compose version', { stdio: 'ignore' });
    return true;
  } catch {
    return false;
  }
}
