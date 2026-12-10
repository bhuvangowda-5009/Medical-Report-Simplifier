const biomarkerDictionary = [
  { name: "Hemoglobin", aliases: ["hemoglobin", "haemoglobin", "hb"], unit: "g/dL", low: 12, high: 17.5, explanation: "Hemoglobin carries oxygen through your blood. A low result can have several causes, including iron deficiency; a high result may relate to hydration or other conditions." },
  { name: "RBC Count", aliases: ["rbc count", "red blood cell count", "erythrocyte count"], unit: "million/µL", low: 4, high: 5.9, explanation: "Red blood cells carry oxygen. Your clinician can interpret this alongside hemoglobin and other blood-count results." },
  { name: "Hematocrit", aliases: ["hematocrit", "haematocrit", "packed cell volume", "pcv"], unit: "%", low: 36, high: 52, explanation: "Hematocrit is the proportion of your blood made up of red blood cells. Hydration and several health conditions can affect it." },
  { name: "WBC Count", aliases: ["wbc count", "white blood cell count", "total leukocyte count", "tlc"], unit: "thousand/µL", low: 4, high: 11, explanation: "White blood cells help your body respond to infection and other stressors. The result needs to be considered with symptoms and the differential count." },
  { name: "Platelet Count", aliases: ["platelet count", "platelets", "thrombocyte count"], unit: "thousand/µL", low: 150, high: 450, explanation: "Platelets help blood clot. Your clinician can assess this with other blood counts, medicines, and any bleeding or bruising symptoms." },
  { name: "MCV", aliases: ["mean corpuscular volume", "mcv"], unit: "fL", low: 80, high: 100, explanation: "MCV describes the average size of your red blood cells and is interpreted together with hemoglobin and other CBC results." },
  { name: "MCH", aliases: ["mean corpuscular hemoglobin", "mch"], unit: "pg", low: 27, high: 33, explanation: "MCH estimates the amount of hemoglobin in each red blood cell and helps clinicians assess blood-count patterns." },
  { name: "Neutrophils", aliases: ["neutrophils", "neutrophil percentage"], unit: "%", low: 40, high: 75, explanation: "Neutrophils are white blood cells involved in immune defense. The significance depends on the absolute count and clinical context." },
  { name: "Lymphocytes", aliases: ["lymphocytes", "lymphocyte percentage"], unit: "%", low: 20, high: 45, explanation: "Lymphocytes are immune-system cells. Their percentage is usually interpreted alongside the total and absolute white-cell counts." },
  { name: "Total Cholesterol", aliases: ["total cholesterol", "cholesterol total"], unit: "mg/dL", low: 0, high: 200, explanation: "Total cholesterol is one part of cardiovascular risk assessment; HDL, LDL, triglycerides, and personal risk factors also matter." },
  { name: "LDL Cholesterol", aliases: ["ldl cholesterol", "ldl-c", "ldl"], unit: "mg/dL", low: 0, high: 100, explanation: "LDL is sometimes called 'bad' cholesterol. Your personal target depends on your overall cardiovascular risk and medical history." },
  { name: "HDL Cholesterol", aliases: ["hdl cholesterol", "hdl-c", "hdl", "fol crotesterol"], unit: "mg/dL", low: 40, high: 200, explanation: "HDL is one component of cholesterol-related risk. A clinician considers it together with LDL, triglycerides, and other risk factors." },
  { name: "Triglycerides", aliases: ["triglycerides", "triglyceride"], unit: "mg/dL", low: 0, high: 150, explanation: "Triglycerides are a type of blood fat. Recent meals, medicines, and health conditions can affect the result." },
  { name: "Fasting Glucose", aliases: ["fasting blood glucose", "fasting glucose", "fasting blood sugar", "fbs"], unit: "mg/dL", low: 70, high: 99, explanation: "Fasting glucose measures blood sugar after fasting. One result alone does not establish a diagnosis and should be reviewed with your clinician." },
  { name: "Random Glucose", aliases: ["random blood glucose", "random glucose", "random blood sugar", "rbs"], unit: "mg/dL", low: 70, high: 140, explanation: "Random glucose is affected by when and what you last ate. Your clinician can interpret it with symptoms and any follow-up testing." },
  { name: "HbA1c", aliases: ["hba1c", "hemoglobin a1c", "haemoglobin a1c", "glycated hemoglobin"], unit: "%", low: 4, high: 5.6, explanation: "HbA1c estimates average blood sugar over roughly the past few months. It should be interpreted with your health history and clinician's guidance." },
  { name: "ALT", aliases: ["alanine aminotransferase", "sgpt", "alt"], unit: "U/L", low: 7, high: 56, explanation: "ALT is an enzyme found mainly in the liver. A result outside the lab range can have many causes and is not a diagnosis by itself." },
  { name: "AST", aliases: ["aspartate aminotransferase", "sgot", "ast"], unit: "U/L", low: 10, high: 40, explanation: "AST is an enzyme found in the liver and other tissues. Clinicians interpret it with ALT, symptoms, medicines, and other tests." },
  { name: "Alkaline Phosphatase", aliases: ["alkaline phosphatase", "alp"], unit: "U/L", low: 44, high: 147, explanation: "Alkaline phosphatase can come from the liver or bones. Other test results and your age help determine its significance." },
  { name: "Total Bilirubin", aliases: ["total bilirubin", "bilirubin total"], unit: "mg/dL", low: 0.1, high: 1.2, explanation: "Bilirubin is produced as red blood cells are broken down and processed by the liver. Your clinician can interpret it with related tests." },
  { name: "Albumin", aliases: ["serum albumin", "albumin"], unit: "g/dL", low: 3.5, high: 5, explanation: "Albumin is a blood protein made by the liver. Nutrition, hydration, liver function, and other factors may influence its level." },
  { name: "Creatinine", aliases: ["serum creatinine", "creatinine"], unit: "mg/dL", low: 0.6, high: 1.3, explanation: "Creatinine is used to assess kidney filtering, but interpretation depends on factors such as age, muscle mass, and estimated GFR." },
  { name: "Blood Urea Nitrogen", aliases: ["blood urea nitrogen", "bun", "serum urea", "urea"], unit: "mg/dL", low: 7, high: 20, explanation: "Urea-related results can be affected by kidney function, hydration, diet, and other factors; they are interpreted with creatinine and eGFR." },
  { name: "Sodium", aliases: ["sodium", "na"], unit: "mmol/L", low: 135, high: 145, explanation: "Sodium is an electrolyte that helps regulate fluid balance and nerve function. Hydration, medicines, and kidney or other health conditions can affect its level." },
  { name: "Potassium", aliases: ["potassium", "k"], unit: "mmol/L", low: 3.5, high: 5.1, explanation: "Potassium is an electrolyte important for muscle and heart function. Kidney function and some medicines can affect the result, so review out-of-range levels with your clinician." },
  { name: "Serum Iron", aliases: ["serum iron", "iron", "fe"], unit: "µg/dL", low: 60, high: 170, explanation: "Serum iron measures iron circulating in your blood. It can vary during the day and is usually interpreted with ferritin, transferrin, and your blood count." },
  { name: "C-Reactive Protein (CRP)", aliases: ["c reactive protein crp", "c reactive protein", "crp"], unit: "mg/L", low: 0, high: 5, explanation: "C-reactive protein is a marker of inflammation. It can rise for many reasons and should be interpreted with symptoms and other findings; it does not identify a cause by itself." },
  { name: "Calcium", aliases: ["serum calcium", "calcium", "ca"], unit: "mg/dL", low: 8.5, high: 10.5, explanation: "Calcium supports bone, muscle, and nerve function. Blood calcium is interpreted with albumin, kidney function, and other clinical information." },
  { name: "eGFR", aliases: ["estimated glomerular filtration rate", "egfr", "gfr"], unit: "mL/min/1.73m²", low: 60, high: 200, explanation: "eGFR estimates kidney filtering. Trends over time and other urine and blood tests are important for interpretation." },
  { name: "Uric Acid", aliases: ["uric acid", "serum uric acid"], unit: "mg/dL", low: 2.4, high: 7, explanation: "Uric acid is a waste product. Its level is interpreted with symptoms, medicines, and kidney function." },
  { name: "TSH", aliases: ["thyroid stimulating hormone", "thyrotropin", "tsh"], unit: "mIU/L", low: 0.4, high: 4, explanation: "TSH helps assess thyroid function. It is often considered alongside free T4, symptoms, medicines, and pregnancy status where relevant." },
  { name: "Free T4", aliases: ["free thyroxine", "free t4", "ft4"], unit: "ng/dL", low: 0.8, high: 1.8, explanation: "Free T4 is a thyroid hormone measurement, usually interpreted alongside TSH and your symptoms." },
  { name: "Vitamin D", aliases: ["25-hydroxy vitamin d", "25 oh vitamin d", "vitamin d", "25-oh d"], unit: "ng/mL", low: 30, high: 100, explanation: "Vitamin D supports bone health. Optimal targets can vary, so discuss this result and any supplements with your clinician." },
  { name: "Vitamin B12", aliases: ["vitamin b12", "cobalamin", "b12"], unit: "pg/mL", low: 200, high: 900, explanation: "Vitamin B12 supports blood-cell and nerve function. Symptoms, diet, and other tests help determine whether follow-up is needed." }
];

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const normalized = (value) => value.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const aliasEntries = biomarkerDictionary
  .flatMap((marker) => marker.aliases.map((alias) => ({ marker, alias })))
  .sort((a, b) => b.alias.length - a.alias.length);
