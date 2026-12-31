import type {
  RunCodeResponse,
  SubmitSolutionResponse,
  TestCaseResult,
} from '../types/challenge'
import type { ChallengeTestCaseSpec } from '../types/multiplayer'

const DEFAULT_FIND_MAX_CASES: ChallengeTestCaseSpec[] = [
  { id: 'tc-1', name: 'Test Case 1', args: [[1, 3, 7, 2, 5]], expected: 7 },
  { id: 'tc-2', name: 'Test Case 2', args: [[10, 20, 5]], expected: 20 },
  {
    id: 'tc-3',
    name: 'Test Case 3',
    args: [[-12, -3, -45, -1]],
    expected: -1,
  },
]

const WORKER_SCRIPT = `
self.onmessage = function(e) {
  const { code, functionName, testCases } = e.data;
  try {
    const factory = new Function(
      'fetch',
      'XMLHttpRequest',
      'WebSocket',
      'importScripts',
      code + '\\nreturn typeof ' + functionName + ' === "function" ? ' + functionName + ' : null;'
    );
    const targetFn = factory(undefined, undefined, undefined, undefined);

    if (typeof targetFn !== 'function') {
      self.postMessage({
        compiled: false,
        compileError: 'Function "' + functionName + '" was not found. Make sure it is defined.'
      });
      return;
    }

    const results = testCases.map(function(tc) {
      const start = performance.now();
      try {
        const clonedArgs = JSON.parse(JSON.stringify(tc.args));
        const actual = targetFn.apply(null, clonedArgs);
        const runtimeMs = Math.max(1, Math.round(performance.now() - start));
        const passed = JSON.stringify(actual) === JSON.stringify(tc.expected);

        return {
          id: tc.id,
          name: tc.name,
          status: passed ? 'passed' : 'failed',
          runtimeMs: runtimeMs,
          input: JSON.stringify(tc.args.length === 1 ? tc.args[0] : tc.args),
          expectedOutput: JSON.stringify(tc.expected),
          actualOutput: actual === undefined ? 'undefined' : JSON.stringify(actual)
        };
      } catch (runtimeErr) {
        const runtimeMs = Math.max(1, Math.round(performance.now() - start));
        return {
          id: tc.id,
          name: tc.name,
          status: 'failed',
          runtimeMs: runtimeMs,
          input: JSON.stringify(tc.args.length === 1 ? tc.args[0] : tc.args),
          expectedOutput: JSON.stringify(tc.expected),
          errorMessage: runtimeErr && runtimeErr.message ? runtimeErr.message : String(runtimeErr)
        };
      }
    });

    self.postMessage({ compiled: true, results: results });
  } catch (syntaxErr) {
    self.postMessage({
      compiled: false,
      compileError: syntaxErr && syntaxErr.message ? syntaxErr.message : String(syntaxErr)
    });
  }
};
`

const EXECUTION_TIMEOUT_MS = 1500

function formatInput(args: unknown[]): string {
  return JSON.stringify(args.length === 1 ? args[0] : args)
}

function executeInWorker(
  code: string,
  functionName: string,
  testCases: ChallengeTestCaseSpec[],
): Promise<{
  compiled: boolean
  compileError?: string
  testResults: TestCaseResult[]
}> {
  return new Promise((resolve) => {
    if (typeof Worker === 'undefined') {
      resolve({
        compiled: false,
        compileError: 'Web Workers are not supported in this browser.',
        testResults: testCases.map((tc) => ({
          id: tc.id,
          name: tc.name,
          status: 'failed',
        })),
      })
      return
    }

    const blob = new Blob([WORKER_SCRIPT], { type: 'application/javascript' })
    const workerUrl = URL.createObjectURL(blob)
    const worker = new Worker(workerUrl)

    let settled = false
    const cleanup = () => {
      window.clearTimeout(timer)
      worker.terminate()
      URL.revokeObjectURL(workerUrl)
    }

    const timer = window.setTimeout(() => {
      if (settled) return
      settled = true
      cleanup()
      resolve({
        compiled: true,
        testResults: testCases.map((tc) => ({
          id: tc.id,
          name: tc.name,
          status: 'failed',
          input: formatInput(tc.args),
          expectedOutput: JSON.stringify(tc.expected),
          errorMessage: 'Time Limit Exceeded (possible infinite loop).',
        })),
      })
    }, EXECUTION_TIMEOUT_MS)

    worker.onmessage = (event: MessageEvent) => {
      if (settled) return
      settled = true
      cleanup()

      const data = event.data as {
        compiled: boolean
        compileError?: string
        results?: TestCaseResult[]
      }

      if (!data.compiled) {
        resolve({
          compiled: false,
          compileError: data.compileError ?? 'Syntax error in code.',
          testResults: testCases.map((tc) => ({
            id: tc.id,
            name: tc.name,
            status: 'failed',
            input: formatInput(tc.args),
            expectedOutput: JSON.stringify(tc.expected),
            errorMessage: data.compileError ?? 'Compilation failed.',
          })),
        })
        return
      }

      resolve({
        compiled: true,
        testResults: data.results ?? [],
      })
    }

    worker.onerror = (err) => {
      if (settled) return
      settled = true
      cleanup()
      resolve({
        compiled: false,
        compileError: err.message || 'Execution error in sandbox worker.',
        testResults: testCases.map((tc) => ({
          id: tc.id,
          name: tc.name,
          status: 'failed',
        })),
      })
    }

    worker.postMessage({ code, functionName, testCases })
  })
}

export interface LocalExecutionTarget {
  functionName?: string
  testCases?: ChallengeTestCaseSpec[]
}

export async function runLocalSandboxCode(
  code: string,
  target?: LocalExecutionTarget,
): Promise<RunCodeResponse> {
  const fnName = target?.functionName ?? 'findMax'
  const cases = target?.testCases ?? DEFAULT_FIND_MAX_CASES
  const result = await executeInWorker(code, fnName, cases)

  return {
    executionId: `local-${Date.now()}`,
    compiled: result.compiled,
    compileError: result.compileError,
    testResults: result.testResults,
    source: 'local-sandbox',
  }
}

export async function submitLocalSandboxSolution(
  code: string,
  points: number,
  target?: LocalExecutionTarget,
): Promise<SubmitSolutionResponse> {
  const fnName = target?.functionName ?? 'findMax'
  const cases = target?.testCases ?? DEFAULT_FIND_MAX_CASES
  const result = await executeInWorker(code, fnName, cases)

  const passedCount = result.testResults.filter(
    (tc) => tc.status === 'passed',
  ).length
  const totalCount = result.testResults.length
  const allPassed = result.compiled && totalCount > 0 && passedCount === totalCount

  return {
    submissionId: `local-sub-${Date.now()}`,
    verdict: allPassed ? 'accepted' : 'wrong_answer',
    passedCount,
    totalCount,
    pointsEarned: allPassed ? points : 0,
    testResults: result.testResults,
    feedbackMessage: result.compiled
      ? allPassed
        ? 'All test cases passed!'
        : `${passedCount} of ${totalCount} test cases passed. Check your logic and try again.`
      : result.compileError ?? 'Syntax error in your solution.',
    source: 'local-sandbox',
  }
}
