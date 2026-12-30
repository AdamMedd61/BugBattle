import type { ChallengeDetail, TestCaseResult } from '../types/challenge'

/**
 * Initial frontend problem definition used to populate the UI shell before
 * the backend challenge endpoint is connected.
 */
export const INITIAL_CHALLENGE: ChallengeDetail = {
  id: 'find-maximum-number',
  slug: 'find-the-maximum-number',
  title: 'Find the Maximum Number',
  description: 'Given an array of numbers, return the largest number.',
  difficulty: 'Easy',
  points: 100,
  examples: [
    {
      id: 'ex-1',
      input: '[1, 3, 7, 2, 5]',
      output: '7',
    },
    {
      id: 'ex-2',
      input: '[10, 20, 5]',
      output: '20',
    },
  ],
  constraints: ['1 ≤ array.length ≤ 10⁵', '-10⁴ ≤ array[i] ≤ 10⁴'],
  starterFiles: [
    {
      id: 'main-js',
      filename: 'main.js',
      language: 'javascript',
      content: `function findMax(arr) {
  let max = arr[0];
  for (let i = 1; i < arr.length; i++) {
    if (arr[i] > max) {
      max = arr[i];
    }
  }
  return max;
}`,
    },
  ],
  testCaseLabels: ['Test Case 1', 'Test Case 2', 'Test Case 3'],
}

/**
 * Frontend-only development preview presets.
 * Strictly separated from real backend execution/submission responses.
 */
export const DEV_PREVIEW_TEST_RESULTS: Record<
  'idle' | 'running' | 'passed' | 'failed',
  TestCaseResult[]
> = {
  idle: [
    { id: 'tc-1', name: 'Test Case 1', status: 'idle' },
    { id: 'tc-2', name: 'Test Case 2', status: 'idle' },
    { id: 'tc-3', name: 'Test Case 3', status: 'idle' },
  ],
  running: [
    { id: 'tc-1', name: 'Test Case 1', status: 'running' },
    { id: 'tc-2', name: 'Test Case 2', status: 'running' },
    { id: 'tc-3', name: 'Test Case 3', status: 'running' },
  ],
  passed: [
    {
      id: 'tc-1',
      name: 'Test Case 1',
      status: 'passed',
      runtimeMs: 4,
      input: '[1, 3, 7, 2, 5]',
      expectedOutput: '7',
      actualOutput: '7',
    },
    {
      id: 'tc-2',
      name: 'Test Case 2',
      status: 'passed',
      runtimeMs: 3,
      input: '[10, 20, 5]',
      expectedOutput: '20',
      actualOutput: '20',
    },
    {
      id: 'tc-3',
      name: 'Test Case 3',
      status: 'passed',
      runtimeMs: 5,
      input: '[-12, -3, -45, -1]',
      expectedOutput: '-1',
      actualOutput: '-1',
    },
  ],
  failed: [
    {
      id: 'tc-1',
      name: 'Test Case 1',
      status: 'passed',
      runtimeMs: 4,
      input: '[1, 3, 7, 2, 5]',
      expectedOutput: '7',
      actualOutput: '7',
    },
    {
      id: 'tc-2',
      name: 'Test Case 2',
      status: 'failed',
      runtimeMs: 4,
      input: '[10, 20, 5]',
      expectedOutput: '20',
      actualOutput: '10',
    },
    {
      id: 'tc-3',
      name: 'Test Case 3',
      status: 'failed',
      runtimeMs: 5,
      input: '[-12, -3, -45, -1]',
      expectedOutput: '-1',
      actualOutput: '0',
    },
  ],
}
