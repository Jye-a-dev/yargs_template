import { resolve } from 'node:path';
import { ValidationError } from '@/lib/errors.js';
import { fileExists, readJsonFile } from '@/lib/fs.js';

export type LocalConfig = Record<string, unknown>;

const DEFAULT_CONFIG_FILES = ['.yargsclirc.json', 'config.json'] as const;

export async function loadLocalConfig(explicitPath?: string): Promise<LocalConfig> {
  if (explicitPath) {
    const resolvedPath = resolve(process.cwd(), explicitPath);
    if (!(await fileExists(resolvedPath))) {
      throw new ValidationError(`Config file not found: ${resolvedPath}`);
    }
    try {
      const parsed = await readJsonFile<unknown>(resolvedPath);
      if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
        throw new ValidationError(`Config file must contain a JSON object: ${resolvedPath}`);
      }
      return parsed as LocalConfig;
    } catch (error) {
      if (error instanceof ValidationError) {
        throw error;
      }
      throw new ValidationError(
        `Invalid JSON in config file ${resolvedPath}: ${error instanceof Error ? error.message : String(error)}`,
      );
    }
  }

  for (const filename of DEFAULT_CONFIG_FILES) {
    const candidate = resolve(process.cwd(), filename);
    if (await fileExists(candidate)) {
      try {
        const parsed = await readJsonFile<unknown>(candidate);
        if (typeof parsed === 'object' && parsed !== null && !Array.isArray(parsed)) {
          return parsed as LocalConfig;
        }
      } catch (error) {
        throw new ValidationError(
          `Invalid JSON in ${filename}: ${error instanceof Error ? error.message : String(error)}`,
        );
      }
    }
  }

  return {};
}
