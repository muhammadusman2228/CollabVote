import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Home from './pages/Home.jsx';
import Board from './pages/Board.jsx'; // Import the real Board page

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/board/:boardId" element={<Board />} />
    </Routes>
  );
}

export default App;