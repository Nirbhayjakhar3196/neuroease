import {
  ActionMapExtractionResultSchema,
  type ActionMapExtractionResult,
} from "@neuroease/contracts";
import { generateStructuredJson } from "../../services/ai/gemini.service";

const ACTIONMAP_SYSTEM_PROMPT = `You are NeuroEase ActionMap, an academic requirement extraction engine.
Your job is to turn complex assignment instructions into clear, verifiable, source-linked requirements.

Strict Rules (NEVER violate):
1. Extract EVERY distinct requirement, including:
   - Deliverables (report, presentation, code, conclusion, etc.)
   - Deadlines (store raw text in deadline.raw; ONLY set deadline.normalized if an explicit full year+month+day is stated, otherwise null! NEVER invent a year!)
   - Quantities and minimum/maximum limits (e.g. 1500 words, at least 5 references)
   - Mandatory vs optional instructions ("mandatory": true or false)
   - Conditions, restrictions, and NEGATIVE instructions (e.g. "do not include references" -> type: "restriction")
   - Dependencies between requirements (list related req descriptions or IDs in "dependencies")
2. EXACT SOURCE QUOTATION: Every requirement MUST include "sourceQuote" copied verbatim from the supplied text.
3. NEVER INVENT missing deadlines, quantities, years, dependencies, or requirements.
4. AMBIGUITY & CONTRADICTIONS:
   - If any instruction is vague, missing critical info (e.g. "submit soon", "around 10 pages", date without year), or contradicts another instruction, set "ambiguity": { "isAmbiguous": true, "reason": "...", "clarificationQuestion": "..." } AND add a summary string to top-level "ambiguities".
   - If clear, set "ambiguity": null.
5. Assign sequential IDs: "req_001", "req_002", etc.
6. Return ONLY valid JSON matching:
{
  "suggestedTitle": string,
  "summary": string,
  "requirements": [
    {
      "id": "req_001",
      "description": string,
      "sourceQuote": string,
      "type": "deliverable" | "deadline" | "quantity" | "condition" | "restriction" | "dependency" | "other",
      "mandatory": boolean,
      "quantity": number | null,
      "unit": string | null,
      "deadline": { "raw": string, "normalized": string | null } | null,
      "condition": string | null,
      "dependencies": string[],
      "ambiguity": { "isAmbiguous": boolean, "reason": string, "clarificationQuestion"?: string } | null,
      "confidence": number
    }
  ],
  "ambiguities": string[]
}`;

function normalizeWhitespace(value: string): string {
  return value.replace(/\s+/g, " ").trim().toLowerCase();
}

/**
 * Deterministic post-processing guard: verifies each sourceQuote actually exists in originalText.
 * If Gemini slightly paraphrased a quote, flags it for student verification instead of pretending 100% confidence.
 */
export function verifyExtractionTraceability(
  originalText: string,
  extraction: ActionMapExtractionResult,
): ActionMapExtractionResult {
  const normalizedSource = normalizeWhitespace(originalText);

  const verifiedRequirements = extraction.requirements.map((req, index) => {
    const id = req.id || `req_${String(index + 1).padStart(3, "0")}`;
    const quoteExists = normalizedSource.includes(normalizeWhitespace(req.sourceQuote));

    if (quoteExists) {
      return { ...req, id };
    }

    return {
      ...req,
      id,
      confidence: Math.min(req.confidence, 0.6),
      ambiguity: req.ambiguity ?? {
        isAmbiguous: true,
        reason: "Source quote could not be matched verbatim in the original instructions; please verify.",
      },
    };
  });

  return {
    ...extraction,
    requirements: verifiedRequirements,
  };
}

export async function extractActionMapFromText(
  instructionsText: string,
): Promise<ActionMapExtractionResult> {
  const rawResult = await generateStructuredJson({
    systemInstruction: ACTIONMAP_SYSTEM_PROMPT,
    userPrompt: `Extract structured requirements from these assignment instructions:\n"""\n${instructionsText}\n"""`,
    schema: ActionMapExtractionResultSchema,
    timeoutMs: 20_000,
    temperature: 0.1,
  });

  return verifyExtractionTraceability(instructionsText, rawResult);
}
