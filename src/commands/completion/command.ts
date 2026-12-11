import type { CommandModule } from 'yargs';
import { Printer } from '@/lib/printer.js';
import type { GlobalArgs } from '@/types/cli.js';
import { SupportedShells } from './schemas.js';
import { generateCompletionScript } from './services.js';

export interface CompletionCommandArgs extends GlobalArgs {
  shell: string;
}

export const completionCommand: CommandModule<GlobalArgs, CompletionCommandArgs> = {
  command: 'completion <shell>',
  describe: 'Generate shell completion script (bash, zsh, fish, powershell)',
  builder: (yargs) =>
    yargs.positional('shell', {
      type: 'string',
      describe: 'Target shell',
      choices: SupportedShells,
      demandOption: true,
    }),
  handler: async (argv) => {
    const result = generateCompletionScript({ shell: argv.shell });
    const printer = new Printer({
      json: argv.json,
      quiet: argv.quiet,
      verbose: argv.verbose,
    });

    if (printer.isJson) {
      printer.json(result);
      return;
    }

    printer.data(result.script);
  },
};
