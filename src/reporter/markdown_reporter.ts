import * as fs from 'fs';
import * as path from 'path';
import { FlutterAnalysisResult } from '../analyzers/flutter_analyzer';
import { GenericAnalysisResult } from '../analyzers/generic_analyzer';
import { LLMReviewResult } from '../llm/llm_client';
import { ScoreResult } from '../rule_engine/scoring_rules';

export interface ReportData {
  language: string;
  framework: string | null;
  analysis: FlutterAnalysisResult | null;
  generic_analysis?: GenericAnalysisResult | null;
  score: ScoreResult | null;
  llm_review: LLMReviewResult | null;
}

export function generateMarkdownReport(data: ReportData, outputPath?: string): string {
  let md = `## 🤖 ArchGuard AI Review\n\n`;

  if (data.score) {
    md += `**Architecture Score:** ${data.score.architecture_score}/100\n`;
  }
  
  md += `**Framework:** ${data.framework || data.language}\n`;

  if (data.analysis) {
    md += `**State Management:** ${data.analysis.state_management}\n`;
    md += `**setState Usage:** ${data.analysis.setState_count}\n`;
    md += `**Architecture Type:** ${data.analysis.architecture_type}\n`;
    md += `**Dependencies:** ${data.analysis.dependency_count}\n`;
    md += `\n`;
  }

  if (data.generic_analysis) {
    md += `**Total Source Files:** ${data.generic_analysis.total_files_in_src}\n`;
    md += `**Root Folders Detected:** ${data.generic_analysis.root_folders.join(', ')}\n`;
    md += `\n`;
  }

  if (data.score && data.score.violations.length > 0) {
    md += `### 🚨 Issues\n`;
    for (const v of data.score.violations) {
      md += `- ${v.issue} (Penalty: -${v.penalty})\n`;
    }
    md += `\n`;
  }

  if (data.llm_review) {
    md += `### 🧠 AI Analysis & Explanation\n`;
    md += `${data.llm_review.risks_explanation}\n\n`;

    if (data.llm_review.refactor_roadmap && data.llm_review.refactor_roadmap.length > 0) {
      md += `### 🔧 Refactor Roadmap\n`;
      for (const step of data.llm_review.refactor_roadmap) {
        md += `- ${step}\n`;
      }
      md += `\n`;
    }

    if (data.llm_review.suggested_folder_restructuring) {
      md += `### 📁 Suggested Folder Restructuring\n`;
      md += `${data.llm_review.suggested_folder_restructuring}\n\n`;
    }

    if (data.llm_review.migration_strategy) {
      md += `### 🚀 Migration Strategy\n`;
      md += `${data.llm_review.migration_strategy}\n\n`;
    }
  }

  if (outputPath) {
    fs.writeFileSync(path.resolve(outputPath), md, 'utf-8');
  }

  return md;
}
