'use client';

import { useState } from 'react';
import { GoogleGenerativeAI } from '@google/generative-ai';

export default function StyleTransformer() {
  const [inputText, setInputText] = useState('');
  const [tone, setTone] = useState('formal');
  const [style, setStyle] = useState('shakespearean');
  const [transformedText, setTransformedText] = useState('');
  const [loading, setLoading] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isListening, setIsListening] = useState(false);

  const API_KEY = process.env.NEXT_PUBLIC_GEMINI_API_KEY || '';
  const genAI = new GoogleGenerativeAI(API_KEY);

  const synth = typeof window !== 'undefined' ? window.speechSynthesis : null;

  const transformText = async () => {
    if (!inputText.trim()) {
      setTransformedText('Please enter or speak a sentence to transform.');
      return;
    }

    setLoading(true);
    setTransformedText('Transforming your text...');

    try {
      const prompt = `Rewrite the following text in a ${tone} tone and ${style} writing style:\n\n"${inputText}"\n\nMake sure the meaning is preserved.`;
      const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

      const result = await model.generateContent(prompt);
      const response = await result.response;
      const output = response.text();

      setTransformedText(output);
      speak(output);
    } catch (error) {
      console.error(error);
      setTransformedText('Something went wrong while transforming the text.');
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
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 to-black text-white flex items-center justify-center p-4">
      <div className="w-full max-w-xl bg-gray-800 rounded-lg p-6 shadow-lg">
        <h1 className="text-3xl font-bold text-center mb-6">📝 Style Transformer</h1>

        <textarea
          rows={5}
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="Enter or speak a sentence to transform..."
          className="w-full p-3 rounded-md bg-gray-700 text-white placeholder-gray-400 border border-gray-600"
        />

        <div className="my-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <select
            value={tone}
            onChange={(e) => setTone(e.target.value)}
            className="w-full sm:w-1/2 p-2 rounded-md bg-gray-700 text-white border border-gray-600"
          >
            <option value="formal">Formal</option>
            <option value="casual">Casual</option>
            <option value="sarcastic">Sarcastic</option>
            <option value="playful">Playful</option>
            <option value="motivational">Motivational</option>
          </select>

          <select
            value={style}
            onChange={(e) => setStyle(e.target.value)}
            className="w-full sm:w-1/2 p-2 rounded-md bg-gray-700 text-white border border-gray-600"
          >
            <option value="shakespearean">Shakespearean</option>
            <option value="corporate">Corporate</option>
            <option value="academic">Academic</option>
            <option value="news-report">News Report</option>
            <option value="storytelling">Storytelling</option>
          </select>
        </div>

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
          onClick={transformText}
          className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 px-4 rounded transition"
        >
          {loading ? 'Transforming...' : '✨ Transform Text & Read Aloud'}
        </button>

        <div className="mt-6 p-4 bg-gray-700 rounded-md text-white min-h-[150px]">
          <strong>Transformed Output:</strong>
          <p className="mt-2 whitespace-pre-wrap">{transformedText || 'The transformed text will appear here.'}</p>
        </div>
      </div>
    </div>
  );
}
