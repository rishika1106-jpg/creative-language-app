import Image from "next/image";
import "./css/style.css";


export default function Home() {
  return (
    <>
    <div className="page-wrapper">
      <div className="content">
      <h1 className="main-heading"> 🪐 Welcome to Galactic Language Station!</h1>
      <p>Select your mission:</p>

      <div className="card-container">
        <div className="dropdown">
    <div className="dropdown-button">Immigrant / Tourist 
      <div className="disappear">Your smart assistant for travel, translation, and local support.</div>
    </div>
    <div className="dropdown-content">
      <a href="/languagetranslator" className="card">🎭 Language Translator</a>
      <a href="/documenttranslator" className="card">📝 Text Summarizer</a>
      <a href="/phototext" className="card"> 🖼️ Photo to Text Translator</a>
    </div>
  </div>
        <div className="dropdown">
    <div className="dropdown-button">Mental Support
      <div className="disappear">AI-powered support that helps you feel a little lighter.</div>
    </div>
    <div className="dropdown-content">
      <a href="/createplaylist" className="card"> 🎶 Tune Your Mood</a>
      <a href="/planningday" className="card"> 🗓️ Plan Your Day</a>
    </div>
  </div>
          <div className="dropdown">
    <div className="dropdown-button">Creativity
      <div className="disappear">Your unique vision brought to life with the power of language.</div>
    </div>
    <div className="dropdown-content">
      <a href="/styletransformer" className="card">🎭 Style Transformer</a>
      <a href="/poemgenerator" className="card">🌌 Poem Generator</a>
      <a href="/idiomdecoder" className="card">🔍 Idiom Decoder</a>
      </div>
      </div>
    </div>
  </div>
    
    <footer>🚀 CodeZilla 2025</footer>
  </div>

    
    </>
  );
} 