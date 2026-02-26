import { FlutterAnalysisResult } from '../analyzers/flutter_analyzer';
import { calculateFlutterScore } from './scoring_rules';

describe('Rule Engine - Scoring Rules', () => {
  it('should return a perfect score of 100 for an optimal architecture', () => {
    const analysis: FlutterAnalysisResult = {
      setState_count: 5,
      business_logic_in_ui: false,
      architecture_type: 'feature-based',
      dependency_count: 20,
      state_management: 'flutter_bloc'
    };

    const result = calculateFlutterScore(analysis);
    expect(result.architecture_score).toBe(100);
    expect(result.violations.length).toBe(0);
  });

  it('should deduct points for excessive setState', () => {
    const analysis: FlutterAnalysisResult = {
      setState_count: 25, // > 20
      business_logic_in_ui: false,
      architecture_type: 'layered',
      dependency_count: 10,
      state_management: 'riverpod'
    };

    const result = calculateFlutterScore(analysis);
    expect(result.architecture_score).toBe(85); // 100 - 15
    expect(result.violations[0].issue).toContain('Excessive setState');
  });

  it('should deduct points for business logic in UI', () => {
    const analysis: FlutterAnalysisResult = {
      setState_count: 0,
      business_logic_in_ui: true,
      architecture_type: 'layered',
      dependency_count: 10,
      state_management: 'provider'
    };

    const result = calculateFlutterScore(analysis);
    expect(result.architecture_score).toBe(80); // 100 - 20
  });

  it('should deduct points for flat architecture', () => {
    const analysis: FlutterAnalysisResult = {
      setState_count: 0,
      business_logic_in_ui: false,
      architecture_type: 'flat',
      dependency_count: 10,
      state_management: 'provider'
    };

    const result = calculateFlutterScore(analysis);
    expect(result.architecture_score).toBe(75); // 100 - 25
  });

  it('should deduct points for > 40 dependencies', () => {
    const analysis: FlutterAnalysisResult = {
      setState_count: 0,
      business_logic_in_ui: false,
      architecture_type: 'feature-based',
      dependency_count: 45, // > 40
      state_management: 'provider'
    };

    const result = calculateFlutterScore(analysis);
    expect(result.architecture_score).toBe(90); // 100 - 10
  });

  it('should deduct points for missing state management', () => {
    const analysis: FlutterAnalysisResult = {
      setState_count: 0,
      business_logic_in_ui: false,
      architecture_type: 'feature-based',
      dependency_count: 5,
      state_management: 'None (Local State Only)'
    };

    const result = calculateFlutterScore(analysis);
    expect(result.architecture_score).toBe(90); // 100 - 10
  });

  it('should accumulate all penalties', () => {
    const analysis: FlutterAnalysisResult = {
      setState_count: 30, // -15
      business_logic_in_ui: true, // -20
      architecture_type: 'flat', // -25
      dependency_count: 42, // -10
      state_management: 'None (Local State Only)' // -10
    };

    const result = calculateFlutterScore(analysis);
    expect(result.architecture_score).toBe(20); // 100 - 80
    expect(result.violations.length).toBe(5);
  });
});
