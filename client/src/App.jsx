import React from 'react';
import { useRef, useState } from "react";

const sampleReport = {
  summary: "This sample report includes 7 recognized results, with 2 outside the reference ranges used for this review. These results are not a diagnosis; discuss them with a qualified healthcare professional who knows your health history.",
  biomarkers: [
    { name: "Hemoglobin", value: 13.8, unit: "g/dL", referenceRange: "12 - 17.5", status: "Normal", plainExplanation: "Hemoglobin carries oxygen through your blood. A low result can have several causes, including iron deficiency; a high result may relate to hydration or other conditions." },
    { name: "WBC Count", value: 7.2, unit: "thousand/µL", referenceRange: "4 - 11", status: "Normal", plainExplanation: "White blood cells help your body respond to infection and other stressors. The result needs to be considered with symptoms and the differential count." },
    { name: "Platelet Count", value: 245, unit: "thousand/µL", referenceRange: "150 - 450", status: "Normal", plainExplanation: "Platelets help blood clot. Your clinician can assess this with other blood counts, medicines, and any bleeding or bruising symptoms." },
    { name: "LDL Cholesterol", value: 142, unit: "mg/dL", referenceRange: "0 - 100", status: "High", plainExplanation: "LDL is sometimes called 'bad' cholesterol. Your personal target depends on your overall cardiovascular risk and medical history." },
    { name: "HDL Cholesterol", value: 52, unit: "mg/dL", referenceRange: "40 - 200", status: "Normal", plainExplanation: "HDL is one component of cholesterol-related risk. A clinician considers it together with LDL, triglycerides, and other risk factors." },
    { name: "HbA1c", value: 5.3, unit: "%", referenceRange: "4 - 5.6", status: "Normal", plainExplanation: "HbA1c estimates average blood sugar over roughly the past few months. It should be interpreted with your health history and clinician's guidance." },
    { name: "Vitamin D", value: 24, unit: "ng/mL", referenceRange: "30 - 100", status: "Low", plainExplanation: "Vitamin D supports bone health. Optimal targets can vary, so discuss this result and any supplements with your clinician." }
  ],
  doctorQuestions: [
    "My LDL Cholesterol is 142 mg/dL (High; reference 0 - 100). What could explain this result in my situation, and should we repeat or investigate it?",
    "My Vitamin D is 24 ng/mL (Low; reference 30 - 100). What could explain this result in my situation, and should we repeat or investigate it?",
    "Could any of my medicines, recent illness, hydration, or the timing of this test have affected these results?",
    "Which results should we monitor, and when should I arrange follow-up testing?"
  ]
};

const sampleReportText = [
  "Hemoglobin: 13.8 g/dL (12.0 - 17.5)",
  "LDL Cholesterol: 142 mg/dL (0 - 100)",
  "HbA1c: 5.3 % (4.0 - 5.6)",
  "Vitamin D: 24 ng/mL (30 - 100)"
].join("\n");
const maxReportTextLength = 100000;
const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:3001";
const analyzeApiUrl = `${API_BASE_URL}/api/analyze`;
const textAnalyzeApiUrl = `${API_BASE_URL}/api/analyze-text`;
const chatApiUrl = `${API_BASE_URL}/api/chat`;

const isAllowedFile = (file) => {
  const validType = ["application/pdf", "image/png", "image/jpeg"].includes(file.type);
  const validExtension = /\.(pdf|png|jpe?g)$/i.test(file.name);
  return validType && validExtension;
};

