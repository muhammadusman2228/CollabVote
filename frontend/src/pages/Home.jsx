import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { boardService } from '../services/api.js';
import OceanBackground from '../components/OceanBackground.jsx';

function Home() {
  const [title, setTitle] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  
  // Ref for the 3D card tilt effect
  const cardRef = useRef(null);
  const [transformStyle, setTransformStyle] = useState('perspective(1000px) rotateX(0deg) rotateY(0deg)');
  const [glareStyle, setGlareStyle] = useState({ opacity: 0, x: 0, y: 0 });

  // 3D Card Hover Handler
  const handleMouseMove = (e) => {
    const card = cardRef.current;
    if (!card) return;

    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left; // Mouse x relative to card
    const y = e.clientY - rect.top;  // Mouse y relative to card
    
    const xc = rect.width / 2;
    const yc = rect.height / 2;
    
    // Max rotation 12 degrees
    const rotateX = -((y - yc) / yc) * 12;
    const rotateY = ((x - xc) / xc) * 12;

    setTransformStyle(`perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) scale(1.02)`);
    setGlareStyle({
      opacity: 0.15,
      x: `${(x / rect.width) * 100}%`,
      y: `${(y / rect.height) * 100}%`,
    });
  };

  const handleMouseLeave = () => {
    // Reset card position smoothly
    setTransformStyle('perspective(1000px) rotateX(0deg) rotateY(0deg) scale(1)');
    setGlareStyle({ opacity: 0, x: 0, y: 0 });
  };

  const handleCreateBoard = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    setLoading(true);
    setError('');

    try {
      const newBoard = await boardService.createBoard(title);
      navigate(`/board/${newBoard._id}`);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create board. Make sure backend is running!');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col justify-center items-center px-4 relative overflow-hidden select-none">
      {/* 🌊 Realistic Animated Ocean Canvas in Background */}
      <OceanBackground />

      {/* Radial overlay to dim the ocean background slightly and highlight the card */}
      <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-slate-950/20 via-slate-950/70 to-slate-950 pointer-events-none z-0"></div>

      {/* Main Glassmorphism 3D Hover Card */}
      <div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{ 
          transform: transformStyle,
          transition: 'transform 0.15s ease-out, border-color 0.3s ease, box-shadow 0.3s ease'
        }}
        className="max-w-md w-full bg-slate-900/35 backdrop-blur-3xl border border-slate-800/80 p-9 rounded-[32px] shadow-[0_0_50px_-12px_rgba(56,189,248,0.15)] relative z-10 hover:border-blue-500/40 hover:shadow-[0_0_60px_-10px_rgba(56,189,248,0.25)] duration-300 transform-gpu cursor-default overflow-hidden"
      >
        {/* Shiny card glare sweep reflecting the mouse */}
        <div 
          className="absolute inset-0 pointer-events-none z-20 transition-opacity duration-300"
          style={{
            opacity: glareStyle.opacity,
            background: `radial-gradient(circle 180px at ${glareStyle.x} ${glareStyle.y}, rgba(56, 189, 248, 0.3), transparent 80%)`
          }}
        />

        {/* Card Header */}
        <div className="text-center mb-8 relative z-10">
          <div className="inline-flex items-center space-x-2 bg-gradient-to-r from-blue-500/10 to-indigo-500/10 text-blue-400 border border-blue-500/20 text-xs px-3.5 py-1.5 rounded-full font-bold uppercase tracking-wider mb-4">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-ping" />
            <span>CollabVote v1.0</span>
          </div>
          
          <h1 className="text-5xl font-black tracking-tight leading-none">
            <span className="bg-gradient-to-r from-blue-400 via-sky-400 to-indigo-400 bg-clip-text text-transparent">
              CollabVote
            </span>
          </h1>
          <p className="text-slate-400 mt-4 text-sm leading-relaxed max-w-[270px] mx-auto font-medium">
            Plan, reflect, and vote with your team. A real-time retrospective workspace.
          </p>
        </div>

        {/* Input Form */}
        <form onSubmit={handleCreateBoard} className="space-y-6 relative z-10">
          <div className="space-y-2">
            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest pl-1">
              Retrospective Board Title
            </label>
            <input
              type="text"
              placeholder="e.g., Sprint 2 Retrospective"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              disabled={loading}
              className="w-full px-5 py-4 bg-slate-950/70 border border-slate-800/80 rounded-2xl text-white placeholder-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500/80 hover:border-slate-700/60 transition-all font-semibold text-sm shadow-inner"
            />
          </div>

          {error && (
            <div className="p-3.5 bg-red-950/45 border border-red-900/30 text-red-400 text-xs rounded-xl font-bold transition-all animate-shake">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading || !title.trim()}
            className="w-full py-4.5 px-4 bg-gradient-to-r from-blue-600 via-sky-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold rounded-2xl shadow-xl shadow-blue-500/10 focus:outline-none transition-all disabled:opacity-30 disabled:pointer-events-none hover:scale-[1.01] active:scale-[0.99] duration-200 tracking-wide text-sm relative overflow-hidden group"
          >
            {loading ? 'Creating Workspace...' : 'Create Board'}
          </button>
        </form>
      </div>
    </div>
  );
}

export default Home;