import assert from "node:assert/strict";
import test from "node:test";
import { chatAboutReport } from "../agent.js";

test("chat fallback references report results when Gemini is not configured", async () => {
  const previousKey = process.env.GEMINI_API_KEY;
  process.env.GEMINI_API_KEY = "";
  try {
    const reply = await chatAboutReport({
      message: "What should I ask my doctor?",
      reportContext: {
        summary: "One result is above range.",
        biomarkers: [
          { name: "LDL Cholesterol", value: "142", unit: "mg/dL", referenceRange: "0 - 100", status: "High" },
          { name: "Hemoglobin", value: "13.8", unit: "g/dL", referenceRange: "12 - 17.5", status: "Normal" }
        ]
      },
      history: []
    });

    assert.match(reply, /LDL Cholesterol/);
    assert.match(reply, /healthcare professional/);
    assert.match(reply, /not a diagnosis/);
  } finally {
    if (previousKey === undefined) delete process.env.GEMINI_API_KEY;
    else process.env.GEMINI_API_KEY = previousKey;
  }
});
