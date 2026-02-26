import * as fs from 'fs';
import * as path from 'path';

export interface GenericAnalysisResult {
  root_folders: string[];
  total_files_in_src: number;
}

export function analyzeGenericProject(projectPath: string, srcFolders: string[] = ['src', 'lib', 'app']): GenericAnalysisResult {
  let totalFiles = 0;
  
  // Get root top-level folders
  const rootItems = fs.readdirSync(projectPath, { withFileTypes: true });
  const rootFolders = rootItems
    .filter(item => item.isDirectory() && !item.name.startsWith('.') && item.name !== 'node_modules')
    .map(item => item.name);

  // Count files in common source directories
  for (const srcFolder of srcFolders) {
    const srcPath = path.join(projectPath, srcFolder);
    if (fs.existsSync(srcPath)) {
       totalFiles += countFilesRecursive(srcPath);
    }
  }

  return {
    root_folders: rootFolders,
    total_files_in_src: totalFiles,
  };
}

function countFilesRecursive(dir: string): number {
  let count = 0;
  const items = fs.readdirSync(dir, { withFileTypes: true });
  for (const item of items) {
    if (item.isDirectory() && !item.name.startsWith('.')) {
      count += countFilesRecursive(path.join(dir, item.name));
    } else {
      count++;
    }
  }
  return count;
}
