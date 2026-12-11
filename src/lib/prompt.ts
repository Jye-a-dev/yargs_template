import { createInterface } from 'node:readline/promises';
import { ValidationError } from '@/lib/errors.js';

export interface PromptOptions {
  yes?: boolean;
  noInput?: boolean;
  defaultValue?: boolean;
}

export async function confirmAction(
  message: string,
  options: PromptOptions = {},
): Promise<boolean> {
  if (options.yes) {
    return true;
  }

  if (options.noInput || !process.stdin.isTTY) {
    if (options.defaultValue !== undefined) {
      return options.defaultValue;
    }
    throw new ValidationError(
      'Interactive confirmation required. Re-run with --yes or remove --no-input.',
    );
  }

  const rl = createInterface({
    input: process.stdin,
    output: process.stderr,
  });

  try {
    const suffix = options.defaultValue === false ? '[y/N]' : '[Y/n]';
    const answer = (await rl.question(`${message} ${suffix} `)).trim().toLowerCase();
    if (!answer) {
      return options.defaultValue ?? true;
    }
    return answer === 'y' || answer === 'yes';
  } finally {
    rl.close();
  }
}
