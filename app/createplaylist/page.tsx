'use client';

import { useState } from 'react';
import { GoogleGenerativeAI } from '@google/generative-ai';

export default function MoodPlaylistGenerator() {
  const [mood, setMood] = useState('');
  const [playlist, setPlaylist] = useState('');
  const [loading, setLoading] = useState(false);

  const API_KEY = process.env.NEXT_PUBLIC_GEMINI_API_KEY || '';
  const genAI = new GoogleGenerativeAI(API_KEY);

  const generatePlaylist = async () => {
    if (!mood.trim()) {
      setPlaylist('Please enter your mood.');
      return;
    }

    setLoading(true);
    setPlaylist('Generating playlist based on your mood...');

    try {
      const prompt = `Generate a fun playlist with 5 songs based on the mood: "${mood}". For each song, give the title and the artist. Also include a YouTube link for each song if available.`;

      const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

      const result = await model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();

      setPlaylist(text);
    } catch (error) {
      console.error(error);
      setPlaylist('Something went wrong while generating the playlist.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 to-black text-white flex flex-col items-center justify-center p-6">
      <h1 className="text-3xl font-bold mb-6">🎵 Mood-Based Playlist Generator</h1>

      <input
        type="text"
        value={mood}
        onChange={(e) => setMood(e.target.value)}
        placeholder="Enter your current mood (e.g., happy, relaxed, sad)"
        className="w-full max-w-md p-3 rounded-md text-black placeholder-gray-500 mb-4"
      />

      <button
        onClick={generatePlaylist}
        disabled={loading}
        className="bg-purple-600 hover:bg-purple-700 text-white font-semibold py-2 px-6 rounded transition"
      >
        {loading ? 'Generating...' : '🎧 Generate Playlist'}
      </button>

      <div className="mt-6 w-full max-w-2xl bg-gray-800 p-4 rounded-lg whitespace-pre-wrap">
        <strong>Playlist:</strong>
        <p className="mt-2">{playlist || 'Your songs will appear here.'}</p>
      </div>
    </div>
  );
}
