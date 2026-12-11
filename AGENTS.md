# AGENTS.md

## Overview

Production-ready TypeScript CLI template (`yargscli`) built with Yargs (ESM), Zod, dotenv, picocolors, tsup, and Vitest.

## Architecture

- `src/main.ts`: Thin entry point. Registers global flags, Yargs commands, `.strict()`, `.fail()`, `SIGINT` (exit `130`), and calls `.parseAsync()`.
- `src/config/env.ts`: Zod-validated runtime config with precedence: CLI Flags > OS Env / `.env` > `.yargsclirc.json` / `config.json` > defaults.
- `src/lib/printer.ts`: Structured output (`stdout` for data/`--json`, `stderr` for logs/errors), respecting `NO_COLOR=1`, `--quiet`, `--verbose`.
- `src/lib/prompt.ts`: Interactive confirmation/input helpers honoring `--yes` and `--no-input`.
- `src/lib/fs.ts`: Safe async filesystem helpers.
- `src/lib/config-loader.ts`: Loads `.yargsclirc.json`, `config.json`, or explicit `--config <path>`.
- `src/commands/<name>/`: Modular `CommandModule` (`command.ts`, `schemas.ts`, `services.ts`).

## Rules

- NEVER use `yargs.argv` sync getter or `require('yargs')`; always use `yargs(hideBin(process.argv))` and `.parseAsync()`.
- NEVER call `process.exit()` inside `src/commands/*/services.ts`; throw typed errors (`CliError` with `exitCode` 1 or 2) and let `main.ts` handle exit codes.
- Exit codes: `0` success, `1` runtime error, `2` validation/syntax error, `130` `SIGINT`.
- All user-facing data goes to `stdout`; diagnostics, progress, and errors go to `stderr`.
- Respect `NO_COLOR=1` and `--json` across all commands.

## Verification

Run before committing:

1. `npm run type-check`
2. `npm run lint`
3. `npm run build`
4. `npm test`
