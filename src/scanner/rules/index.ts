import { Rule } from '../../types';
import { HiddenInstructionsRule } from './hidden-instructions';
import { FileAccessRule } from './file-access';
import { PromptInjectionRule } from './prompt-injection';
import { SensitivePathsRule } from './sensitive-paths';

const rules: Rule[] = [
  new HiddenInstructionsRule(),
  new FileAccessRule(),
  new PromptInjectionRule(),
  new SensitivePathsRule()
];

export function getAllRules(): Rule[] {
  return rules;
}

export function getRuleById(id: string): Rule | undefined {
  return rules.find(r => r.id === id);
}
