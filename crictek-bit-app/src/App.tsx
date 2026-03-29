import React from 'react'
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom'
import Home from './pages/Home'
import OfflineGame from './pages/OfflineGame'
import OnlineGame from './pages/OnlineGame'
import './App.css'

function App() {
  return (
    <Router>
      <div className="app">
        <nav className="navbar">
          <Link to="/" className="logo">CricTek Bit</Link>
          <div className="nav-links">
            <Link to="/">Home</Link>
            <Link to="/offline">Offline</Link>
            <Link to="/online">Online</Link>
          </div>
        </nav>
        
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/offline" element={<OfflineGame />} />
          <Route path="/online" element={<OnlineGame />} />
        </Routes>
      </div>
    </Router>
  )
}

export default App