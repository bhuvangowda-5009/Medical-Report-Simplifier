# Medical Report Simplifier

A stateless React/Vite frontend with an Express API for educational lab-report explanations. Users can upload PDFs/images or paste report text. Uploaded files are held in memory only; the app does not write report contents to disk or a database.

## Run locally

From the project root, install the root runner and start both development servers:

```powershell
npm install
npm run dev
```

This starts the API and Vite frontend together. Open the Vite URL printed in the terminal (normally `http://localhost:5173`). The API runs at `http://localhost:3001`. If you prefer separate terminals, run:

```powershell
cd server
npm install
npm run dev
```

In another terminal:

```powershell
cd client
npm install
npm run dev
```

Node.js 20 or newer is recommended.

To enable optional Gemini 3.5 Flash-Lite analysis, set `GEMINI_API_KEY` in `server/.env` and restart the API. Without a key, the built-in biomarker parser is used. If Gemini fails or returns an invalid structure, the server logs the fallback and uses the local parser.

## Deploy to Vercel

Deploy `client/` and `server/` as separate Vercel projects. Set each project's root directory to its respective folder. In the client project, configure `VITE_API_URL` as the deployed server's origin (for example, `https://your-api.vercel.app`, without an `/api` path). In the server project, configure `GEMINI_API_KEY` in Vercel's environment settings if Gemini analysis is desired. The serverless API also supports local development through `npm run dev`.

## Privacy and limitations

The API uses Multer memory storage and does not persist uploaded files. With Gemini configured, an uploaded PDF/image or pasted report text is sent directly to Google's Gemini API for analysis; chat questions, current report results, and recent chat history are also sent to Gemini when a user starts a follow-up chat. Chat history exists only in the browser's React state and is cleared when a new report is analyzed. Without a key or if a chat call fails, the chat returns a local response grounded in the report's out-of-range results; without a key or if report analysis fails, PDF text extraction or image OCR and the local parser are used. Only enable Gemini if sending report data and chat messages to Google is appropriate for your privacy requirements. The local parser supports common CBC, lipid, glucose/HbA1c, liver, kidney, thyroid, Vitamin D, Vitamin B12, calcium, and C-reactive protein tests but may not recognize every lab's layout or units. A generic reference interval is shown when the report does not include one. Results are educational only and are not a diagnosis or substitute for professional care.
