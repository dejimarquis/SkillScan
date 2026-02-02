#!/usr/bin/env node
import { Command } from 'commander';
import { scanCommand } from './commands/scan';

const program = new Command();

program
  .name('skillscan')
  .description('Trust verification for AI agent skills - scan, score, and verify before installation')
  .version('0.1.0');

program
  .command('scan <path>')
  .description('Scan a skill directory or file for security issues')
  .option('-f, --format <format>', 'Output format: json, text, ci', 'text')
  .option('-v, --verbose', 'Show detailed output', false)
  .action(scanCommand);

program.parse();
