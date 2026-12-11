import { loadConfig } from '@/config/env.js';
import { ValidationError } from '@/lib/errors.js';
import { Printer } from '@/lib/printer.js';
import type { GlobalArgs } from '@/types/cli.js';
import { ExampleArgsSchema, type ExampleResult } from './schemas.js';

export async function runExampleService(
  rawInput: unknown,
  globals: GlobalArgs,
): Promise<ExampleResult> {
  const parsed = ExampleArgsSchema.safeParse(rawInput);
  if (!parsed.success) {
    const msg = parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ');
    throw new ValidationError(msg);
  }

  const config = await loadConfig({
    configPath: globals.config,
    verbose: globals.verbose,
    quiet: globals.quiet,
  });

  const printer = new Printer({
    json: globals.json,
    quiet: globals.quiet,
    verbose: globals.verbose,
  });

  printer.debug(`Loaded config for APP_ENV=${config.APP_ENV}`);
  if (parsed.data.dryRun) {
    printer.info('Dry-run mode enabled; no side effects performed.');
  }

  return {
    message: `${parsed.data.greeting}, ${parsed.data.name}!`,
    name: parsed.data.name,
    greeting: parsed.data.greeting,
    dryRun: parsed.data.dryRun,
    environment: config.APP_ENV,
    apiBaseUrl: config.API_BASE_URL,
  };
}
