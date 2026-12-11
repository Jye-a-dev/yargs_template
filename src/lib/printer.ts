import pc from 'picocolors';

export interface PrinterOptions {
  json?: boolean;
  quiet?: boolean;
  verbose?: boolean;
  noColor?: boolean;
}

export class Printer {
  private readonly jsonMode: boolean;
  private readonly quietMode: boolean;
  private readonly verboseMode: boolean;
  private readonly colors: ReturnType<typeof pc.createColors>;

  constructor(options: PrinterOptions = {}) {
    this.jsonMode = Boolean(options.json);
    this.quietMode = Boolean(options.quiet);
    this.verboseMode = Boolean(options.verbose);

    const disableColor =
      Boolean(options.noColor) ||
      process.env['NO_COLOR'] === '1' ||
      process.env['NO_COLOR'] === 'true' ||
      Boolean(process.env['NO_COLOR'] && process.env['NO_COLOR'].length > 0);

    this.colors = pc.createColors(!disableColor);
  }

  public get isJson(): boolean {
    return this.jsonMode;
  }

  public data(text: string): void {
    process.stdout.write(`${text}\n`);
  }

  public json(payload: unknown): void {
    process.stdout.write(`${JSON.stringify(payload, null, 2)}\n`);
  }

  public info(message: string): void {
    if (this.quietMode || this.jsonMode) return;
    process.stderr.write(`${this.colors.cyan('info')} ${message}\n`);
  }

  public success(message: string): void {
    if (this.quietMode || this.jsonMode) return;
    process.stderr.write(`${this.colors.green('ok')} ${message}\n`);
  }

  public warn(message: string): void {
    if (this.quietMode) return;
    process.stderr.write(`${this.colors.yellow('warn')} ${message}\n`);
  }

  public debug(message: string): void {
    if (!this.verboseMode || this.quietMode) return;
    process.stderr.write(`${this.colors.dim('debug')} ${message}\n`);
  }

  public error(message: string): void {
    process.stderr.write(`${this.colors.red('error')} ${message}\n`);
  }

  public c(): ReturnType<typeof pc.createColors> {
    return this.colors;
  }
}
