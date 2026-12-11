import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const CLI_PATH = resolve(process.cwd(), 'dist/main.js');
const PKG = JSON.parse(readFileSync(resolve(process.cwd(), 'package.json'), 'utf8')) as {
  version: string;
};

function runCli(args: string[], envOverrides: Record<string, string> = {}) {
  return spawnSync(process.execPath, [CLI_PATH, ...args], {
    encoding: 'utf8',
    env: {
      ...process.env,
      ...envOverrides,
    },
  });
}

describe('yargscli CLI', () => {
  it('prints help with --help and exits 0', () => {
    const res = runCli(['--help']);
    expect(res.status).toBe(0);
    expect(res.stdout).toContain('yargscli <command> [options]');
    expect(res.stdout).toContain('example [name]');
    expect(res.stdout).toContain('completion <shell>');
  });

  it('prints version from package.json with --version and exits 0', () => {
    const res = runCli(['--version']);
    expect(res.status).toBe(0);
    expect(res.stdout.trim()).toBe(PKG.version);
  });

  it('outputs valid JSON for example --json', () => {
    const res = runCli(['example', 'Codex', '--json']);
    expect(res.status).toBe(0);
    const parsed = JSON.parse(res.stdout) as {
      message: string;
      name: string;
      greeting: string;
      dryRun: boolean;
      environment: string;
    };
    expect(parsed.message).toBe('Hello, Codex!');
    expect(parsed.name).toBe('Codex');
    expect(parsed.greeting).toBe('Hello');
    expect(parsed.dryRun).toBe(false);
    expect(parsed.environment).toBe('development');
  });

  it('respects NO_COLOR=1 without ANSI escape codes', () => {
    const res = runCli(['example', 'Clean'], { NO_COLOR: '1' });
    expect(res.status).toBe(0);
    expect(res.stdout).toContain('Hello, Clean!');
    expect(res.stdout).not.toContain('\u001b[');
    expect(res.stderr).not.toContain('\u001b[');
  });

  it('generates bash completion script', () => {
    const res = runCli(['completion', 'bash']);
    expect(res.status).toBe(0);
    expect(res.stdout).toContain('_yargscli_yargs_completions');
    expect(res.stdout).toContain('complete -o bashdefault');
  });

  it('exits with code 2 on invalid flag', () => {
    const res = runCli(['example', '--unknown-flag']);
    expect(res.status).toBe(2);
    expect(res.stderr).toMatch(/Unknown arguments?:.*unknown-flag/);
  });

  it('exits with code 2 on invalid command', () => {
    const res = runCli(['nonexistent-cmd']);
    expect(res.status).toBe(2);
    expect(res.stderr).toContain('Unknown argument: nonexistent-cmd');
  });
});
