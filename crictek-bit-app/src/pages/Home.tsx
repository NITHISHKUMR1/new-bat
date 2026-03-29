import React from 'react'
import { Link } from 'react-router-dom'

const Home: React.FC = () => {
  return (
    <div className="content">
      <h1 className="page-title">Welcome to CricTek Bit</h1>
      <p className="subtitle" style={{ textAlign: 'center', color: 'rgba(255,255,255,0.8)', marginBottom: '3rem' }}>
        Experience the thrill of cricket in the digital world
      </p>
      
      <div className="grid">
        <div className="card">
          <h3>🏏 Home</h3>
          <p>
            Welcome to CricTek Bit, your ultimate cricket gaming experience. 
            Choose between offline and online modes to start your cricket journey.
          </p>
          <div style={{ marginTop: '2rem' }}>
            <h4>Features:</h4>
            <ul style={{ textAlign: 'left', marginTop: '1rem' }}>
              <li>Realistic cricket gameplay</li>
              <li>Offline mode for solo play</li>
              <li>Online multiplayer with friends</li>
              <li>Leaderboards and achievements</li>
              <li>Customizable teams</li>
            </ul>
          </div>
        </div>

        <div className="card">
          <h3>🎮 Quick Start</h3>
          <p>
            Ready to play? Choose your mode and get started in seconds!
          </p>
          <div style={{ marginTop: '2rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <Link to="/offline" className="btn">
              Play Offline
            </Link>
            <Link to="/online" className="btn btn-secondary">
              Play Online
            </Link>
          </div>
        </div>

        <div className="card">
          <h3>📱 Game Controls</h3>
          <p>
            Easy to learn, challenging to master. Perfect your timing and strategy.
          </p>
          <div style={{ marginTop: '2rem' }}>
            <div style={{ marginBottom: '1rem', textAlign: 'left' }}>
              <strong>Offline Mode:</strong>
              <ul style={{ marginTop: '0.5rem' }}>
                <li>Click to bat/bowl</li>
                <li>Timing-based gameplay</li>
                <li>AI opponents</li>
              </ul>
            </div>
            <div style={{ textAlign: 'left' }}>
              <strong>Online Mode:</strong>
              <ul style={{ marginTop: '0.5rem' }}>
                <li>Real-time multiplayer</li>
                <li>Chat with friends</li>
                <li>Match statistics</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      <div style={{ marginTop: '3rem', textAlign: 'center' }}>
        <p style={{ color: 'rgba(255,255,255,0.6)' }}>
          Join thousands of players worldwide. Download now and start your cricket journey!
        </p>
      </div>
    </div>
  )
}

export default Home