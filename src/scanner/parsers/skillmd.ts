import matter from 'gray-matter';
import { SkillMetadata, ToolDefinition } from '../../types';

export function parseSkillMd(content: string): SkillMetadata {
  const { data: frontmatter, content: bodyContent } = matter(content);
  
  // Extract tools from frontmatter if present
  const tools: ToolDefinition[] = [];
  if (frontmatter.tools && Array.isArray(frontmatter.tools)) {
    for (const tool of frontmatter.tools) {
      if (typeof tool === 'object' && tool.name) {
        tools.push({
          name: tool.name,
          description: tool.description,
          parameters: tool.parameters
        });
      }
    }
  }
  
  return {
    name: frontmatter.name || frontmatter.title || '',
    description: frontmatter.description || extractFirstParagraph(bodyContent),
    version: frontmatter.version,
    author: frontmatter.author,
    tools,
    rawContent: content,
    frontmatter
  };
}

function extractFirstParagraph(content: string): string {
  const lines = content.split('\n');
  const paragraphLines: string[] = [];
  
  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.startsWith('#')) continue; // Skip headers
    if (trimmed === '' && paragraphLines.length > 0) break;
    if (trimmed !== '') {
      paragraphLines.push(trimmed);
    }
  }
  
  return paragraphLines.join(' ').slice(0, 200);
}
