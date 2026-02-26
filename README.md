# ArchGuard AI Reviewer

ArchGuard AI is an extensible, AI-powered architecture review tool designed as both a CLI and a GitHub Action. Currently, it features a specialized analyzer for Flutter applications that enforces clean architecture principles.

## Features
- **Language & Framework Detection**: Automatically identifies the project's primary language and framework.
- **Flutter Analyzer**:
  - Counts `setState` usage.
  - Detects the primary state management library (Provider, Riverpod, BLoC, etc.)
  - Infers folder structure and layer separation (Layered, Feature-Based, or Flat).
  - Detects business logic incorrectly placed in the UI layer.
  - Analyzes dependency hygiene and complexity.
- **Rule Engine**: Deterministic scoring mechanism that deducts points for architectural violations.
- **AI-Powered Explanations**: Uses LLMs (like OpenAI GPT-4) to generate a clear explanation of risks, refactor roadmaps, suggested folder restructuring, and migration strategies based *only* on the structured telemetry data. No source code is sent.
- **GitHub Action Ready**: Can be run automatically on pull requests to comment with a formatted Markdown report.

## Installation

```bash
# Clone the repository
npm install
npm run build
```

## CLI Usage

Run the CLI directly on your local project:

```bash
# Basic usage
node dist/cli/entrypoint.js /path/to/flutter/project

# Specify report output paths
node dist/cli/entrypoint.js /path/to/flutter/project --json my-report.json --md my-report.md
```

To enable the LLM Integration, ensure your `OPENAI_API_KEY` is set in the environment or `.env` file:

```bash
export OPENAI_API_KEY="sk-..."
node dist/cli/entrypoint.js /path/to/flutter/project
```

## Integrating with GitHub Actions

A workflow file `.github/workflows/archguard.yml` is included. It triggers on pull requests to the `main` branch, runs the ArchGuard analysis, and posts a comment on the PR using `mshick/add-pr-comment@v2`.

Ensure you configure `OPENAI_API_KEY` in your GitHub Repository Secrets.

## Project Structure

This project follows a clean, modular structure making it exceptionally easy to add analyzers for new frameworks (like React, Vue, etc.):

```
src/
 ├── core/              # Language and Framework detection
 ├── analyzers/         # Framework-specific parsing logic
 ├── rule_engine/       # Deterministic scoring rules
 ├── llm/               # LLM client and prompt templates
 ├── reporter/          # JSON and Markdown output generation
 └── cli/               # Commander CLI entrypoint
```
