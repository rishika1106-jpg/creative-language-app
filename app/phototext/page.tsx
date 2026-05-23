'use client';

import { useState, useRef } from 'react';
import { GoogleGenerativeAI } from '@google/generative-ai';
import Tesseract from 'tesseract.js';

export default function PhotoTextSummarizer() {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [summary, setSummary] = useState('');
  const [loading, setLoading] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const API_KEY = process.env.NEXT_PUBLIC_GEMINI_API_KEY || '';
  const genAI = new GoogleGenerativeAI(API_KEY);
  const synth = typeof window !== 'undefined' ? window.speechSynthesis : null;

  const speak = (text: string) => {
    if (!synth) return;
    synth.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.onend = () => {
      setIsSpeaking(false);
      setIsPaused(false);
    };
    synth.speak(utterance);
    setIsSpeaking(true);
    setIsPaused(false);
  };

  const togglePauseResume = () => {
    if (!synth) return;
    if (isPaused) {
      synth.resume();
      setIsPaused(false);
    } else {
      synth.pause();
      setIsPaused(true);
    }
  };

  const handleFileButtonClick = () => {
    fileInputRef.current?.click();
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    setSummary('');
  };

  const summarizeImageText = async () => {
    if (!imageFile) {
      alert('Please upload an image file.');
      return;
    }

    setLoading(true);
    setSummary('Extracting text from image...');

    try {
      const {
        data: { text },
      } = await Tesseract.recognize(imageFile, 'eng', {
        logger: (m) => console.log(m),
      });

      const prompt = `Summarize the following text:\n\n${text}`;
      const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

      const result = await model.generateContent(prompt);
      const response = await result.response;
      const output = response.text();

      setSummary(output);
      speak(output);
    } catch (err) {
      console.error(err);
      setSummary('Failed to extract or summarize text.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 to-black text-white flex items-center justify-center p-4">
      <div className="w-full max-w-xl bg-gray-800 rounded-lg p-6 shadow-lg">
        <h1 className="text-3xl font-bold text-center mb-6">🖼️ Photo Text Summarizer</h1>

        {/* Hidden file input */}
        <input
          type="file"
          accept="image/*"
          onChange={handleImageUpload}
          ref={fileInputRef}
          className="hidden"
        />

        {/* Separate Choose File button */}
        <button
          onClick={handleFileButtonClick}
          className="mb-4 w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 px-4 rounded"
        >
          📁 Choose File
        </button>

        {/* Summarize button */}
        <button
          onClick={summarizeImageText}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded"
          disabled={!imageFile || loading}
        >
          {loading ? 'Processing Image...' : '🧠 Summarize Image Text & Speak'}
        </button>

        {/* Pause/Resume button */}
        {isSpeaking && (
          <button
            onClick={togglePauseResume}
            className="mt-4 w-full bg-yellow-500 hover:bg-yellow-600 text-black font-semibold py-2 px-4 rounded"
          >
            {isPaused ? '▶️ Resume Speech' : '⏸️ Pause Speech'}
          </button>
        )}

        <div className="mt-6 p-4 bg-gray-700 rounded-md text-white min-h-[150px]">
          <strong>Summary:</strong>
          <p className="mt-2 whitespace-pre-wrap">{summary || 'Summary will appear here.'}</p>
        </div>
      </div>
    </div>
  );
}
