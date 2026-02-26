import * as fs from 'fs';
import { globSync } from 'glob';
import * as path from 'path';

export interface LanguageDetectionResult {
  language: string;
  confidence: number;
}

export function detectLanguage(projectPath: string): LanguageDetectionResult {
  let dartScore = 0;
  let jsScore = 0;
  let pyScore = 0;

  // Check manifest files (High signal)
  if (fs.existsSync(path.join(projectPath, 'pubspec.yaml'))) dartScore += 50;
  if (fs.existsSync(path.join(projectPath, 'package.json'))) jsScore += 50;
  if (fs.existsSync(path.join(projectPath, 'requirements.txt'))) pyScore += 50;

  // Sample file extensions
  // Note: we sample up to a certain depth or limit if projects are large, 
  // but globSync with ignore covers typical cases.
  const files = globSync('**/*.*', { 
    cwd: projectPath, 
    ignore: ['node_modules/**', '.git/**', 'build/**', 'dist/**', '.dart_tool/**'], 
    nodir: true 
  });
  
  for (const file of files) {
    if (file.endsWith('.dart')) dartScore += 1;
    else if (/\.(js|jsx|ts|tsx)$/.test(file)) jsScore += 1;
    else if (file.endsWith('.py')) pyScore += 1;
  }

  // Determine the highest score
  if (dartScore > jsScore && dartScore > pyScore) {
    // Cap confidence at 0.99 for heuristic
    return { language: 'Dart', confidence: Math.min(0.99, dartScore / 60) };
  } else if (jsScore > dartScore && jsScore > pyScore) {
    return { language: 'JavaScript/TypeScript', confidence: Math.min(0.99, jsScore / 60) };
  } else if (pyScore > dartScore && pyScore > jsScore) {
    return { language: 'Python', confidence: Math.min(0.99, pyScore / 60) };
  }

  return { language: 'Unknown', confidence: 0 };
}
