import { z } from 'zod';

export const ExampleArgsSchema = z.object({
  name: z.string().trim().min(1, 'Name cannot be empty').default('world'),
  greeting: z.string().trim().min(1, 'Greeting cannot be empty').default('Hello'),
  dryRun: z.boolean().default(false),
});

export type ExampleInput = z.infer<typeof ExampleArgsSchema>;

export interface ExampleResult {
  message: string;
  name: string;
  greeting: string;
  dryRun: boolean;
  environment: string;
  apiBaseUrl: string;
}
