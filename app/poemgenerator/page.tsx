'use client';

import { useState } from 'react';
import { GoogleGenerativeAI } from '@google/generative-ai';

export default function PoemGenerator() {
  const [topic, setTopic] = useState('');
  const [tone, setTone] = useState('romantic');
  const [genre, setGenre] = useState('free-verse');
  const [poem, setPoem] = useState('');
  const [loading, setLoading] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isListening, setIsListening] = useState(false);

  const API_KEY = process.env.NEXT_PUBLIC_GEMINI_API_KEY || '';
  const genAI = new GoogleGenerativeAI(API_KEY);

  const synth = typeof window !== 'undefined' ? window.speechSynthesis : null;

  const generatePoem = async () => {
    if (!topic.trim()) {
      setPoem('Please enter or speak a topic.');
      return;
    }

    setLoading(true);
    setPoem('Generating your poem...');

    try {
      const prompt = `Write a ${tone} poem in ${genre} style on the topic: "${topic}". Make it vivid, creative, and emotionally engaging.`;
      const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

      const result = await model.generateContent(prompt);
      const response = await result.response;
      const generatedPoem = response.text();

      setPoem(generatedPoem);
      speak(generatedPoem);
    } catch (error) {
      console.error(error);
      setPoem('Something went wrong while generating the poem.');
    } finally {
      setLoading(false);
    }
  };

  const speak = (text: string) => {
    if (!synth) return;
    synth.cancel(); // clear any previous speech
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
      setTopic(transcript);
    };

    recognition.start();
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-purple-900 to-black text-white flex items-center justify-center p-4">
      <div className="w-full max-w-xl bg-gray-800 rounded-lg p-6 shadow-lg">
        <h1 className="text-3xl font-bold text-center mb-6">🪄 Poem Generator</h1>

        <textarea
          rows={5}
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          placeholder="Enter or speak a topic for your poem..."
          className="w-full p-3 rounded-md bg-gray-700 text-white placeholder-gray-400 border border-gray-600"
        />

        <div className="my-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <select
            value={tone}
            onChange={(e) => setTone(e.target.value)}
            className="w-full sm:w-1/2 p-2 rounded-md bg-gray-700 text-white border border-gray-600"
          >
            <option value="romantic">Romantic</option>
            <option value="sad">Sad</option>
            <option value="motivational">Motivational</option>
            <option value="mystical">Mystical</option>
            <option value="humorous">Humorous</option>
          </select>

          <select
            value={genre}
            onChange={(e) => setGenre(e.target.value)}
            className="w-full sm:w-1/2 p-2 rounded-md bg-gray-700 text-white border border-gray-600"
          >
            <option value="free-verse">Free Verse</option>
            <option value="haiku">Haiku</option>
            <option value="limerick">Limerick</option>
            <option value="rhyming">Rhyming</option>
            <option value="narrative">Narrative</option>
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
          onClick={generatePoem}
          className="w-full bg-pink-600 hover:bg-pink-700 text-white font-semibold py-2 px-4 rounded transition"
        >
          {loading ? 'Generating...' : '✨ Generate Poem & Read Aloud'}
        </button>

        <div className="mt-6 p-4 bg-gray-700 rounded-md text-white min-h-[150px]">
          <strong>Your Poem:</strong>
          <p className="mt-2 whitespace-pre-wrap">{poem || 'The poem will appear here.'}</p>
        </div>
      </div>
    </div>
  );
}
