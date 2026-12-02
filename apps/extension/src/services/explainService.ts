
export type ExplainResponse = {
  explanation: string;
};

export async function explainText(
  text: string,
): Promise<ExplainResponse> {
  if (!text.trim()) {
    throw new Error('Please select some text to explain.');
  }

  // Simulate network latency while the backend is being developed.
  await new Promise((resolve) => setTimeout(resolve, 1200));

  return {
    explanation:
      'This passage describes how plants use energy from sunlight to produce the food they need to grow. During this process, they also release oxygen.',
  };
}

export type SimplifyResponse = {
  simplifiedText: string;
};

export async function simplifyText(
  text: string,
): Promise<SimplifyResponse> {
  if (!text.trim()) {
    throw new Error('Please select some text to simplify.');
  }

  // Temporary mock response until the AI endpoint is ready.
  await new Promise((resolve) => setTimeout(resolve, 1200));

  return {
    simplifiedText:
      'This is a simplified placeholder response. The actual AI implementation will rewrite the selected text while preserving its original meaning.',
  };
}
