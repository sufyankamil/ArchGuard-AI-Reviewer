import { FlutterAnalysisResult } from '../analyzers/flutter_analyzer';

export interface RuleViolation {
  issue: string;
  penalty: number;
}

export interface ScoreResult {
  architecture_score: number;
  violations: RuleViolation[];
}

export function calculateFlutterScore(analysis: FlutterAnalysisResult): ScoreResult {
  let score = 100;
  const violations: RuleViolation[] = [];

  if (analysis.setState_count > 20) {
    score -= 15;
    violations.push({
      issue: 'Excessive setState usage (> 20)',
      penalty: 15
    });
  }

  if (analysis.business_logic_in_ui === true) {
    score -= 20;
    violations.push({
      issue: 'Business logic detected inside UI layer (presentation/screens)',
      penalty: 20
    });
  }

  if (analysis.architecture_type === 'flat') {
    score -= 25;
    violations.push({
      issue: 'Flat architecture detected. Consider moving to a layered or feature-based structure for scalability.',
      penalty: 25
    });
  }

  if (analysis.dependency_count > 40) {
    score -= 10;
    violations.push({
      issue: `High dependency count (${analysis.dependency_count} > 40). Flagged as high complexity.`,
      penalty: 10
    });
  }

  if (analysis.state_management === 'None (Local State Only)') {
    score -= 10;
    violations.push({
      issue: 'No robust state management library detected. Only using local state.',
      penalty: 10
    });
  }

  return {
    architecture_score: score,
    violations
  };
}
