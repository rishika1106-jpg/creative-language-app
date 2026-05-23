'use client';

import { useState } from 'react';
import { GoogleGenerativeAI } from '@google/generative-ai';

export default function MoodScheduler() {
  const [mood, setMood] = useState('');
  const [schedule, setSchedule] = useState('');
  const [loading, setLoading] = useState(false);

  const API_KEY = process.env.NEXT_PUBLIC_GEMINI_API_KEY || '';
  const genAI = new GoogleGenerativeAI(API_KEY);

  const generateSchedule = async () => {
    if (!mood.trim()) {
      setSchedule('Please enter your mood.');
      return;
    }

    setLoading(true);
    setSchedule('Generating personalized schedule...');

    try {
      const prompt = `Based on the mood "${mood}", generate a personalized and realistic daily schedule that improves productivity and mental wellness.`;

      const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
      const result = await model.generateContent(prompt);
      const response = await result.response;
      const output = response.text();

      setSchedule(output);
    } catch (error) {
      console.error(error);
      setSchedule('An error occurred. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 to-indigo-950 text-white flex items-center justify-center p-4">
      <div className="w-full max-w-xl bg-gray-800 rounded-lg p-6 shadow-lg">
        <h1 className="text-3xl font-bold text-center mb-6">🗓️ Mood-Based Scheduler</h1>

        <input
          type="text"
          value={mood}
          onChange={(e) => setMood(e.target.value)}
          placeholder="How are you feeling today? (e.g. anxious, relaxed)"
          className="w-full p-3 rounded-md bg-gray-700 text-white placeholder-gray-400 border border-gray-600 mb-4"
        />

        <button
          onClick={generateSchedule}
          className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 px-4 rounded transition"
        >
          {loading ? 'Creating Schedule...' : '📅 Generate Schedule'}
        </button>

        <div className="mt-6 p-4 bg-gray-700 rounded-md text-white whitespace-pre-wrap min-h-[200px]">
          <strong>Personalized Schedule:</strong>
          <p className="mt-2">{schedule || 'Your schedule will appear here.'}</p>
        </div>
      </div>
    </div>
  );
}
