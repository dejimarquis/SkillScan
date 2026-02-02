import { SkillMetadata, ToolDefinition } from '../../types';

export function parseSkillJson(content: string): SkillMetadata {
  try {
    const json = JSON.parse(content);
    
    const tools: ToolDefinition[] = [];
    if (json.tools && Array.isArray(json.tools)) {
      for (const tool of json.tools) {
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
      name: json.name || '',
      description: json.description,
      version: json.version,
      author: json.author,
      tools,
      rawContent: content,
      frontmatter: json
    };
  } catch {
    // Invalid JSON, return minimal metadata
    return {
      name: '',
      rawContent: content,
      frontmatter: {}
    };
  }
}
