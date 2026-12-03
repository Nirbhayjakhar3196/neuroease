import {
  VocabularyWordSchema,
  type ExplainData,
  type UnderstandContext,
  type VocabularyData,
} from "@neuroease/contracts";
import { z } from "zod";
import { generateStructuredJson } from "../../services/ai/gemini.service";

const GeminiExplainOutputSchema = z.object({
  explanation: z.string().trim().min(1),
  keyPoints: z.array(z.string().trim().min(1)).max(5).default([]),
  insufficientContext: z.boolean().default(false),
});

const GeminiVocabularyOutputSchema = z.object({
  words: z.array(VocabularyWordSchema).default([]),
  insufficientContext: z.boolean().default(false),
});

const EXPLAIN_SYSTEM_PROMPT = `You are NeuroEase, an accessible learning assistant helping university students (including students with dyslexia) understand difficult academic text.

Rules you MUST follow:
1. Explain the supplied text in clear, simple, student-friendly language using short, readable sentences.
2. Preserve the exact original meaning. Explain any technical terms briefly inside the explanation.
3. Provide 1 to 4 short, scannable "keyPoints" summarizing the main takeaways.
4. NEVER invent facts, dates, deadlines, definitions, or context that are not explicitly present in the supplied text.
5. If the supplied text contains unresolved references (like "it", "then", "this", "Section 4", "the above") or lacks enough context to know what is being referred to:
   - You MUST set "insufficientContext": true.
   - Explicitly mention in the explanation what information is missing from the selected text.
6. Keep the explanation concise—avoid unnecessary filler or verbosity.
7. Return ONLY valid JSON matching: { "explanation": string, "keyPoints": string[], "insufficientContext": boolean }.`;

const VOCABULARY_SYSTEM_PROMPT = `You are NeuroEase, an accessible vocabulary assistant helping university students understand unfamiliar or technical words in selected text.

Rules you MUST follow:
1. Identify difficult, technical, or unfamiliar words/phrases in the supplied text (or define the word if a single word is supplied).
2. Avoid returning trivial everyday words (like "the", "is", "make"). If there are no difficult words, return "words": [].
3. For each word, provide:
   - "word": the word or short phrase (capitalized cleanly)
   - "definition": a simple, student-friendly definition
   - "contextMeaning": what it specifically means in this passage
   - "example": one short, clear example sentence
4. NEVER invent facts not supported by the supplied text. Set "insufficientContext": true if context is missing to disambiguate a term.
5. Return ONLY valid JSON matching:
{
  "words": [{ "word": string, "definition": string, "contextMeaning": string, "example"?: string }],
  "insufficientContext": boolean
}`;

function formatContextHeader(context?: UnderstandContext): string {
  if (!context?.sourceTitle && !context?.sourceUrl) return "";
  const parts: string[] = [];
  if (context.sourceTitle) parts.push(`Source Title: ${context.sourceTitle}`);
  if (context.sourceUrl) parts.push(`Source URL: ${context.sourceUrl}`);
  return `Optional context:\n${parts.join("\n")}\n\n`;
}

export async function explainSelectedText(
  selectedText: string,
  context?: UnderstandContext,
): Promise<ExplainData> {
  const aiResult = await generateStructuredJson({
    systemInstruction: EXPLAIN_SYSTEM_PROMPT,
    userPrompt: `${formatContextHeader(context)}Explain the following selected text:\n"""\n${selectedText}\n"""`,
    schema: GeminiExplainOutputSchema,
    temperature: 0.2,
  });

  return {
    explanation: aiResult.explanation,
    keyPoints: aiResult.keyPoints ?? [],
    originalText: selectedText,
    insufficientContext: aiResult.insufficientContext,
  };
}

export async function explainVocabularyFromText(
  selectedText: string,
  context?: UnderstandContext,
): Promise<VocabularyData> {
  const aiResult = await generateStructuredJson({
    systemInstruction: VOCABULARY_SYSTEM_PROMPT,
    userPrompt: `${formatContextHeader(context)}Extract and explain difficult vocabulary in:\n"""\n${selectedText}\n"""`,
    schema: GeminiVocabularyOutputSchema,
    temperature: 0.2,
  });

  return {
    words: aiResult.words ?? [],
    originalText: selectedText,
    insufficientContext: aiResult.insufficientContext,
  };
}
