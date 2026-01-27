'use server';

import { generatePersonalizedStudyPlanFlow } from '../flows/generate-personalized-study-plan';
import type {
  GeneratePersonalizedStudyPlanInput,
  GeneratePersonalizedStudyPlanOutput,
} from '@/lib/types';

export async function generatePersonalizedStudyPlan(
  input: GeneratePersonalizedStudyPlanInput
): Promise<GeneratePersonalizedStudyPlanOutput> {
  return generatePersonalizedStudyPlanFlow(input);
}
