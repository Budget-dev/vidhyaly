'use server';

import { generateFlowchartFromImageFlow } from '../flows/generate-flowchart-from-image-flow';
import type {
  GenerateFlowchartInput,
  GenerateFlowchartOutput,
} from '@/lib/types';

export async function generateFlowchartFromImage(
  input: GenerateFlowchartInput
): Promise<GenerateFlowchartOutput> {
  return generateFlowchartFromImageFlow(input);
}
