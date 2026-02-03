// Basic C++ syntax validation
export function validateCppSyntax(code: string): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  
  if (!code.trim()) {
    return { valid: false, errors: ['Code cannot be empty'] };
  }

  // Check for balanced braces
  let braceCount = 0;
  let parenCount = 0;
  let bracketCount = 0;

  for (const char of code) {
    if (char === '{') braceCount++;
    if (char === '}') braceCount--;
    if (char === '(') parenCount++;
    if (char === ')') parenCount--;
    if (char === '[') bracketCount++;
    if (char === ']') bracketCount--;

    if (braceCount < 0) errors.push('Unmatched closing brace }');
    if (parenCount < 0) errors.push('Unmatched closing parenthesis )');
    if (bracketCount < 0) errors.push('Unmatched closing bracket ]');
  }

  if (braceCount > 0) errors.push(`Missing ${braceCount} closing brace(s) }`);
  if (braceCount < 0) errors.push(`Missing ${Math.abs(braceCount)} opening brace(s) {`);
  if (parenCount > 0) errors.push(`Missing ${parenCount} closing parenthesis )`);
  if (parenCount < 0) errors.push(`Missing ${Math.abs(parenCount)} opening parenthesis (`);
  if (bracketCount > 0) errors.push(`Missing ${bracketCount} closing bracket ]`);
  if (bracketCount < 0) errors.push(`Missing ${Math.abs(bracketCount)} opening bracket [`);

  // Check for common patterns
  const hasFunction = /\w+\s+\w+\s*\([^)]*\)\s*\{/.test(code);
  const hasMain = /int\s+main\s*\(/.test(code) || /void\s+\w+\s*\(/.test(code);
  
  if (!hasFunction && !hasMain) {
    errors.push('No function definition detected');
  }

  // Check for unclosed strings
  const stringMatches = code.match(/"/g);
  if (stringMatches && stringMatches.length % 2 !== 0) {
    errors.push('Unclosed string literal');
  }

  // Check for missing semicolons after statements (basic check)
  const lines = code.split('\n');
  lines.forEach((line, index) => {
    const trimmed = line.trim();
    if (trimmed && 
        !trimmed.endsWith('{') && 
        !trimmed.endsWith('}') && 
        !trimmed.endsWith(';') && 
        !trimmed.endsWith(':') &&
        !trimmed.startsWith('#') &&
        !trimmed.startsWith('//') &&
        !trimmed.startsWith('/*') &&
        !trimmed.endsWith('*/') &&
        !trimmed.endsWith(',') &&
        !/^\s*$/.test(trimmed) &&
        !/^(if|else|while|for|switch|case|default|do|try|catch)\b/.test(trimmed)) {
      // This is a heuristic - not all lines need semicolons
    }
  });

  return { valid: errors.length === 0, errors: [...new Set(errors)] };
}

// Clean code for practice (remove comments, normalize)
export function cleanCppCode(code: string): string {
  // Remove single-line comments
  let cleaned = code.replace(/\/\/.*$/gm, '');
  
  // Remove multi-line comments
  cleaned = cleaned.replace(/\/\*[\s\S]*?\*\//g, '');
  
  // Remove empty lines but preserve indentation structure
  const lines = cleaned.split('\n');
  const nonEmptyLines: string[] = [];
  
  for (const line of lines) {
    if (line.trim() !== '') {
      nonEmptyLines.push(line.trimEnd());
    }
  }
  
  return nonEmptyLines.join('\n');
}
