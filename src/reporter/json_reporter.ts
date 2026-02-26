import * as fs from 'fs';
import * as path from 'path';

export function generateJsonReport(reportData: any, outputPath?: string): string {
  const jsonString = JSON.stringify(reportData, null, 2);
  
  if (outputPath) {
    fs.writeFileSync(path.resolve(outputPath), jsonString, 'utf-8');
  }
  
  return jsonString;
}