const metadataLinePattern = /\b(?:DIAGNOSTICS|LABORATOR(?:Y|IES)|Patient|Age|Gender|Date|Report\s+ID|TEST\s+NAME|REFERENCE\s+RANGE|End\s+of\s+Report)\b/i;

function findMarkers(line) {
  let value = "";
  const positions = [];
  for (let index = 0; index < line.length; index += 1) {
    const character = line[index].toLowerCase();
    if (/[a-z0-9]/.test(character)) {
      value += character;
      positions.push(index);
    } else if (value && !value.endsWith(" ")) {
      value += " ";
      positions.push(index);
    }
  }
  if (value.endsWith(" ")) {
    value = value.slice(0, -1);
    positions.pop();
  }

  const matches = [];
  for (const entry of aliasEntries) {
    const alias = escapeRegex(normalized(entry.alias)).replace(/\s+/g, "\\s+");
    const expression = new RegExp(`(^|\\s)(${alias})(?=\\s|$)`, "g");
    for (const match of value.matchAll(expression)) {
      const start = match.index + match[1].length;
      const end = start + match[2].length;
      matches.push({
        marker: entry.marker,
        start: positions[start],
        end: positions[end - 1] + 1,
        length: match[2].length
      });
    }
  }
  matches.sort((a, b) => a.start - b.start || b.length - a.length);
  return matches.filter((match, index) =>
    !matches.slice(0, index).some((previous) => match.start < previous.end)
  );
}

