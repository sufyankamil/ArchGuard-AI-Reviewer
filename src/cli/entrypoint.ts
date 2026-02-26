#!/usr/bin/env node

import { Command } from 'commander';
import 'dotenv/config';
import * as path from 'path';
import { analyzeFlutterProject } from '../analyzers/flutter_analyzer';
import { analyzeGenericProject } from '../analyzers/generic_analyzer';
import { detectFramework } from '../core/framework_detector';
import { detectLanguage } from '../core/language_detector';
import { generateArchitectureReview } from '../llm/llm_client';
import { buildFlutterArchitecturePrompt, buildGenericArchitecturePrompt } from '../llm/prompt_templates';
import { generateJsonReport } from '../reporter/json_reporter';
import { generateMarkdownReport, ReportData } from '../reporter/markdown_reporter';
import { calculateFlutterScore } from '../rule_engine/scoring_rules';

const program = new Command();

program
  .name('archguard')
  .description('AI-Powered Architecture Reviewer CLI')
  .version('1.0.0')
  .argument('<project-path>', 'Path to the project repository to analyze')
  .option('--json <path>', 'Output path for the JSON report', 'archguard-report.json')
  .option('--md <path>', 'Output path for the Markdown report', 'archguard-report.md')
  .action(async (projectPathStr, options) => {
    const projectPath = path.resolve(projectPathStr);
    console.log(`🔍 Analyzing project at: ${projectPath}`);

    // 1. Language Detection
    const langResult = detectLanguage(projectPath);
    console.log(`📚 Detected Language: ${langResult.language} (Confidence: ${langResult.confidence.toFixed(2)})`);

    if (langResult.language === 'Unknown') {
      console.error('❌ Could not detect a supported language. Exiting.');
      process.exit(1);
    }

    // 2. Framework Detection
    const fwResult = detectFramework(projectPath, langResult.language);
    console.log(`🛠️  Detected Framework: ${fwResult.framework || 'None'}`);

    const reportData: ReportData = {
      language: langResult.language,
      framework: fwResult.framework,
      analysis: null,
      score: null,
      llm_review: null,
    };

    // 3. Flutter Specific Analysis
    if (fwResult.framework === 'Flutter') {
      console.log('🚀 Running Flutter Architecture Analyzer...');
      const analysis = analyzeFlutterProject(projectPath);
      reportData.analysis = analysis;

      // 4. Rule Engine
      console.log('⚖️  Calculating Architecture Score...');
      const score = calculateFlutterScore(analysis);
      reportData.score = score;
      console.log(`   Score: ${score.architecture_score}/100`);

      // 5. LLM Integration
      if (process.env.OPENAI_API_KEY) {
        console.log('🧠 Sending telemetry to LLM for enhanced review...');
        const prompt = buildFlutterArchitecturePrompt(JSON.stringify({ analysis, score }, null, 2));
        const llmResult = await generateArchitectureReview(prompt);
        if (llmResult) {
          reportData.llm_review = llmResult;
          console.log('✅ LLM Review generated');
        }
      } else {
        console.log('⏭️  Skipping LLM analysis (OPENAI_API_KEY not found)');
      }
    } else {
      console.log(`⚠️  Currently no advanced deterministic analyzer implemented for ${fwResult.framework || langResult.language}. Defaulting to Generic Architecture Review.`);
      
      const genericAnalysis = analyzeGenericProject(projectPath);
      reportData.generic_analysis = genericAnalysis;

      if (process.env.OPENAI_API_KEY) {
        console.log('🧠 Sending generic telemetry to LLM for enhanced review...');
        const prompt = buildGenericArchitecturePrompt(JSON.stringify(genericAnalysis, null, 2));
        const llmResult = await generateArchitectureReview(prompt);
        if (llmResult) {
          reportData.llm_review = llmResult;
          console.log('✅ Generic LLM Review generated');
        }
      } else {
        console.log('⏭️  Skipping LLM analysis (OPENAI_API_KEY not found)');
      }
    }

    // 6. Output Reports
    generateJsonReport(reportData, options.json);
    generateMarkdownReport(reportData, options.md);

    console.log(`\n🎉 Analysis Complete!`);
    console.log(`📄 JSON Report saved to: ${options.json}`);
    console.log(`📝 Markdown Report saved to: ${options.md}`);
  });

program.parse();
