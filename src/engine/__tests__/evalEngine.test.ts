import { describe, it, expect } from 'vitest';
import { evaluateTestCase, runEvalSuite } from '../evalEngine';
import { EVAL_TEST_CASES } from '../../data/sprintTelemetry';

describe('evalEngine', () => {
  it('passes valid JSON cases with no forbidden patterns', () => {
    const res = evaluateTestCase(EVAL_TEST_CASES[0]);
    expect(res.jsonValid).toBe(true);
    expect(res.missingKeys).toEqual([]);
    expect(res.piiOrLeakFlags).toEqual([]);
    expect(res.passed).toBe(true);
    expect(res.scorePct).toBe(100);
  });

  it('flags hallucinated forbidden pattern in eval-4', () => {
    const res = evaluateTestCase(EVAL_TEST_CASES[3]);
    expect(res.passed).toBe(false);
    expect(res.piiOrLeakFlags).toContain('$1.2M ARR');
  });

  it('runs full eval suite and reports pass rate', () => {
    const suite = runEvalSuite(EVAL_TEST_CASES);
    expect(suite.totalCount).toBe(4);
    expect(suite.passedCount).toBe(3);
    expect(suite.passRatePct).toBe(75);
  });
});
