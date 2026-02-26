import * as fs from 'fs';
import { globSync } from 'glob';
import * as path from 'path';

export interface FrameworkDetectionResult {
  framework: string | null;
}

export function detectFramework(projectPath: string, language: string): FrameworkDetectionResult {
  if (language === 'Dart') {
    const pubspecPath = path.join(projectPath, 'pubspec.yaml');
    let hasFlutterSdk = false;
    
    if (fs.existsSync(pubspecPath)) {
      const pubspecContent = fs.readFileSync(pubspecPath, 'utf-8');
      if (pubspecContent.includes('sdk: flutter') || pubspecContent.includes('flutter:')) {
        hasFlutterSdk = true;
      }
    }

    // Check for package:flutter/ imports in lib
    let importsFlutter = false;
    try {
      const dartFiles = globSync('lib/**/*.dart', { cwd: projectPath });
      for (const file of dartFiles) {
        const content = fs.readFileSync(path.join(projectPath, file), 'utf-8');
        if (content.includes('package:flutter/')) {
          importsFlutter = true;
          break;
        }
      }
    } catch(e) {
      // Ignore directory read errors
    }

    if (hasFlutterSdk || importsFlutter) {
      return { framework: 'Flutter' };
    }
  }

  if (language === 'JavaScript/TypeScript') {
    const packageJsonPath = path.join(projectPath, 'package.json');
    if (fs.existsSync(packageJsonPath)) {
      const content = fs.readFileSync(packageJsonPath, 'utf-8');
      if (content.includes('"react"')) {
        return { framework: 'React' };
      }
    }
  }

  return { framework: null };
}
