import { explainSelectedText } from "../src/modules/understand/understand.service";

const SAMPLES = [
  {
    label: "1. Short technical sentence",
    text: "The mitochondrion is a double-membrane-bound organelle that synthesizes ATP via oxidative phosphorylation.",
  },
  {
    label: "2. Longer dense academic passage",
    text: "In macroeconomics, fiscal policy refers to the use of government spending and taxation to influence aggregate demand, employment, and inflation. When an economy enters a recession, governments may adopt expansionary fiscal policy by increasing public expenditure or reducing tax rates to stimulate consumption and investment, although persistent deficits can elevate sovereign borrowing costs over time.",
  },
  {
    label: "3. Ambiguous / insufficient context",
    text: "Submit it before then using the standard format, unless exempted by Section 4.",
  },
];

async function runDemo() {
  for (const sample of SAMPLES) {
    console.log(`\n=== ${sample.label} ===`);
    console.log("INPUT:", sample.text);
    const result = await explainSelectedText(sample.text);
    console.log("OUTPUT:", JSON.stringify(result, null, 2));
  }
}

runDemo().catch((err) => {
  console.error("Demo failed:", err);
  process.exit(1);
});
