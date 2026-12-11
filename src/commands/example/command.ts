import type { CommandModule } from 'yargs';
import { Printer } from '@/lib/printer.js';
import type { GlobalArgs } from '@/types/cli.js';
import { runExampleService } from './services.js';

export interface ExampleCommandArgs extends GlobalArgs {
  name?: string;
  greeting: string;
  'dry-run': boolean;
}

export const exampleCommand: CommandModule<GlobalArgs, ExampleCommandArgs> = {
  command: 'example [name]',
  describe: 'Run the example command to verify CLI configuration and output',
  builder: (yargs) =>
    yargs
      .positional('name', {
        type: 'string',
        describe: 'Target name to greet',
        default: 'world',
      })
      .option('greeting', {
        alias: 'g',
        type: 'string',
        describe: 'Greeting prefix',
        default: 'Hello',
      })
      .option('dry-run', {
        type: 'boolean',
        describe: 'Simulate execution without side effects',
        default: false,
      }),
  handler: async (argv) => {
    const result = await runExampleService(
      {
        name: argv.name,
        greeting: argv.greeting,
        dryRun: argv['dry-run'],
      },
      argv,
    );

    const printer = new Printer({
      json: argv.json,
      quiet: argv.quiet,
      verbose: argv.verbose,
    });

    if (printer.isJson) {
      printer.json(result);
      return;
    }

    const c = printer.c();
    printer.data(`${c.bold(result.message)} ${c.dim(`[${result.environment}]`)}`);
  },
};
