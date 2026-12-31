import type { BugBattleLevel } from '../types/multiplayer'

export const LEVEL_DURATION_SECONDS = 30

export const BUG_BATTLE_LEVELS: BugBattleLevel[] = [
  {
    levelNumber: 1,
    id: 'find-maximum-number',
    slug: 'find-the-maximum-number',
    title: 'Find the Maximum Number',
    description:
      'Fix the bug so the function returns the largest number, even when all numbers are negative.',
    difficulty: 'Easy',
    points: 100,
    functionName: 'findMax',
    bugHint: 'Initializing max to 0 breaks arrays with negative numbers.',
    examples: [
      { id: 'l1-ex1', input: '[1, 3, 7, 2, 5]', output: '7' },
      { id: 'l1-ex2', input: '[-12, -3, -45, -1]', output: '-1' },
    ],
    constraints: ['1 ≤ array.length ≤ 10⁵', '-10⁴ ≤ array[i] ≤ 10⁴'],
    starterFiles: [
      {
        id: 'main-js',
        filename: 'main.js',
        language: 'javascript',
        content: `function findMax(arr) {
  // BUG: breaks for negative numbers!
  let max = 0;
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
    testCases: [
      { id: 'tc-1', name: 'Test Case 1', args: [[1, 3, 7, 2, 5]], expected: 7 },
      { id: 'tc-2', name: 'Test Case 2', args: [[10, 20, 5]], expected: 20 },
      {
        id: 'tc-3',
        name: 'Test Case 3',
        args: [[-12, -3, -45, -1]],
        expected: -1,
      },
    ],
  },
  {
    levelNumber: 2,
    id: 'sum-positive-numbers',
    slug: 'sum-positive-numbers',
    title: 'Sum Positive Numbers',
    description:
      'Fix the loop bug so every positive number in the array is included in the sum.',
    difficulty: 'Easy',
    points: 150,
    functionName: 'sumPositives',
    bugHint: 'Check the starting index of the loop.',
    examples: [
      { id: 'l2-ex1', input: '[5, -2, 10, 0]', output: '15' },
      { id: 'l2-ex2', input: '[-4, -1, -9]', output: '0' },
    ],
    constraints: ['0 ≤ nums.length ≤ 10⁴', '-10⁴ ≤ nums[i] ≤ 10⁴'],
    starterFiles: [
      {
        id: 'main-js',
        filename: 'main.js',
        language: 'javascript',
        content: `function sumPositives(nums) {
  let sum = 0;
  // BUG: skips the first element!
  for (let i = 1; i < nums.length; i++) {
    if (nums[i] > 0) {
      sum += nums[i];
    }
  }
  return sum;
}`,
      },
    ],
    testCaseLabels: ['Test Case 1', 'Test Case 2', 'Test Case 3'],
    testCases: [
      { id: 'tc-1', name: 'Test Case 1', args: [[5, -2, 10, 0]], expected: 15 },
      { id: 'tc-2', name: 'Test Case 2', args: [[-4, -1, -9]], expected: 0 },
      { id: 'tc-3', name: 'Test Case 3', args: [[8, 3, -5, 2]], expected: 13 },
    ],
  },
  {
    levelNumber: 3,
    id: 'count-vowels',
    slug: 'count-vowels',
    title: 'Count All Vowels',
    description:
      'Fix the case-sensitivity bug so both lowercase and uppercase vowels are counted.',
    difficulty: 'Medium',
    points: 200,
    functionName: 'countVowels',
    bugHint: 'Uppercase letters like A, E, I, O, U are currently ignored.',
    examples: [
      { id: 'l3-ex1', input: '"DevChallenge"', output: '4' },
      { id: 'l3-ex2', input: '"AEIOU"', output: '5' },
    ],
    constraints: ['0 ≤ str.length ≤ 10⁴', 'ASCII letters and spaces'],
    starterFiles: [
      {
        id: 'main-js',
        filename: 'main.js',
        language: 'javascript',
        content: `function countVowels(str) {
  let count = 0;
  const vowels = 'aeiou';
  for (const ch of str) {
    // BUG: misses uppercase vowels!
    if (vowels.includes(ch)) {
      count++;
    }
  }
  return count;
}`,
      },
    ],
    testCaseLabels: ['Test Case 1', 'Test Case 2', 'Test Case 3'],
    testCases: [
      { id: 'tc-1', name: 'Test Case 1', args: ['DevChallenge'], expected: 4 },
      { id: 'tc-2', name: 'Test Case 2', args: ['AEIOU'], expected: 5 },
      { id: 'tc-3', name: 'Test Case 3', args: ['BugBattle'], expected: 3 },
    ],
  },
]
