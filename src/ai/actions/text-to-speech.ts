'use server';

import { textToSpeechFlow } from '../flows/text-to-speech-flow';

export async function textToSpeech(query: string): Promise<{ media: string }> {
  return textToSpeechFlow(query);
}
