import { z } from 'zod';

export const SupportedShells = ['bash', 'zsh', 'fish', 'powershell'] as const;

export const CompletionArgsSchema = z.object({
  shell: z.enum(SupportedShells),
});

export type SupportedShell = z.infer<typeof CompletionArgsSchema>['shell'];