function extractNumbers(text) {
  return [...text.matchAll(/[<>≤≥]?\s*-?\d+(?:[.,]\d+)?/g)].map((match) => ({
    raw: match[0],
    value: Number(match[0].replace(/[<>≤≥\s]/g, "").replace(",", ".")),
    index: match.index ?? 0
  })).filter((item) => Number.isFinite(item.value));
}

function levenshteinDistance(left, right) {
  let previous = Array.from({ length: right.length + 1 }, (_value, index) => index);
  for (let leftIndex = 1; leftIndex <= left.length; leftIndex += 1) {
    const current = [leftIndex];
    for (let rightIndex = 1; rightIndex <= right.length; rightIndex += 1) {
      const cost = left[leftIndex - 1] === right[rightIndex - 1] ? 0 : 1;
      current[rightIndex] = Math.min(
        current[rightIndex - 1] + 1,
        previous[rightIndex] + 1,
        previous[rightIndex - 1] + cost
      );
    }
    previous = current;
  }
  return previous[right.length];
}

function findFuzzyMarker(name) {
  const candidate = normalized(name).replace(/\s/g, "");
  if (candidate.length < 5) return null;
  let best = null;
  for (const entry of aliasEntries) {
    const alias = normalized(entry.alias).replace(/\s/g, "");
    const distance = levenshteinDistance(candidate, alias);
    const maxDistance = Math.max(1, Math.floor(Math.max(candidate.length, alias.length) * 0.25));
    if (distance > maxDistance) continue;
    if (!best || distance < best.distance || (distance === best.distance && alias.length > best.alias.length)) {
      best = { marker: entry.marker, distance, alias };
    }
  }
  return best?.marker ?? null;
}

