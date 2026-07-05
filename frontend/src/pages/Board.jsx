import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSocket } from '../context/SocketContext.jsx';
import { boardService } from '../services/api.js';
import { Trash2, ThumbsUp, Plus, X, ArrowLeft } from 'lucide-react';
import OceanBackground from '../components/OceanBackground.jsx'; // Import the ocean background animation

function Board() {
  const { boardId } = useParams();
  const navigate = useNavigate();
  const { socket, voterId, connected } = useSocket();

  const [boardTitle, setBoardTitle] = useState('Loading Board...');
  const [cards, setCards] = useState([]);
  const [error, setError] = useState('');

  // Local state to manage which column is currently showing the "Add Card" input box
  const [activeInputColumn, setActiveInputColumn] = useState(null);
  const [newCardText, setNewCardText] = useState('');
  const [username, setUsername] = useState(localStorage.getItem('username') || '');


  // 1. Fetch Board Details & Setup Socket Listeners
  useEffect(() => {
    // A. Verify the board exists via HTTP API first
    const fetchBoard = async () => {
      try {
        const board = await boardService.getBoard(boardId);
        setBoardTitle(board.title);
      } catch (err) {
        setError('Board not found in database.');
        navigate('/');
      }
    };
    fetchBoard();

    if (!socket) return;

    // B. Tell the server we want to join this board's room
    socket.emit('join-board', { boardId });

    // C. Listen for WebSocket updates from the server
    socket.on('initial-cards', (fetchedCards) => {
      setCards(fetchedCards);
    });

    socket.on('card-created', (newCard) => {
      setCards((prev) => [...prev, newCard]);
    });

    socket.on('card-updated', (updatedCard) => {
      setCards((prev) => prev.map((c) => (c._id === updatedCard._id ? updatedCard : c)));
    });

    socket.on('card-deleted', ({ cardId }) => {
      setCards((prev) => prev.filter((c) => c._id !== cardId));
    });

    socket.on('card-voted', (updatedCard) => {
      setCards((prev) => prev.map((c) => (c._id === updatedCard._id ? updatedCard : c)));
    });

    socket.on('card-moved', (movedCard) => {
      setCards((prev) => prev.map((c) => (c._id === movedCard._id ? movedCard : c)));
    });

    // D. Clean up socket listeners on component unmount
    return () => {
      socket.off('initial-cards');
      socket.off('card-created');
      socket.off('card-updated');
      socket.off('card-deleted');
      socket.off('card-voted');
      socket.off('card-moved');
    };
  }, [boardId, socket, navigate]);

  // 2. Handlers for Actions
  const handleAddCard = (columnId) => {
    if (!newCardText.trim()) return;

    // Emit event to server. The server will calculate the position and save it
    socket.emit('card-create', {
      boardId,
      columnId,
      content: newCardText,
      authorName: username.trim() || 'Anonymous', // Dynamic author name
    });

    setNewCardText('');
    // We do NOT close the input column here, allowing users to add many cards continuously!
  };

  const handleDeleteCard = (cardId) => {
    socket.emit('card-delete', { boardId, cardId });
  };

  const handleVoteCard = (cardId) => {
    socket.emit('card-vote', { boardId, cardId, voterId });
  };

  // 3. HTML5 Drag and Drop Functions
  const handleDragStart = (e, cardId) => {
    e.dataTransfer.setData('text/plain', cardId);
  };

  const handleDragOver = (e) => {
    // By default, browsers prevent dropping items. We must preventDefault to allow dropping!
    e.preventDefault();
  };

  const handleDrop = (e, targetColumnId) => {
    e.preventDefault();
    const cardId = e.dataTransfer.getData('text/plain');

    // Calculate position: put it at the bottom of the target column
    const targetColumnCards = cards.filter((c) => c.columnId === targetColumnId);
    const newPosition = targetColumnCards.length;

    // Tell the server to move the card
    socket.emit('card-move', {
      boardId,
      cardId,
      columnId: targetColumnId,
      position: newPosition,
    });
  };

  // Define our three agile retro columns
  const columns = [
    { id: 'well', title: 'What Went Well', color: 'border-emerald-500/30 text-emerald-400 bg-emerald-500/5' },
    { id: 'improve', title: 'What Can Be Improved', color: 'border-amber-500/30 text-amber-400 bg-amber-500/5' },
    { id: 'action', title: 'Action Items', color: 'border-indigo-500/30 text-indigo-400 bg-indigo-500/5' },
  ];

  if (error) {
    return <div className="text-white text-center mt-20">{error}</div>;
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col relative overflow-hidden">
      {/* 🌊 Canvas Ocean Animation in Background */}
      <OceanBackground />

      {/* Decorative radial gradients over the canvas */}
      <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-blue-900/10 via-slate-950/40 to-slate-950 pointer-events-none z-0"></div>

      {/* Header */}
      <header className="border-b border-slate-900 bg-slate-950/80 backdrop-blur-md px-6 py-4 flex items-center justify-between sticky top-0 z-20 relative">
        <div className="flex items-center space-x-4">
          <button
            onClick={() => navigate('/')}
            className="p-2 hover:bg-slate-900 rounded-lg text-slate-400 hover:text-white transition-all"
          >
            <ArrowLeft size={20} />
          </button>
          <h1 className="text-xl font-bold text-slate-100">{boardTitle}</h1>
        </div>

        {/* Username Input & Connection Status Indicator */}
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <span className="text-xs text-slate-400 font-medium">Your Name:</span>
            <input
              type="text"
              placeholder="Anonymous"
              value={username}
              onChange={(e) => {
                setUsername(e.target.value);
                localStorage.setItem('username', e.target.value);
              }}
              className="bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1 text-xs text-white focus:outline-none focus:ring-1 focus:ring-blue-500 w-28 placeholder-slate-600 transition-all"
            />
          </div>

          <div className="flex items-center space-x-2 bg-slate-900 px-3 py-1.5 rounded-full border border-slate-800">
            <span className={`w-2.5 h-2.5 rounded-full ${connected ? 'bg-emerald-500' : 'bg-red-500'}`} />
            <span className="text-xs text-slate-400 font-medium">
              {connected ? 'Sync Connected' : 'Offline'}
            </span>
          </div>
        </div>
      </header>

      {/* Retro Board Columns Container */}
      <main className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-6 p-6 overflow-y-auto">
        {columns.map((col) => {
          const colCards = cards.filter((card) => card.columnId === col.id);

          return (
            <div
              key={col.id}
              onDragOver={handleDragOver}
              onDrop={(e) => handleDrop(e, col.id)}
              className={`flex flex-col border rounded-2xl p-4 min-h-[500px] md:min-h-0 ${col.color}`}
            >
              {/* Column Header */}
              <div className="flex items-center justify-between mb-4 border-b border-slate-900 pb-3">
                <div className="flex items-center space-x-2">
                  <h2 className="font-bold text-lg">{col.title}</h2>
                  <span className="bg-slate-900 border border-slate-800 text-xs px-2 py-0.5 rounded-full">
                    {colCards.length}
                  </span>
                </div>
                
                {/* Inline Add Card Toggle */}
                <button
                  onClick={() => {
                    setActiveInputColumn(col.id);
                    setNewCardText('');
                  }}
                  className="p-1 hover:bg-slate-900 rounded-md text-slate-400 hover:text-white transition-all"
                >
                  <Plus size={18} />
                </button>
              </div>

              {/* Add Card Input Box */}
              {activeInputColumn === col.id && (
                <div className="bg-slate-900 border border-slate-800 p-3 rounded-xl mb-4 space-y-3">
                  <textarea
                    rows="3"
                    placeholder="Type your feedback..."
                    value={newCardText}
                    onChange={(e) => setNewCardText(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-sm text-white placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                  <div className="flex items-center justify-end space-x-2">
                    <button
                      onClick={() => setActiveInputColumn(null)}
                      className="px-3 py-1.5 text-xs text-slate-400 hover:text-white transition-all"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={() => handleAddCard(col.id)}
                      className="px-3 py-1.5 text-xs bg-blue-600 hover:bg-blue-500 text-white rounded-md transition-all font-medium"
                    >
                      Add Card
                    </button>
                  </div>
                </div>
              )}

              {/* Cards List */}
              <div className="flex-1 space-y-3 overflow-y-auto">
                {colCards.map((card) => {
                  const hasUserVoted = card.votedBy?.includes(voterId);

                  return (
                    <div
                      key={card._id}
                      draggable={true}
                      onDragStart={(e) => handleDragStart(e, card._id)}
                      className="bg-slate-900/40 backdrop-blur-sm border border-slate-900 hover:border-slate-800/80 p-4 rounded-xl shadow-sm cursor-grab active:cursor-grabbing hover:shadow-md transition-all space-y-3 group"
                    >
                      <p className="text-sm text-slate-200 break-words font-medium leading-relaxed">
                        {card.content}
                      </p>

                      <div className="flex items-center justify-between border-t border-slate-950 pt-3 text-xs text-slate-500">
                        {/* Left Side: Vote Button & Author Badge */}
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => handleVoteCard(card._id)}
                            className={`flex items-center space-x-1.5 px-2 py-1 rounded-md transition-all ${
                              hasUserVoted
                                ? 'bg-blue-600/10 text-blue-400 border border-blue-500/20'
                                : 'hover:bg-slate-900 hover:text-slate-300'
                            }`}
                          >
                            <ThumbsUp size={13} className={hasUserVoted ? 'fill-blue-500/20' : ''} />
                            <span className="font-semibold">{card.votesCount || 0}</span>
                          </button>

                          {/* Author Badge */}
                          <span className="text-[10px] bg-slate-950 px-2 py-0.5 rounded-full border border-slate-800/40 text-slate-400 font-medium max-w-[80px] truncate" title={card.authorName}>
                            {card.authorName}
                          </span>
                        </div>

                        {/* Action buttons (Delete) */}
                        <button
                          onClick={() => handleDeleteCard(card._id)}
                          className="opacity-0 group-hover:opacity-100 p-1 hover:bg-red-950/30 hover:text-red-400 rounded-md transition-all"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </main>
    </div>
  );
}

export default Board;