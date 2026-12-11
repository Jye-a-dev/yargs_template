import { readFileSync } from 'node:fs';
import yargs, { type CommandModule } from 'yargs';
import { hideBin } from 'yargs/helpers';
import { exampleCommand } from '@/commands/example/command.js';
import { completionCommand } from '@/commands/completion/command.js';
import { CliError } from '@/lib/errors.js';
import { Printer } from '@/lib/printer.js';
import type { GlobalArgs } from '@/types/cli.js';

interface PackageJson {
  version: string;
}

function getPackageVersion(): string {
  const pkgUrl = new URL('../package.json', import.meta.url);
  const pkg = JSON.parse(readFileSync(pkgUrl, 'utf8')) as PackageJson;
  return pkg.version;
}

process.on('SIGINT', () => {
  process.stderr.write('\nInterrupted (SIGINT)\n');
  process.exit(130);
});

async function main(): Promise<void> {
  const version = getPackageVersion();
  const printer = new Printer();

  const parser = yargs(hideBin(process.argv))
    .scriptName('yargscli')
    .usage('Usage: $0 <command> [options]')
    .option('json', {
      type: 'boolean',
      describe: 'Output machine-readable JSON to stdout',
      default: false,
      global: true,
    })
    .option('yes', {
      alias: 'y',
      type: 'boolean',
      describe: 'Skip interactive confirmation prompts',
      default: false,
      global: true,
    })
    .option('no-input', {
      type: 'boolean',
      describe: 'Fail if interactive input is required',
      default: false,
      global: true,
    })
    .option('verbose', {
      alias: 'V',
      type: 'boolean',
      describe: 'Enable verbose diagnostic logging',
      default: false,
      global: true,
    })
    .option('quiet', {
      alias: 'q',
      type: 'boolean',
      describe: 'Suppress non-error diagnostic output',
      default: false,
      global: true,
    })
    .option('config', {
      alias: 'c',
      type: 'string',
      describe: 'Path to JSON config file',
      global: true,
    })
    .command(exampleCommand as unknown as CommandModule<object, GlobalArgs>)
    .command(completionCommand as unknown as CommandModule<object, GlobalArgs>)
    .demandCommand(1, 'Please specify a command. Run --help for usage.')
    .strict()
    .help('help')
    .alias('h', 'help')
    .version('version', 'Show version number', version)
    .alias('v', 'version')
    .fail((msg, err, yargsInstance) => {
      if (err instanceof CliError) {
        printer.error(err.message);
        process.exit(err.exitCode);
      }

      if (err) {
        printer.error(err.message || 'Unexpected runtime error');
        process.exit(1);
      }

      if (msg) {
        printer.error(msg);
        process.stderr.write(`\n${yargsInstance.help()}\n`);
        process.exit(2);
      }

      process.exit(2);
    });

  await parser.parseAsync();
}

main().catch((err: unknown) => {
  const printer = new Printer();
  if (err instanceof CliError) {
    printer.error(err.message);
    process.exit(err.exitCode);
  }
  printer.error(err instanceof Error ? err.message : String(err));
  process.exit(1);
});
