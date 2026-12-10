import test from "node:test";
import assert from "node:assert/strict";
import { analyzeLocally, validateAnalysis } from "../biomarkers.js";

test("parses common panels, provided ranges, and actionable abnormal-result questions", () => {
  const analysis = analyzeLocally([
    "Hemoglobin 13.8 g/dL 12.0 - 17.5",
    "LDL Cholesterol 142 mg/dL (0 - 100)",
    "HbA1c 5.3 % (4.0 - 5.6)",
    "Vitamin D 24 ng/mL (30 - 100)"
  ].join("\n"));

  assert.equal(analysis.biomarkers.length, 4);
  assert.deepEqual(
    analysis.biomarkers.map(({ name, status }) => [name, status]),
    [["Hemoglobin", "Normal"], ["LDL Cholesterol", "High"], ["HbA1c", "Normal"], ["Vitamin D", "Low"]]
  );
  assert.match(analysis.biomarkers[1].referenceRange, /0 - 100/);
  assert.equal(analysis.doctorQuestions.length, 4);
  assert.match(analysis.doctorQuestions[0], /LDL Cholesterol/);
});

test("keeps a two-sentence overview and only accepts the required analysis shape", () => {
  const analysis = analyzeLocally("TSH 2.1 mIU/L 0.4 - 4.0");
  assert.equal((analysis.summary.match(/[.!?](?=\s|$)/g) || []).length, 2);
  assert.equal(validateAnalysis(analysis), true);
  assert.equal(validateAnalysis({ ...analysis, summary: "Only one sentence." }), false);
});

test("parses combined table rows, alternate units, and unrecognized numeric tests", () => {
  const analysis = analyzeLocally([
    "LDL Cholesterol: 4.2 mmol/L (0 - 3.0) HDL Cholesterol 1.4 mmol/L (1.0 - 2.0)",
    "Serum Amylase : 120 IU/L (30 - 110)",
    "Serum Osmolality 285 mOsm/kg"
  ].join("\n"));

  assert.deepEqual(
    analysis.biomarkers.map(({ name, value, unit, status, referenceRange }) => ({ name, value, unit, status, referenceRange })),
    [
      { name: "LDL Cholesterol", value: 4.2, unit: "mmol/L", status: "High", referenceRange: "0 - 3.0" },
      { name: "HDL Cholesterol", value: 1.4, unit: "mmol/L", status: "Normal", referenceRange: "1.0 - 2.0" },
      { name: "Serum Amylase", value: 120, unit: "IU/L", status: "High", referenceRange: "30 - 110" },
      { name: "Serum Osmolality", value: 285, unit: "mOsm/kg", status: "Normal", referenceRange: "Not stated in report" }
    ]
  );
});

test("ignores report metadata and corrects common OCR misspellings", () => {
  const analysis = analyzeLocally([
    "DIAGNOSTICS CENTRE",
    "LABORATORY: Central Clinic",
    "Patient: Jane Doe",
    "Patient Name: Jane Doe",
    "Age: 28",
    "Age/Gender: 34/F",
    "Gender: F",
    "Date: 2026-01-01",
    "Report ID: 41529",
    "TEST NAME    RESULT",
    "REFERENCE RANGE",
    "End of Report 98765",
    "Henoglonin 6.1 g/dL (12.0 - 17.5)",
    "LoL Chotesterol 190 mg/dL (0 - 100)",
    "FOL Crotesterol 55 mg/dL (40 - 200)",
    "Vitanin D 24 ng/mL (30 - 100)"
  ].join("\n"));

  assert.deepEqual(
    analysis.biomarkers.map(({ name, value, status }) => [name, value, status]),
    [
      ["Hemoglobin", 6.1, "Low"],
      ["LDL Cholesterol", 190, "High"],
      ["HDL Cholesterol", 55, "Normal"],
      ["Vitamin D", 24, "Low"]
    ]
  );
});

test("parses sodium, potassium, and serum iron with specific explanations", () => {
  const analysis = analyzeLocally([
    "Sodium 132 mmol/L (135 - 145)",
    "Potassium 5.4 mmol/L (3.5 - 5.1)",
    "Serum Iron 45 µg/dL (60 - 170)"
  ].join("\n"));

  assert.deepEqual(analysis.biomarkers.map(({ name, status }) => [name, status]), [
    ["Sodium", "Low"],
    ["Potassium", "High"],
    ["Serum Iron", "Low"]
  ]);
  assert.ok(analysis.biomarkers.every(({ plainExplanation }) => !plainExplanation.includes("not in the built-in dictionary")));
});

test("generates distinct follow-up questions for kidney, liver, and thyroid results", () => {
  const analysis = analyzeLocally([
    "Creatinine 1.8 mg/dL (0.6 - 1.3)",
    "BUN 25 mg/dL (7 - 20)",
    "ALT 72 U/L (7 - 56)",
    "TSH 5.2 mIU/L (0.4 - 4.0)"
  ].join("\n"));

  assert.equal(analysis.doctorQuestions.length, 4);
  assert.equal(new Set(analysis.doctorQuestions).size, 4);
  assert.match(analysis.doctorQuestions[0], /hydration|kidney filtering/i);
  assert.match(analysis.doctorQuestions[1], /creatinine and eGFR/i);
  assert.match(analysis.doctorQuestions[2], /medicines|liver tests/i);
  assert.match(analysis.doctorQuestions[3], /free T4/i);
});

test("returns a clear summary when text is readable but no biomarkers are recognized", () => {
  const analysis = analyzeLocally("General clinic visit note");

  assert.equal(analysis.biomarkers.length, 0);
  assert.match(analysis.summary, /no biomarker values could be reliably identified/i);
  assert.equal((analysis.summary.match(/[.!?](?=\s|$)/g) || []).length, 2);
});

test("skips plural laboratory headers and explains CRP and calcium offline", () => {
  const analysis = analyzeLocally([
    "MEDLIFE CLINICAL LABORATORIES Patient Name: Sample Patient Age/Gender: 34 / Female",
    "C-Reactive Protein (CRP) 6.2 mg/L (0.0 - 5.0)",
    "Calcium 9.4 mg/dL (8.5 - 10.5)"
  ].join("\n"));

  assert.deepEqual(analysis.biomarkers.map(({ name, status }) => [name, status]), [
    ["C-Reactive Protein (CRP)", "High"],
    ["Calcium", "Normal"]
  ]);
  assert.match(analysis.biomarkers[0].plainExplanation, /inflammation/i);
  assert.match(analysis.biomarkers[1].plainExplanation, /bone/i);
});
