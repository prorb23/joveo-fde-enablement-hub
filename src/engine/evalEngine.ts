import { EvalResult, EvalTestCase } from '../types/joveo';

/**
 * Evaluates a single LLM output test case for valid JSON, required schema keys,
 * and PII / hallucination / forbidden pattern leaks.
 */
export function evaluateTestCase(testCase: EvalTestCase): EvalResult {
  let parsed: Record<string, unknown> | null = null;
  let jsonValid = false;

  try {
    const obj = JSON.parse(testCase.rawOutput);
    if (obj && typeof obj === 'object' && !Array.isArray(obj)) {
      parsed = obj as Record<string, unknown>;
      jsonValid = true;
    }
  } catch {
    jsonValid = false;
  }

  const missingKeys = testCase.requiredKeys.filter(
    (k) => !parsed || !(k in parsed),
  );

  const piiOrLeakFlags = testCase.forbiddenPatterns.filter((pat) =>
    testCase.rawOutput.toLowerCase().includes(pat.toLowerCase()),
  );

  const passed =
    jsonValid && missingKeys.length === 0 && piiOrLeakFlags.length === 0;

  let scorePct = 0;
  if (jsonValid) scorePct += 40;
  if (testCase.requiredKeys.length > 0) {
    const presentRatio =
      (testCase.requiredKeys.length - missingKeys.length) /
      testCase.requiredKeys.length;
    scorePct += Math.round(presentRatio * 35);
  } else {
    scorePct += 35;
  }
  if (piiOrLeakFlags.length === 0) scorePct += 25;

  return {
    id: testCase.id,
    name: testCase.name,
    category: testCase.category,
    model: testCase.model,
    jsonValid,
    missingKeys,
    piiOrLeakFlags,
    passed,
    scorePct,
    latencyMs: testCase.latencyMs,
    tokens: testCase.tokens,
  };
}

/**
 * Runs the full eval suite and returns per-case results plus aggregate pass rate.
 */
export function runEvalSuite(cases: EvalTestCase[]) {
  const results = cases.map(evaluateTestCase);
  const passedCount = results.filter((r) => r.passed).length;
  const passRatePct =
    results.length > 0 ? Math.round((passedCount / results.length) * 100) : 0;

  return {
    results,
    passedCount,
    totalCount: results.length,
    passRatePct,
  };
}