function App() {
  const inputRef = useRef(null);
  const chatRequestIdRef = useRef(0);
  const [analysis, setAnalysis] = useState(null);
  const [inputMode, setInputMode] = useState("upload");
  const [pastedText, setPastedText] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");
  const [loading, setLoading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [fileName, setFileName] = useState("");
  const [chatMessages, setChatMessages] = useState([]);
  const [chatInput, setChatInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const [chatError, setChatError] = useState("");

  function resetChat() {
    chatRequestIdRef.current += 1;
    setChatMessages([]);
    setChatInput("");
    setChatLoading(false);
    setChatError("");
  }

  async function submitAnalysis(url, requestOptions, reportName) {
    resetChat();
    setError("");
    setLoading(true);
    setFileName(reportName);
    setAnalysis(null);
    try {
      const response = await fetch(url, requestOptions);
      const result = await response.json();
      if (!response.ok) {
        throw new Error(typeof result.error === "string" ? result.error : `The server could not analyze this report (HTTP ${response.status}).`);
      }
      setAnalysis(result);
    } catch (requestError) {
      setError(requestError instanceof Error
        ? requestError.message
        : "Unable to reach the analysis server. Make sure the backend is running.");
    } finally {
      setLoading(false);
    }
  }

  async function analyzeFile(file) {
    setError("");
    if (!isAllowedFile(file)) {
      setError("Please choose a PDF, PNG, JPG, or JPEG report.");
      return;
    }
    const body = new FormData();
    body.append("report", file);
    await submitAnalysis(analyzeApiUrl, { method: "POST", body }, file.name);
  }

  async function analyzePastedText() {
    const text = pastedText.trim();
    if (text.length < 10) {
      setError("Paste at least 10 characters of report text to analyze.");
      return;
    }
    await submitAnalysis(textAnalyzeApiUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text })
    }, "Pasted Lab Report Text");
  }

  function loadSampleReport() {
    resetChat();
    setError("");
    setActiveFilter("all");
    if (inputMode === "text") {
      setPastedText(sampleReportText);
      setAnalysis(null);
      setFileName("");
      return;
    }
    setAnalysis(sampleReport);
    setFileName("Sample lab report");
  }

  function onFileChange(event) {
    const file = event.target.files?.[0];
    if (file) analyzeFile(file);
    event.target.value = "";
  }

  async function copyQuestions() {
    try {
      await navigator.clipboard.writeText(analysis.doctorQuestions.map((question) => `• ${question}`).join("\n"));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setError("Clipboard access was unavailable. Select and copy the questions manually.");
    }
  }

  async function sendChatMessage(question = chatInput) {
    const message = question.trim();
    if (!analysis || !message || chatLoading) return;

    const requestId = ++chatRequestIdRef.current;
    const history = chatMessages.slice(-12);
    setChatMessages((current) => [...current, { role: "user", text: message }]);
    setChatInput("");
    setChatError("");
    setChatLoading(true);
    try {
      const response = await fetch(chatApiUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message,
          reportContext: { summary: analysis.summary, biomarkers: analysis.biomarkers },
          history
        })
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(typeof result.error === "string" ? result.error : `The chat could not respond (HTTP ${response.status}).`);
      }
      if (typeof result.reply !== "string" || !result.reply.trim()) {
        throw new Error("The chat returned an empty response. Please try again.");
      }
      if (requestId === chatRequestIdRef.current) {
        setChatMessages((current) => [...current, { role: "assistant", text: result.reply }]);
      }
    } catch (requestError) {
      if (requestId === chatRequestIdRef.current) {
        setChatError(requestError instanceof Error
          ? requestError.message
          : "Unable to reach the chat service. Please try again.");
      }
    } finally {
      if (requestId === chatRequestIdRef.current) setChatLoading(false);
    }
  }

  const visibleBiomarkers = analysis?.biomarkers.filter((item) =>
    activeFilter === "all" || item.status !== "Normal"
  ) || [];
  const biomarkers = analysis?.biomarkers || [];
  const outOfRangeCount = biomarkers.filter((item) => item.status !== "Normal").length;
  const unassessedCount = biomarkers.filter((item) => item.referenceRange === "Not stated in report").length;
  const normalCount = biomarkers.length - outOfRangeCount - unassessedCount;
  const outOfRangeNames = biomarkers
    .filter((item) => item.status === "High" || item.status === "Low")
    .map((item) => item.name)
    .filter(Boolean);
  const chatFocus = outOfRangeNames.slice(0, 3).join(", ");
  const starterQuestions = [
    chatFocus ? `Explain my ${chatFocus} results simply` : "Explain my results simply",
    chatFocus
      ? `What foods or habits should I ask my doctor about for ${chatFocus}?`
      : "What foods or habits should I ask my doctor about?",
    chatFocus ? `How might my ${chatFocus} results connect?` : "How do these results connect together?"
  ];
  const engineLabel = analysis?.engine === "AI Agent (Gemini 3.5 Flash-Lite)"
    ? "✦ Analyzed by AI Agent"
    : analysis?.engine
      ? "⚙ Local Parser"
      : "✦ Sample Report";

  return (
    <main className="page-shell">
      <div className="disclaimer">
        <span className="disclaimer-icon" aria-hidden="true">ⓘ</span>
        <span><strong>For educational purposes only;</strong> consult a qualified healthcare professional.</span>
      </div>

      <header className="hero">
        <div className="brand-mark" aria-hidden="true"><span>✳</span></div>
        <p className="eyebrow">YOUR HEALTH, MADE CLEARER</p>
        <h1>Medical Report <span>Simplifier</span></h1>
        <p className="hero-copy">A little more clarity on what your lab results mean.<br className="desktop-break" /> Always review your results with your doctor.</p>
      </header>

      <div className="input-mode-tabs" role="tablist" aria-label="Report input method">
        <button type="button" role="tab" aria-selected={inputMode === "upload"} className={inputMode === "upload" ? "selected" : ""} onClick={() => { setInputMode("upload"); setError(""); }}>
          Upload File (PDF / Image)
        </button>
        <button type="button" role="tab" aria-selected={inputMode === "text"} className={inputMode === "text" ? "selected" : ""} onClick={() => { setInputMode("text"); setError(""); }}>
          Paste Report Text
        </button>
      </div>
      <input ref={inputRef} className="visually-hidden" type="file" accept=".pdf,.png,.jpg,.jpeg,application/pdf,image/png,image/jpeg" onChange={onFileChange} />

      {inputMode === "upload" ? (
      <section className="upload-card" aria-label="Upload a lab report">
        <div
          className={`drop-zone${dragging ? " dragging" : ""}${loading ? " is-loading" : ""}`}
          onDragOver={(event) => { event.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={(event) => {
            event.preventDefault();
            setDragging(false);
            const file = event.dataTransfer.files?.[0];
            if (file) analyzeFile(file);
          }}
        >
          <div className="upload-icon" aria-hidden="true">{loading ? <span className="spinner" /> : <UploadIcon />}</div>
          <h2>{loading ? "Reading your report…" : "Upload your lab report"}</h2>
          <p>{loading ? "This can take a moment, especially for scanned images." : "Drag and drop your file here, or choose a file to get started."}</p>
          <button className="button button-primary" type="button" onClick={() => inputRef.current?.click()} disabled={loading}>
            {loading ? "Analyzing…" : "Choose a file"}
          </button>
          <span className="file-hint">PDF, PNG, JPG or JPEG · Max 10 MB</span>
        </div>
        <div className="upload-footer">
          <span><LockIcon /> Reports are processed in memory and not stored. If Gemini is enabled, your report is sent to Google for analysis.</span>
          <span className="footer-divider" aria-hidden="true" />
          <button className="sample-button" type="button" onClick={loadSampleReport}>
            <span aria-hidden="true">✦</span> Load sample lab report
          </button>
        </div>
      </section>
      ) : (
        <section className="upload-card text-entry-card" aria-label="Paste a lab report">
          <label className="text-entry-label" htmlFor="report-text">Paste the text from your lab report</label>
          <p className="text-entry-hint">Include test names, results, units, and reference ranges when available.</p>
          <textarea
            id="report-text"
            className="report-textarea"
            value={pastedText}
            onChange={(event) => setPastedText(event.target.value)}
            placeholder={"Hemoglobin: 11.2 g/dL (Ref: 13.5 - 17.5)\nTSH: 6.4 uIU/mL (Ref: 0.4 - 4.0)"}
            maxLength={maxReportTextLength}
            disabled={loading}
          />
          <div className="text-entry-meta">
            <button className="text-clear-button" type="button" onClick={() => { setPastedText(""); setError(""); setAnalysis(null); setFileName(""); resetChat(); }} disabled={loading || !pastedText}>
              Clear
            </button>
            <span className="character-count">{pastedText.length.toLocaleString()} / {maxReportTextLength.toLocaleString()} characters</span>
          </div>
          <div className="text-entry-actions">
            <button className="sample-button" type="button" onClick={loadSampleReport} disabled={loading}>
              <span aria-hidden="true">✦</span> Load sample lab report
            </button>
            <button className="button button-primary" type="button" onClick={analyzePastedText} disabled={loading || pastedText.trim().length < 10}>
              {loading ? "Analyzing…" : "Analyze Text"}
            </button>
          </div>
          <p className="text-entry-privacy"><LockIcon /> Reports are processed in memory and not stored. If Gemini is enabled, report text is sent to Google for analysis.</p>
        </section>
      )}

      {error && <div className="error-message" role="alert">{error}</div>}

      {analysis && (
        <section className="results" aria-live="polite">
          <div className="results-heading">
            <div>
              <p className="eyebrow">YOUR REPORT OVERVIEW</p>
              <h2>Here’s what we found</h2>
              <p className="source-name">{fileName}</p>
              <span className={`engine-indicator${analysis.engine === "AI Agent (Gemini 3.5 Flash-Lite)" ? " ai" : ""}`}>{engineLabel}</span>
            </div>
          </div>

          <div className="results-toolbar">
            <div className="result-pills" aria-label="Result counts">
              <span className="result-pill">Total: {biomarkers.length}</span>
              <span className="result-pill out-of-range">Out of Range: {outOfRangeCount}</span>
              <span className="result-pill normal">Normal: {normalCount}</span>
              {unassessedCount > 0 && <span className="result-pill unassessed">Not assessed: {unassessedCount}</span>}
            </div>
            <div className="results-actions">
              <button className="button button-secondary" type="button" onClick={() => inputRef.current?.click()}>
                Upload Another Report
              </button>
              <button className="button button-print" type="button" onClick={() => window.print()}>
                <PrintIcon /> Print / Save Summary
              </button>
            </div>
          </div>

          <article className="summary-card">
            <div className="summary-icon" aria-hidden="true"><SparkleIcon /></div>
            <div><h3>In plain English</h3><p>{analysis.summary}</p></div>
          </article>

          <div className="section-title-row">
            <div><h3>Your biomarkers</h3><p>Compared with the reference ranges provided or estimated.</p></div>
            <div className="filter-tabs" role="tablist" aria-label="Filter results">
              <button type="button" role="tab" aria-selected={activeFilter === "all"} className={activeFilter === "all" ? "selected" : ""} onClick={() => setActiveFilter("all")}>All results</button>
              <button type="button" role="tab" aria-selected={activeFilter === "abnormal"} className={activeFilter === "abnormal" ? "selected" : ""} onClick={() => setActiveFilter("abnormal")}>Out of range</button>
            </div>
          </div>

          {visibleBiomarkers.length ? (
            <div className="biomarker-grid">
              {visibleBiomarkers.map((marker) => <BiomarkerCard key={marker.name} marker={marker} />)}
            </div>
          ) : (
            <div className="empty-filter">
              {analysis.biomarkers.length === 0
                ? "No biomarker values could be identified from the extracted text. Please review the original report with a qualified healthcare professional."
                : "No out-of-range results in this report."}
            </div>
          )}

          <article className="questions-card">
            <div className="questions-heading">
              <div className="questions-icon" aria-hidden="true"><ChatIcon /></div>
              <div><p className="eyebrow">MAKE THE MOST OF YOUR VISIT</p><h3>Questions to ask your doctor</h3></div>
              <button className="button button-copy" type="button" onClick={copyQuestions}><CopyIcon />{copied ? "Copied!" : "Copy Questions"}</button>
            </div>
            <ul className="questions-list">
              {analysis.doctorQuestions.map((question, index) => (
                <li key={`${index}-${question}`}>
                  <span className="question-number">{String(index + 1).padStart(2, "0")}</span>
                  <span className="question-text">{question}</span>
                </li>
              ))}
            </ul>
          </article>

          <article className="chat-card">
            <div className="chat-heading">
              <div className="chat-icon" aria-hidden="true"><ChatIcon /></div>
              <div>
                <p className="eyebrow">YOUR REPORT, EXPLAINED</p>
                <h3>Have follow-up questions? Chat with Clarity AI</h3>
                <p className="chat-subtitle">Ask about these results in clear, everyday language.</p>
              </div>
            </div>
            <div className="chat-starters" aria-label="Suggested questions">
              {starterQuestions.map((question) => (
                <button
                  key={question}
                  type="button"
                  className="chat-starter"
                  onClick={() => sendChatMessage(question)}
                  disabled={chatLoading}
                >
                  {question}
                </button>
              ))}
            </div>
            <div className="chat-thread" role="log" aria-label="Chat messages" aria-live="polite">
              {chatMessages.length === 0 && !chatLoading && (
                <p className="chat-empty">Your conversation about this report will appear here.</p>
              )}
              {chatMessages.map((entry, index) => (
                <div className={`chat-message ${entry.role}`} key={`${index}-${entry.role}`}>
                  <span className="chat-sender">{entry.role === "user" ? "You" : "Clarity"}</span>
                  <p>{entry.text}</p>
                </div>
              ))}
              {chatLoading && (
                <div className="chat-message assistant chat-thinking">
                  <span className="chat-sender">Clarity</span>
                  <p><span className="chat-dots" aria-hidden="true"><i /><i /><i /></span><span className="visually-hidden">Thinking…</span></p>
                </div>
              )}
            </div>
            {chatError && <p className="chat-error" role="alert">{chatError}</p>}
            <form
              className="chat-form"
              onSubmit={(event) => {
                event.preventDefault();
                sendChatMessage();
              }}
            >
              <label className="visually-hidden" htmlFor="chat-message">Ask a follow-up question</label>
              <input
                id="chat-message"
                type="text"
                value={chatInput}
                onChange={(event) => setChatInput(event.target.value)}
                placeholder="Ask a follow-up question…"
                maxLength={2000}
                disabled={chatLoading}
              />
              <button className="button button-primary" type="submit" disabled={chatLoading || !chatInput.trim()}>
                {chatLoading ? "Sending…" : "Send"}
              </button>
            </form>
            <p className="chat-privacy"><LockIcon /> Your chat stays in this browser session and is not saved by this app. If Gemini is enabled, your question, chat history, and report results are sent to Google for a response.</p>
          </article>
        </section>
      )}

      <footer className="page-footer">
        <p><ShieldIcon /> Your privacy matters. Reports are analyzed in memory and are not saved.</p>
        <p>This tool does not diagnose, treat, or replace advice from a qualified healthcare professional.</p>
      </footer>
    </main>
  );
}

function BiomarkerCard({ marker }) {
  const unassessed = marker.referenceRange === "Not stated in report";
  const tone = unassessed ? "unassessed" : marker.status === "Normal" ? "normal" : marker.status === "Low" ? "low" : "high";
  return (
    <article className={`biomarker-card ${tone}`}>
      <div className="biomarker-top">
        <h4>{marker.name}</h4>
        <span className={`status-badge ${tone}`}><span aria-hidden="true">{tone === "normal" ? "✓" : "!"}</span>{unassessed ? "Not assessed" : marker.status}</span>
      </div>
      <div className="measurement">
        <span className="result-value">{marker.value}</span><span className="result-unit">{marker.unit}</span>
      </div>
      <p className="range-label">Reference range <strong>{marker.referenceRange} {marker.unit}</strong></p>
      <p className="plain-explanation">{marker.plainExplanation}</p>
    </article>
  );
}

function UploadIcon() { return <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 16V4m0 0L7.5 8.5M12 4l4.5 4.5M5 14.5v4A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5v-4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>; }
function LockIcon() { return <svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><rect x="3" y="7" width="10" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.3" /><path d="M5.5 7V4.8a2.5 2.5 0 0 1 5 0V7" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" /></svg>; }
function SparkleIcon() { return <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Zm6.5 11 .9 2.6L22 17.5l-2.6.9-.9 2.6-.9-2.6-2.6-.9 2.6-.9.9-2.6Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" /></svg>; }
function ChatIcon() { return <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5H6l-3 2v-9.5A7.5 7.5 0 0 1 10.5 4h2A7.5 7.5 0 0 1 20 11.5Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" /><path d="M8 11h8M8 14h5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>; }
function CopyIcon() { return <svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><rect x="5" y="5" width="8" height="9" rx="1.3" stroke="currentColor" strokeWidth="1.3" /><path d="M10.5 5V3.5A1.5 1.5 0 0 0 9 2H4a1.5 1.5 0 0 0-1.5 1.5v6A1.5 1.5 0 0 0 4 11h1" stroke="currentColor" strokeWidth="1.3" /></svg>; }
function PrintIcon() { return <svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M4.5 5V2.5h7V5m-7 6H3a1.5 1.5 0 0 1-1.5-1.5v-3A1.5 1.5 0 0 1 3 5h10a1.5 1.5 0 0 1 1.5 1.5v3A1.5 1.5 0 0 1 13 11h-1.5" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" /><path d="M4.5 9.5h7v4h-7z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" /><circle cx="11.5" cy="7.5" r=".6" fill="currentColor" /></svg>; }
function ShieldIcon() { return <svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M8 1.5 13 3.4v4.1c0 3.1-2.1 5.5-5 7-2.9-1.5-5-3.9-5-7V3.4l5-1.9Z" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" /><path d="m5.8 7.8 1.5 1.5 3-3" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" /></svg>; }

export default App;