function rangeFromText(text) {
  const rangeMatch = text.match(/(?:\(|\[)?\s*(-?\d+(?:[.,]\d+)?)\s*(?:-|–|—|\bto\b)\s*(-?\d+(?:[.,]\d+)?)(?:\)|\])?/i);
  if (rangeMatch) {
    const low = Number(rangeMatch[1].replace(",", "."));
    const high = Number(rangeMatch[2].replace(",", "."));
    if (Number.isFinite(low) && Number.isFinite(high) && low <= high) {
      return { low, high, text: `${rangeMatch[1]} - ${rangeMatch[2]}` };
    }
  }
  const comparator = text.match(/(?:reference(?:\s+range)?|normal(?:\s+range)?)\s*[:=]?\s*(<|>|≤|≥)\s*(-?\d+(?:[.,]\d+)?)/i);
  if (comparator) {
    const boundary = Number(comparator[2].replace(",", "."));
    return comparator[1] === "<" || comparator[1] === "≤"
      ? { low: -Infinity, high: boundary, text: comparator[0].trim() }
      : { low: boundary, high: Infinity, text: comparator[0].trim() };
  }
  return null;
}

function classify(value, range, text) {
  if (/\s+(?:L|LOW)\b/i.test(text)) return "Low";
  if (/\s+(?:H|HIGH)\b/i.test(text)) return "High";
  if (!range) return "Normal";
  if (value < range.low) return "Low";
  if (value > range.high) return "High";
  return "Normal";
}

function detectUnit(line, measured, marker) {
  const afterValue = line.slice(measured.index + measured.raw.length);
  const match = afterValue.match(/^\s*([a-zA-Zµμ%/²0-9.^]+(?:\s*\/\s*[a-zA-Zµμ0-9.^]+)?)/);
  const unit = match?.[1]?.trim();
  if (!unit || /^\d/.test(unit) || /^(?:-|–|—)/.test(unit)) return marker.unit;
  return unit;
}

function makeBiomarker(name, segment, labelEnd, marker) {
  const remainder = segment.slice(labelEnd);
  const measured = extractNumbers(remainder)[0];
  if (!measured) return null;
  const range = rangeFromText(remainder.slice(measured.index + measured.raw.length));
  const effectiveRange = range || (marker ? { low: marker.low, high: marker.high } : null);
  return {
    name,
    value: measured.value,
    unit: detectUnit(remainder, measured, marker || { unit: "" }),
    referenceRange: range?.text || (marker
      ? `${marker.low} - ${marker.high} (typical; lab range not shown)`
      : "Not stated in report"),
    status: classify(measured.value, effectiveRange, remainder),
    plainExplanation: marker
      ? marker.explanation
      : "This numeric result was extracted, but its test is not in the built-in dictionary. A reference range was not stated, so this value cannot be interpreted here; ask your clinician to review it."
  };
}

function makeGenericBiomarker(segment) {
  const measured = extractNumbers(segment)[0];
  if (!measured) return null;
  const name = segment.slice(0, measured.index)
    .replace(/^[\s:;|•*-]+|[\s:;|•*-]+$/g, "")
    .replace(/\s+/g, " ");
  if (!/[a-z]{2}/i.test(name) || /^(?:reference|normal range|range|result|unit|page|date|lab report)\b/i.test(name)) return null;
  const fuzzyMarker = findFuzzyMarker(name);
  if (fuzzyMarker) return makeBiomarker(fuzzyMarker.name, segment, measured.index, fuzzyMarker);
  return makeBiomarker(name, segment, name.length, null);
}

function appendUnique(biomarkers, seen, item) {
  if (!item) return;
  const key = item.name.toLowerCase();
  if (seen.has(key)) return;
  biomarkers.push(item);
  seen.add(key);
}

function questionForBiomarker(item, index) {
  const result = `${item.value} ${item.unit} (${item.status}; reference ${item.referenceRange})`;
  if (/creatinine/i.test(item.name)) {
    return `My creatinine is ${result}. Could hydration or kidney filtering affect it, and should we review my eGFR or repeat the test?`;
  }
  if (/urea|nitrogen/i.test(item.name)) {
    return `My ${item.name} is ${result}. Could hydration, diet, or kidney filtering be contributing, and how does this compare with my creatinine and eGFR?`;
  }
  if (/^(?:ALT|AST)$/.test(item.name)) {
    return `My ${item.name} liver enzyme is ${result}. Could medicines or other liver tests help explain this, and should we repeat it?`;
  }
  if (/^TSH$/i.test(item.name)) {
    return `My TSH is ${result}. Should we check or review free T4 and relate it to my symptoms or medicines?`;
  }
  if (/^(?:Sodium|Potassium)$/i.test(item.name)) {
    return `My ${item.name} is ${result}. Could hydration, kidney function, or any of my medicines affect this electrolyte level?`;
  }
  if (/^Serum Iron$/i.test(item.name)) {
    return `My serum iron is ${result}. Should it be interpreted with ferritin or other iron studies, and do I need follow-up testing?`;
  }
  const templates = [
    `My ${item.name} result is ${result}. What are the most likely explanations in my situation, and what follow-up do you recommend?`,
    `Could my ${item.name} result (${result}) be affected by recent illness, food, or medication, and when should it be checked again?`,
    `How does my ${item.name} result of ${result} fit with my other tests and health history?`
  ];
  return templates[index % templates.length];
}

