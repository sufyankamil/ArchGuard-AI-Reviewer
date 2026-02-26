import * as fs from 'fs';
import { globSync } from 'glob';
import * as path from 'path';

export interface FlutterAnalysisResult {
  setState_count: number;
  state_management: string;
  architecture_type: 'feature-based' | 'layered' | 'flat';
  business_logic_in_ui: boolean;
  dependency_count: number;
}

export function analyzeFlutterProject(projectPath: string): FlutterAnalysisResult {
  // 1. Count setState usage
  const dartFiles = globSync('lib/**/*.dart', { cwd: projectPath });
  let setStateCount = 0;
  for (const file of dartFiles) {
    const content = fs.readFileSync(path.join(projectPath, file), 'utf-8');
    // Count exact occurrences of "setState("
    const matches = content.match(/setState\(/g);
    if (matches) {
      setStateCount += matches.length;
    }
  }

  // 2. Detect State Management Library and 5. Dependency Hygiene
  let stateManagement = 'None (Local State Only)';
  let dependencyCount = 0;
  const pubspecPath = path.join(projectPath, 'pubspec.yaml');
  
  if (fs.existsSync(pubspecPath)) {
    const content = fs.readFileSync(pubspecPath, 'utf-8');
    
    // Simple heuristic for dependency count: lines starting with 2 spaces and word chars under dependencies/dev_dependencies
    const depsRegex = /^  [a-zA-Z0-9_]+:/gm;
    const depsMatches = content.match(depsRegex);
    if (depsMatches) {
      dependencyCount = depsMatches.length;
    }

    if (content.match(/^  flutter_bloc:/m)) stateManagement = 'flutter_bloc';
    else if (content.match(/^  riverpod:/m) || content.match(/^  flutter_riverpod:/m) || content.match(/^  hooks_riverpod:/m)) stateManagement = 'riverpod';
    else if (content.match(/^  provider:/m)) stateManagement = 'provider';
    else if (content.match(/^  get:/m)) stateManagement = 'get';
    else if (content.match(/^  mobx:/m) || content.match(/^  flutter_mobx:/m)) stateManagement = 'mobx';
  }

  // 3. Detect Layer Separation
  let architectureType: 'feature-based' | 'layered' | 'flat' = 'flat';
  const hasData = fs.existsSync(path.join(projectPath, 'lib', 'data'));
  const hasDomain = fs.existsSync(path.join(projectPath, 'lib', 'domain'));
  const hasPresentation = fs.existsSync(path.join(projectPath, 'lib', 'presentation'));
  const hasFeatures = fs.existsSync(path.join(projectPath, 'lib', 'features'));

  if (hasData && hasDomain && hasPresentation) {
    architectureType = 'layered';
  } else if (hasFeatures) {
    architectureType = 'feature-based';
  }

  // 4. Detect Business Logic in UI
  let businessLogicInUi = false;
  const uiDirs = ['lib/presentation', 'lib/screens', 'lib/ui'];
  
  for (const dir of uiDirs) {
    const fullDirPath = path.join(projectPath, dir);
    if (!fs.existsSync(fullDirPath)) continue;

    const uiFiles = globSync('**/*.dart', { cwd: fullDirPath });
    for (const file of uiFiles) {
      const content = fs.readFileSync(path.join(fullDirPath, file), 'utf-8');
      if (
        content.includes('http.') ||
        content.includes('Dio(') ||
        content.includes('dio.') ||
        content.toLowerCase().includes('repository') ||
        content.includes('database.') ||
        content.includes('insert(') ||
        content.includes('update(') ||
        content.includes('delete(')
      ) {
        businessLogicInUi = true;
        break;
      }
    }
    if (businessLogicInUi) break;
  }

  return {
    setState_count: setStateCount,
    state_management: stateManagement,
    architecture_type: architectureType,
    business_logic_in_ui: businessLogicInUi,
    dependency_count: dependencyCount
  };
}
