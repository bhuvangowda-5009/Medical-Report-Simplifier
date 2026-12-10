import 'dotenv/config';
import express from "express";
import cors from "cors";
import multer from "multer";
import pdfParse from "pdf-parse";
import sharp from "sharp";
import { createWorker } from "tesseract.js";
import { analyzeLocally } from "./biomarkers.js";
import { analyzeReportWithAgent, analyzeTextWithAgent, chatAboutReport } from "./agent.js";

console.log('GEMINI_API_KEY loaded:', Boolean(process.env.GEMINI_API_KEY));

const app = express();
const port = Number(process.env.PORT) || 3001;
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, callback) => {
    const allowed = new Set(["application/pdf", "image/png", "image/jpeg"]);
    if (!allowed.has(file.mimetype)) return callback(new Error("Upload a PDF, PNG, JPG, or JPEG report."));
    callback(null, true);
  }
});

app.use(cors({ origin: true }));
app.use(express.json({ limit: "1mb" }));

const scannedPdfMessage = "This PDF appears to be scanned or image-based, so selectable text could not be extracted. Please upload a screenshot or photo of the report as a PNG or JPG instead.";

async function extractText(file) {
  if (file.mimetype === "application/pdf") {
    try {
      const parsed = await pdfParse(file.buffer);
      return parsed.text || "";
    } catch (error) {
      console.warn("PDF text extraction failed:", error.message);
      return "";
    }
  }
  const processedImage = await sharp(file.buffer)
    .resize({ width: 2000, withoutEnlargement: false })
    .grayscale()
    .normalize()
    .toBuffer();
  const worker = await createWorker("eng");
  try {
    const { data } = await worker.recognize(processedImage);
    return data.text || "";
  } finally {
    await worker.terminate();
  }
}

app.get("/api/health", (_req, res) => res.json({ status: "ok" }));

app.post("/api/analyze-text", async (req, res, next) => {
  try {
    const text = typeof req.body?.text === "string" ? req.body.text : "";
    if (text.trim().length < 10) {
      return res.status(422).json({ error: "Paste at least 10 characters of report text to analyze." });
    }

    let analysis;
    if (process.env.GEMINI_API_KEY?.trim()) {
      try {
        analysis = await analyzeTextWithAgent(text);
      } catch (err) {
        console.error('Gemini Agent Error:', err.message || err);
      }
    }
    if (!analysis) {
      analysis = { ...analyzeLocally(text), engine: "Local Parser" };
    }
    res.json(analysis);
  } catch (error) {
    next(error);
  }
});

app.post("/api/chat", async (req, res, next) => {
  try {
    const message = typeof req.body?.message === "string" ? req.body.message.trim() : "";
    const reportContext = req.body?.reportContext;
    const history = req.body?.history;
    if (!message || message.length > 2000) {
      return res.status(422).json({ error: "Enter a question of 1 to 2,000 characters." });
    }
    if (
      !reportContext ||
      typeof reportContext !== "object" ||
      typeof reportContext.summary !== "string" ||
      !Array.isArray(reportContext.biomarkers) ||
      reportContext.biomarkers.length > 80 ||
      reportContext.biomarkers.some((marker) =>
        !marker || typeof marker !== "object" || Array.isArray(marker)
      )
    ) {
      return res.status(422).json({ error: "A valid report summary and biomarker list are required to ask a follow-up question." });
    }
    if (
      !Array.isArray(history) ||
      history.length > 100 ||
      history.some((entry) =>
        !entry ||
        !["user", "assistant"].includes(entry.role) ||
        typeof entry.text !== "string" ||
        entry.text.length > 4000
      )
    ) {
      return res.status(422).json({ error: "Chat history must contain valid user and assistant messages." });
    }

    const reply = await chatAboutReport({ message, reportContext, history });
    res.json({ reply });
  } catch (error) {
    next(error);
  }
});

app.post("/api/analyze", upload.single("report"), async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ error: "Choose a PDF, PNG, JPG, or JPEG lab report to analyze." });
    let analysis;
    let engine;
    if (process.env.GEMINI_API_KEY?.trim()) {
      try {
        analysis = await analyzeReportWithAgent(req.file.buffer, req.file.mimetype);
        engine = analysis.engine;
      } catch (err) {
        console.error('Gemini Agent Error:', err.message || err);
      }
    }
    if (!analysis) {
      const text = await extractText(req.file);
      console.log("Extracted text:", text);
      if (!text || text.trim().length < 5) {
        const error = req.file.mimetype === "application/pdf"
          ? scannedPdfMessage
          : "No readable text was found. Try a clearer image or a text-based PDF.";
        return res.status(422).json({ error });
      }
      analysis = analyzeLocally(text);
      engine = "Local Rule-Based Fallback";
    }
    res.json({ ...analysis, engine });
  } catch (error) {
    next(error);
  }
});

app.use((error, _req, res, _next) => {
  if (error instanceof multer.MulterError) {
    const message = error.code === "LIMIT_FILE_SIZE" ? "File is too large. The maximum upload size is 10 MB." : "The upload could not be processed.";
    return res.status(400).json({ error: message });
  }
  if (error.message?.startsWith("Upload a PDF")) return res.status(400).json({ error: error.message });
  console.error("Report processing failed:", error);
  res.status(500).json({ error: "The report could not be processed. Please try another file." });
});

if (!process.env.VERCEL) {
  app.listen(port, () => {
    console.log(`Medical Report Simplifier API listening at http://localhost:${port}`);
  });
}

export default app;