function buildQuestions(abnormal) {
  if (!abnormal.length) {
    return [
      "How do these results fit with my symptoms, medical history, and current medicines?",
      "Are any follow-up tests or repeat measurements recommended, and when?",
      "Do any of these results affect my current treatment or preventive-care plan?",
      "Are there lifestyle changes or supplements you recommend based on this report?"
    ];
  }
  const questions = abnormal.slice(0, 5).map(questionForBiomarker);
  if (questions.length < 4) {
    questions.push("Could any of my medicines, recent illness, hydration, or the timing of this test have affected these results?");
  }
  if (questions.length < 4) questions.push("Which results should we monitor, and when should I arrange follow-up testing?");
  return questions.slice(0, 5);
}

export function analyzeLocally(text) {
  const biomarkers = [];
  const seen = new Set();
  const lines = text.replace(/\r/g, "\n").split(/\n+/);
  for (let index = 0; index < lines.length; index += 1) {
    let line = lines[index].replace(/\s+/g, " ").trim();
    if (!line) continue;
    if (metadataLinePattern.test(line)) continue;
    if (!extractNumbers(line).length && lines[index + 1] && extractNumbers(lines[index + 1]).length) {
      line = `${line} ${lines[index + 1].replace(/\s+/g, " ").trim()}`;
      index += 1;
    }
    const matches = findMarkers(line);
    if (!matches.length) {
      appendUnique(biomarkers, seen, makeGenericBiomarker(line));
      continue;
    }
    if (matches[0].start > 0) {
      appendUnique(biomarkers, seen, makeGenericBiomarker(line.slice(0, matches[0].start)));
    }
    for (let matchIndex = 0; matchIndex < matches.length; matchIndex += 1) {
      const match = matches[matchIndex];
      const end = matches[matchIndex + 1]?.start ?? line.length;
      appendUnique(
        biomarkers,
        seen,
        makeBiomarker(match.marker.name, line.slice(match.start, end), match.end - match.start, match.marker)
      );
    }
  }

  const abnormal = biomarkers.filter((item) => item.status !== "Normal");
  const unassessedCount = biomarkers.filter((item) => item.referenceRange === "Not stated in report").length;
  const summary = biomarkers.length === 0
    ? "Text was extracted, but no biomarker values could be reliably identified in this report. Please review the original results with a qualified healthcare professional."
    : abnormal.length
    ? `This report includes ${biomarkers.length} extracted result${biomarkers.length === 1 ? "" : "s"}, with ${abnormal.length} outside the reference range shown or estimated${unassessedCount ? ` and ${unassessedCount} without a stated reference range` : ""}. These results are not a diagnosis; discuss them with a qualified healthcare professional who knows your health history.`
    : `This report includes ${biomarkers.length} extracted result${biomarkers.length === 1 ? "" : "s"}, and none were identified as outside the reference ranges used for this review${unassessedCount ? `; ${unassessedCount} result${unassessedCount === 1 ? " has" : "s have"} no stated reference range and cannot be classified here` : ""}. Reference ranges can vary between laboratories, so review the complete report with a qualified healthcare professional.`;
  return { summary, biomarkers, doctorQuestions: buildQuestions(abnormal) };
}

export function validateAnalysis(result) {
  const sentenceCount = typeof result?.summary === "string"
    ? (result.summary.trim().match(/[.!?](?=\s|$)/g) || []).length
    : 0;
  return Boolean(
    result &&
    typeof result.summary === "string" &&
    sentenceCount === 2 &&
    Array.isArray(result.biomarkers) &&
    result.biomarkers.every((item) =>
      typeof item.name === "string" &&
      (typeof item.value === "string" || typeof item.value === "number") &&
      typeof item.unit === "string" &&
      typeof item.referenceRange === "string" &&
      ["Normal", "High", "Low"].includes(item.status) &&
      typeof item.plainExplanation === "string"
    ) &&
    Array.isArray(result.doctorQuestions) &&
    result.doctorQuestions.length >= 4 &&
    result.doctorQuestions.length <= 5 &&
    result.doctorQuestions.every((question) => typeof question === "string")
  );
}
