/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { GoogleGenAI, Type } from '@google/genai';
import { Download, FileText } from 'lucide-react';

// Initialize AI. process.env.GEMINI_API_KEY is injected by vite via vite.config.ts
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export default function App() {
  const [notes, setNotes] = useState('');
  const [result, setResult] = useState<{ jd: string; guide: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const downloadFile = (content: string, filename: string) => {
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  async function generate() {
    if (!notes.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Based on these raw notes: ${notes}.
        Generate a professional LinkedIn job description ("jd") and an interview guide with 10 behavioral questions ("guide").
        Return the result as JSON.`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              jd: { type: Type.STRING, description: "Professional LinkedIn job description." },
              guide: { type: Type.STRING, description: "10 behavioral interview questions based on the skills in the notes." },
            },
            required: ["jd", "guide"],
          },
        },
      });

      if (response.text) {
        const data = JSON.parse(response.text);
        setResult(data);
      } else {
        throw new Error("No response generated.");
      }
    } catch (e) {
      setError("Failed to generate recruitment materials. Please ensure the Gemini API key is configured.");
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <header className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-gray-900">Recruitment Sandbox</h1>
        <p className="text-gray-500">Transform raw role notes into professional assets.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-4">
          <textarea
            className="w-full h-96 p-4 rounded-xl border border-gray-200 focus:ring-2 focus:ring-gray-900 focus:border-transparent outline-none transition"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Paste your raw role notes here (e.g., role title, key responsibilities, required skills, company culture...)"
          />
          <button
            className="w-full py-3 px-6 bg-gray-900 text-white rounded-xl hover:bg-gray-800 transition disabled:opacity-50"
            onClick={generate}
            disabled={loading || !notes.trim()}
          >
            {loading ? 'Generating...' : 'Generate Assets'}
          </button>
        </div>

        {error && (
            <div className="p-4 bg-red-50 text-red-700 rounded-xl border border-red-200">
                {error}
            </div>
        )}

        {result && (
          <div className="space-y-8">
            <section className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm relative group">
              <div className="flex justify-between items-start mb-3">
                <h2 className="text-xl font-semibold flex items-center gap-2">
                  <FileText className="w-5 h-5 text-gray-500" />
                  Job Description
                </h2>
                <button
                  onClick={() => downloadFile(result.jd, 'Job_Description.txt')}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-gray-600 hover:text-gray-900 bg-gray-50 hover:bg-gray-100 rounded-lg border border-gray-200 transition-colors"
                  title="Download as text file"
                >
                  <Download className="w-4 h-4" />
                  Download
                </button>
              </div>
              <div className="prose prose-sm max-w-none text-gray-700 whitespace-pre-line">{result.jd}</div>
            </section>

            <section className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm relative group">
              <div className="flex justify-between items-start mb-3">
                <h2 className="text-xl font-semibold flex items-center gap-2">
                  <FileText className="w-5 h-5 text-gray-500" />
                  Interview Guide
                </h2>
                <button
                  onClick={() => downloadFile(result.guide, 'Interview_Guide.txt')}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-gray-600 hover:text-gray-900 bg-gray-50 hover:bg-gray-100 rounded-lg border border-gray-200 transition-colors"
                  title="Download as text file"
                >
                  <Download className="w-4 h-4" />
                  Download
                </button>
              </div>
              <div className="prose prose-sm max-w-none text-gray-700 whitespace-pre-line">{result.guide}</div>
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
