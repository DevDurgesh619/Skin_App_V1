import { QUESTIONS } from './questions';
import { PRODUCTS } from './products';
import type { ProcessedAiScores, Question, Product } from './types';

// --- Part 1: AI Response Processing ---
export function processApiResponse(apiResponse: any): ProcessedAiScores {
  const acneData = apiResponse.acne.area_results.find((a: any) => a.area_name === 'face');
  const hydrationData = apiResponse.hydration.area_results.find((a: any) => a.area_name === 'face');
  const pigmentationData = apiResponse.pigmentation.area_results.find((a: any) => a.area_name === 'face');

  return {
    acne_score: acneData?.main_metric.value || 100,
    hydration_score: hydrationData?.main_metric.value || 100,
    pigmentation_score: pigmentationData?.main_metric.value || 100,
  };
}

// --- Part 2: Dynamic Question Selection ---
export function selectDynamicQuestions(scores: ProcessedAiScores): Question[] {
  const selectedQuestions: Question[] = [];
  const addedTags = new Set<string>();

  const addQuestionsByTag = (tag: string, count: number) => {
    if (addedTags.has(tag)) return;
    const matchingQuestions = QUESTIONS.filter(q => q.tags.includes(tag));
    selectedQuestions.push(...matchingQuestions.slice(0, count));
    addedTags.add(tag);
  };

  if (scores.acne_score < 90) {
    addQuestionsByTag('acne_probe', 1);
  }
  if (scores.hydration_score < 70) {
    addQuestionsByTag('hydration_probe', 1);
  }
  if (scores.pigmentation_score < 90) {
    addQuestionsByTag('pigmentation_probe', 1);
  }
  
  return selectedQuestions;
}

// --- Part 3: Rule-Based Recommendation Engine ---
export function getRecommendations(submissionData: any): Product[] {
  const { checklistAnswers, userPriorities } = submissionData;
  let candidateProducts: Product[] = [...PRODUCTS];

  if (checklistAnswers.sensitive) {
    candidateProducts = candidateProducts.filter(p => p.tags.includes('sensitive'));
  }
  if (checklistAnswers.dry) {
     candidateProducts = candidateProducts.filter(p => !p.tags.includes('oily'));
  }
  if (checklistAnswers.oily) {
     candidateProducts = candidateProducts.filter(p => !p.tags.includes('dry'));
  }

  const scoredProducts = candidateProducts.map(product => {
    let score = 0;
    (userPriorities || []).forEach((priority: string) => {
      if (product.tags.includes(priority)) {
        score += 50;
      }
    });

    Object.keys(checklistAnswers).forEach(concern => {
      if (checklistAnswers[concern] === 1 && product.tags.includes(concern)) {
        score += 20;
      }
    });
    return { ...product, score };
  });

  return scoredProducts.sort((a, b) => b.score - a.score).slice(0, 5);
  
}