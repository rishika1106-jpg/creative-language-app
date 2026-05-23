'use client';

import { useState } from 'react';
import { GoogleGenerativeAI } from '@google/generative-ai';

export default function LanguageTranslator() {
  const [inputText, setInputText] = useState('');
  const [translatedText, setTranslatedText] = useState('');
  const [languagePair, setLanguagePair] = useState('en|es');
  const [loading, setLoading] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const API_KEY = process.env.NEXT_PUBLIC_GEMINI_API_KEY || '';
  const genAI = new GoogleGenerativeAI(API_KEY);
  const synth = typeof window !== 'undefined' ? window.speechSynthesis : null;

  const translateText = async () => {
    if (!inputText.trim()) {
      setTranslatedText('Please enter some text to translate.');
      return;
    }

    const [fromLang, toLang] = languagePair.split('|');
    const prompt = `Translate the following text from ${fromLang} to ${toLang}, while preserving meaning, tone, and context:\n\n"${inputText}"`;

    setLoading(true);
    setTranslatedText('Translating...');

    try {
      const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
      const result = await model.generateContent(prompt);
      const response = await result.response;
      const output = response.text();

      setTranslatedText(output);
      speak(output, toLang);
    } catch (error) {
      console.error(error);
      setTranslatedText('Something went wrong during translation.');
    } finally {
      setLoading(false);
    }
  };

  const speak = (text: string, lang: string) => {
    if (!synth) return;

    synth.cancel(); // stop any ongoing speech

    const utterance = new SpeechSynthesisUtterance(text);

    // Best-effort mapping for voice languages
    switch (lang) {
      case 'es':
        utterance.lang = 'es-ES';
        break;
      case 'fr':
        utterance.lang = 'fr-FR';
        break;
      case 'en':
      default:
        utterance.lang = 'en-US';
        break;
    }

    utterance.onend = () => setIsSpeaking(false);
    synth.speak(utterance);
    setIsSpeaking(true);
  };

  const pauseSpeech = () => {
    if (!synth) return;

    if (synth.speaking && !synth.paused) {
      synth.pause();
      setIsSpeaking(false);
    } else if (synth.paused) {
      synth.resume();
      setIsSpeaking(true);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 to-black text-white flex items-center justify-center p-4">
      <div className="w-full max-w-xl bg-gray-800 rounded-lg p-6 shadow-lg">
        <h1 className="text-3xl font-bold text-center mb-6">🌐 Galactic Translator</h1>

        <textarea
          rows={4}
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="Enter text to translate..."
          className="w-full p-3 rounded-md bg-gray-700 text-white placeholder-gray-400 border border-gray-600"
        />

        <div className="my-4 flex flex-col sm:flex-row sm:items-center sm:gap-4">
          <select
            value={languagePair}
            onChange={(e) => setLanguagePair(e.target.value)}
            className="w-full sm:w-auto p-2 rounded bg-gray-600 text-white"
          >
            <option value="en|es">English → Spanish</option>
            <option value="en|fr">English → French</option>
            <option value="es|en">Spanish → English</option>
            <option value="fr|en">French → English</option>
          </select>

          <button
            onClick={pauseSpeech}
            className="w-full sm:w-auto bg-gray-600 hover:bg-gray-700 text-white font-semibold py-2 px-4 rounded"
          >
            {isSpeaking ? '⏸️ Pause Voice' : '▶️ Resume Voice'}
          </button>
        </div>

        <button
          onClick={translateText}
          className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 px-4 rounded transition"
        >
          {loading ? 'Translating...' : '🚀 Translate & Speak'}
        </button>

        <div className="mt-6 p-4 bg-gray-700 rounded-md text-white min-h-[150px]">
          <strong>Translation Output:</strong>
          <p className="mt-2 whitespace-pre-wrap">{translatedText || 'Your translated text will appear here.'}</p>
        </div>
      </div>
    </div>
  );
}
