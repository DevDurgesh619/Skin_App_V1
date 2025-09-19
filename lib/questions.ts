import type { Question } from './types';

export const QUESTIONS: Question[] = [
  {
    id: 'Q101',
    text: 'How does your skin typically feel after washing?',
    tags: ['hydration_probe'],
    answers: [
      { id: 'Q101_A', text: 'Comfortable and soft' },
      { id: 'Q101_B', text: 'Slightly tight' },
      { id: 'Q101_C', text: 'Very tight and stretched' },
    ],
  },
    {
    id: 'Q102',
    text: "How would you describe your skin's moisture level by midday?",
    tags: ['hydration_probe'],
    answers: [
      { id: 'Q102_A', text: 'It feels balanced' },
      { id: 'Q102_B', text: 'It starts to feel dry and flaky' },
      { id: 'Q102_C', text: 'It becomes shiny and oily' },
    ],
  },
  {
    id: 'Q205',
    text: 'What type of breakouts do you typically experience?',
    tags: ['acne_probe'],
    answers: [
      { id: 'Q205_A', text: 'Mainly blackheads or small whiteheads' },
      { id: 'Q205_B', text: 'Red, inflamed pimples that can be sore' },
      { id: 'Q205_C', text: 'Deeper, painful lumps under the skin' },
    ],
  },
  {
    id: 'Q310',
    text: 'What is your daily approach to sun protection?',
    tags: ['pigmentation_probe'],
    answers: [
      { id: 'Q310_A', text: 'I apply sunscreen (SPF 30+) daily' },
      { id: 'Q310_B', text: 'I use it sometimes, mainly on sunny days' },
      { id: 'Q310_C', text: 'I rarely or never use sunscreen' },
    ],
  },
];