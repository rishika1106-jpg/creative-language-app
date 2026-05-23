'use client';

import { useState } from 'react';
import { GoogleGenerativeAI } from '@google/generative-ai';

export default function IdiomDecoder() {
  const [inputText, setInputText] = useState('');
  const [decodedText, setDecodedText] = useState('');
  const [loading, setLoading] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isListening, setIsListening] = useState(false);

  const API_KEY = process.env.NEXT_PUBLIC_GEMINI_API_KEY || '';
  const genAI = new GoogleGenerativeAI(API_KEY);
  const synth = typeof window !== 'undefined' ? window.speechSynthesis : null;

  const decodeIdiom = async () => {
    if (!inputText.trim()) {
      setDecodedText('Please enter or speak an idiom to decode.');
      return;
    }

    setLoading(true);
    setDecodedText('Decoding your idiom...');

    try {
      const prompt = `Explain the meaning of the following idiom in simple terms:\n\n"${inputText}"`;
      const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

      const result = await model.generateContent(prompt);
      const response = await result.response;
      const output = response.text();

      setDecodedText(output);
      speak(output);
    } catch (error) {
      console.error(error);
      setDecodedText('Something went wrong while decoding the idiom.');
    } finally {
      setLoading(false);
    }
  };

  const speak = (text: string) => {
    if (!synth) return;
    synth.cancel(); // Stop any existing speech
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.onend = () => setIsSpeaking(false);
    synth.speak(utterance);
    setIsSpeaking(true);
  };

  const pauseSpeech = () => {
    if (synth?.speaking && !synth?.paused) {
      synth.pause();
      setIsSpeaking(false);
    } else if (synth?.paused) {
      synth.resume();
      setIsSpeaking(true);
    }
  };

  const startListening = () => {
    const recognition = new (window as any).webkitSpeechRecognition();
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setInputText(transcript);
    };

    recognition.start();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-yellow-900 to-black text-white flex items-center justify-center p-4">
      <div className="w-full max-w-xl bg-gray-800 rounded-lg p-6 shadow-lg">
        <h1 className="text-3xl font-bold text-center mb-6">🧠 Idiom Decoder</h1>

        <textarea
          rows={4}
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="Enter or speak an idiom to decode..."
          className="w-full p-3 rounded-md bg-gray-700 text-white placeholder-gray-400 border border-gray-600"
        />

        <div className="my-4 flex flex-col sm:flex-row sm:items-center sm:gap-4">
          <button
            onClick={startListening}
            className="w-full sm:w-auto bg-yellow-600 hover:bg-yellow-700 text-white font-semibold py-2 px-4 rounded"
          >
            {isListening ? '🎙️ Listening...' : '🎤 Speak'}
          </button>

          <button
            onClick={pauseSpeech}
            className="w-full sm:w-auto bg-gray-600 hover:bg-gray-700 text-white font-semibold py-2 px-4 rounded"
          >
            {isSpeaking ? '⏸️ Pause Voice' : '▶️ Resume Voice'}
          </button>
        </div>

        <button
          onClick={decodeIdiom}
          className="w-full bg-yellow-600 hover:bg-yellow-700 text-white font-semibold py-2 px-4 rounded transition"
        >
          {loading ? 'Decoding...' : '🧠 Decode Idiom & Speak'}
        </button>

        <div className="mt-6 p-4 bg-gray-700 rounded-md text-white min-h-[150px]">
          <strong>Decoded Meaning:</strong>
          <p className="mt-2 whitespace-pre-wrap">{decodedText || 'The explanation will appear here.'}</p>
        </div>
      </div>
    </div>
  );
}
