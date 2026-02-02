import * as fs from 'fs';
import * as path from 'path';
import { ScanEngine } from '../../scanner/engine';
import { formatOutput } from '../../output/formatters';
import { ScanOptions } from '../../types';

export async function scanCommand(skillPath: string, options: { format: string; verbose: boolean }): Promise<void> {
  const resolvedPath = path.resolve(skillPath);
  
  if (!fs.existsSync(resolvedPath)) {
    console.error(`Error: Path not found: ${resolvedPath}`);
    process.exit(1);
  }

  const scanOptions: ScanOptions = {
    path: resolvedPath,
    format: options.format as 'json' | 'text' | 'ci',
    verbose: options.verbose
  };

  try {
    const engine = new ScanEngine();
    const result = await engine.scan(scanOptions);
    const output = formatOutput(result, scanOptions);
    console.log(output);
    
    // Exit with error code if findings are critical
    if (result.rating === 'WARNING') {
      process.exit(1);
    }
  } catch (error) {
    console.error(`Error scanning skill: ${error instanceof Error ? error.message : error}`);
    process.exit(1);
  }
}
