import dotenv from 'dotenv';
import { z } from 'zod';
import { ValidationError } from '@/lib/errors.js';
import { loadLocalConfig } from '@/lib/config-loader.js';

export const EnvSchema = z.object({
  APP_ENV: z.enum(['development', 'staging', 'production']).default('development'),
  LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error']).default('info'),
  API_BASE_URL: z.string().url().default('http://localhost:3000/api'),
});

export type AppEnv = z.infer<typeof EnvSchema>;

export interface EnvOverrides {
  configPath?: string;
  verbose?: boolean;
  quiet?: boolean;
  appEnv?: string;
  logLevel?: string;
  apiBaseUrl?: string;
}

/**
 * Loads and validates runtime configuration.
 * Precedence: CLI Flags > OS Env / .env > local .yargsclirc.json / config.json > defaults.
 */
export async function loadConfig(overrides: EnvOverrides = {}): Promise<AppEnv> {
  // Suppress dotenv stdout banner so --json output stays clean
  dotenv.config({ quiet: true } as dotenv.DotenvConfigOptions);

  const fileConfig = await loadLocalConfig(overrides.configPath);

  const cliLogLevel = overrides.verbose ? 'debug' : overrides.quiet ? 'error' : overrides.logLevel;

  const rawConfig = {
    APP_ENV:
      overrides.appEnv ??
      process.env['APP_ENV'] ??
      (typeof fileConfig['APP_ENV'] === 'string'
        ? fileConfig['APP_ENV']
        : typeof fileConfig['appEnv'] === 'string'
          ? fileConfig['appEnv']
          : undefined),
    LOG_LEVEL:
      cliLogLevel ??
      process.env['LOG_LEVEL'] ??
      (typeof fileConfig['LOG_LEVEL'] === 'string'
        ? fileConfig['LOG_LEVEL']
        : typeof fileConfig['logLevel'] === 'string'
          ? fileConfig['logLevel']
          : undefined),
    API_BASE_URL:
      overrides.apiBaseUrl ??
      process.env['API_BASE_URL'] ??
      (typeof fileConfig['API_BASE_URL'] === 'string'
        ? fileConfig['API_BASE_URL']
        : typeof fileConfig['apiBaseUrl'] === 'string'
          ? fileConfig['apiBaseUrl']
          : undefined),
  };

  const result = EnvSchema.safeParse(rawConfig);
  if (!result.success) {
    const details = result.error.issues
      .map((issue) => `${issue.path.join('.') || 'config'}: ${issue.message}`)
      .join('; ');
    throw new ValidationError(`Invalid configuration: ${details}`);
  }

  return result.data;
}
