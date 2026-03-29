import React, { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import io, { Socket } from 'socket.io-client'

interface Player {
  id: string
  name: string
  score: number
  wickets: number
  isPlaying: boolean
}

interface GameState {
  gameId: string
  players: Player[]
  currentPlayerId: string
  isPlaying: boolean
  isBatting: boolean
  playerScore: number
  opponentScore: number
  currentOver: number
  ballsInOver: number
  wickets: number
  target: number
  gameStatus: 'waiting' | 'playing' | 'finished'
  lastShot: string | null
  chatMessages: { player: string; message: string; timestamp: Date }[]
}

const OnlineGame: React.FC = () => {
  const [socket, setSocket] = useState<Socket | null>(null)
  const [gameState, setGameState] = useState<GameState | null>(null)
  const [playerName, setPlayerName] = useState('')
  const [roomId, setRoomId] = useState('')
  const [message, setMessage] = useState('')
  const [isConnected, setIsConnected] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    // Connect to Socket.IO server
    const newSocket = io('http://localhost:3001')
    setSocket(newSocket)

    newSocket.on('connect', () => {
      setIsConnected(true)
      console.log('Connected to server')
    })

    newSocket.on('gameState', (state: GameState) => {
      setGameState(state)
    })

    newSocket.on('gameUpdate', (update: any) => {
      console.log('Game update:', update)
    })

    newSocket.on('chatMessage', (msg: { player: string; message: string; timestamp: Date }) => {
      if (gameState) {
        setGameState(prev => prev ? {
          ...prev,
          chatMessages: [...prev.chatMessages, msg]
        } : null)
      }
    })

    newSocket.on('disconnect', () => {
      setIsConnected(false)
      console.log('Disconnected from server')
    })

    return () => {
      newSocket.close()
    }
  }, [])

  useEffect(() => {
    // Scroll to bottom of chat
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' })
    }
  }, [gameState?.chatMessages])

  const createRoom = () => {
    if (!playerName.trim()) {
      alert('Please enter your name')
      return
    }
    
    const newRoomId = Math.random().toString(36).substr(2, 9)
    setRoomId(newRoomId)
    
    if (socket) {
      socket.emit('createRoom', { roomId: newRoomId, playerName })
    }
  }

  const joinRoom = () => {
    if (!playerName.trim() || !roomId.trim()) {
      alert('Please enter your name and room ID')
      return
    }
    
    if (socket) {
      socket.emit('joinRoom', { roomId, playerName })
    }
  }

  const startGame = () => {
    if (socket && gameState) {
      socket.emit('startGame', { gameId: gameState.gameId })
    }
  }

  const makeShot = (shot: number) => {
    if (socket && gameState && gameState.isPlaying && gameState.gameStatus === 'playing') {
      socket.emit('playerShot', { 
        gameId: gameState.gameId, 
        playerId: gameState.currentPlayerId, 
        shot 
      })
    }
  }

  const sendMessage = () => {
    if (message.trim() && socket && gameState) {
      socket.emit('chatMessage', { 
        gameId: gameState.gameId, 
        message: message.trim() 
      })
      setMessage('')
    }
  }

  const resetGame = () => {
    if (socket && gameState) {
      socket.emit('resetGame', { gameId: gameState.gameId })
    }
  }

  return (
    <div className="content">
      <h1 className="page-title">Online Multiplayer Cricket</h1>
      
      {!gameState ? (
        <div className="container">
          <div style={{ marginBottom: '2rem' }}>
            <h3>Connect to Play with Friends</h3>
            <p>Share the room ID with your friends to play together!</p>
          </div>

          <div style={{ marginBottom: '2rem' }}>
            <input
              type="text"
              placeholder="Enter your name"
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              style={{
                width: '100%',
                padding: '1rem',
                borderRadius: '8px',
                border: '1px solid #ccc',
                marginBottom: '1rem'
              }}
            />
          </div>

          <div className="grid">
            <div className="card">
              <h3>Create Room</h3>
              <p>Start a new game and share the room ID</p>
              <button className="btn" onClick={createRoom}>
                Create Room
              </button>
              {roomId && (
                <div style={{ marginTop: '1rem', padding: '1rem', background: '#f0f0f0', borderRadius: '8px' }}>
                  <strong>Room ID:</strong> {roomId}
                  <p style={{ fontSize: '0.8rem', color: '#666', marginTop: '0.5rem' }}>
                    Share this ID with your friends to join your game
                  </p>
                </div>
              )}
            </div>

            <div className="card">
              <h3>Join Room</h3>
              <p>Join an existing game with room ID</p>
              <input
                type="text"
                placeholder="Enter room ID"
                value={roomId}
                onChange={(e) => setRoomId(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.5rem',
                  borderRadius: '4px',
                  border: '1px solid #ccc',
                  marginBottom: '1rem'
                }}
              />
              <button className="btn btn-secondary" onClick={joinRoom}>
                Join Room
              </button>
            </div>
          </div>

          <div style={{ marginTop: '2rem', textAlign: 'center' }}>
            <Link to="/" className="btn btn-tertiary">
              Back to Home
            </Link>
          </div>
        </div>
      ) : (
        <div className="container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
            <div>
              <h3>Room: {gameState.gameId}</h3>
              <p>Status: {isConnected ? 'Connected' : 'Disconnected'}</p>
            </div>
            <div>
              <h3>Players: {gameState.players.length}/2</h3>
              {gameState.players.map(player => (
                <div key={player.id} style={{ marginBottom: '0.5rem' }}>
                  <span>{player.name}: {player.score}/{player.wickets}</span>
                </div>
              ))}
            </div>
          </div>

          {gameState.gameStatus === 'waiting' && (
            <div className="card">
              <h3>Waiting for Players</h3>
              <p>Share this room ID with your friends: <strong>{gameState.gameId}</strong></p>
              <button className="btn" onClick={startGame} disabled={gameState.players.length < 2}>
                Start Game
              </button>
            </div>
          )}

          {gameState.gameStatus === 'playing' && (
            <div className="grid">
              <div className="card">
                <h3>Game Status</h3>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <div>
                    <p>Player: {gameState.playerScore}/{gameState.wickets}</p>
                    <p>Opponent: {gameState.opponentScore}</p>
                  </div>
                  <div>
                    <p>Over: {gameState.currentOver}.{gameState.ballsInOver}</p>
                    <p>Target: {gameState.target}</p>
                  </div>
                </div>
                
                {gameState.lastShot && (
                  <div style={{ marginTop: '1rem', padding: '1rem', background: 'rgba(255,255,255,0.1)', borderRadius: '8px' }}>
                    <h4>{gameState.lastShot}</h4>
                  </div>
                )}

                {gameState.isPlaying && (
                  <div style={{ marginTop: '2rem' }}>
                    <h4>Your Turn!</h4>
                    <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', marginTop: '1rem' }}>
                      {[1, 2, 3, 4, 6].map(shot => (
                        <button key={shot} className="btn" onClick={() => makeShot(shot)}>
                          {shot} Runs
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="card">
                <h3>Chat</h3>
                <div style={{ 
                  height: '200px', 
                  overflowY: 'auto', 
                  border: '1px solid #ccc', 
                  borderRadius: '8px', 
                  padding: '1rem',
                  marginBottom: '1rem'
                }}>
                  {gameState.chatMessages.map((msg, index) => (
                    <div key={index} style={{ marginBottom: '0.5rem', fontSize: '0.9rem' }}>
                      <strong>{msg.player}</strong> 
                      <span style={{ color: '#666', marginLeft: '0.5rem' }}>
                        {new Date(msg.timestamp).toLocaleTimeString()}
                      </span>
                      <br />
                      {msg.message}
                    </div>
                  ))}
                  <div ref={messagesEndRef} />
                </div>
                <div style={{ display: 'flex', gap: '1rem' }}>
                  <input
                    type="text"
                    placeholder="Type a message..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                    style={{
                      flex: 1,
                      padding: '0.5rem',
                      borderRadius: '4px',
                      border: '1px solid #ccc'
                    }}
                  />
                  <button className="btn" onClick={sendMessage}>
                    Send
                  </button>
                </div>
              </div>
            </div>
          )}

          {gameState.gameStatus === 'finished' && (
            <div className="card">
              <h3>Game Over!</h3>
              <p>{gameState.lastShot}</p>
              <div style={{ marginTop: '2rem' }}>
                <button className="btn" onClick={resetGame}>
                  Play Again
                </button>
                <Link to="/" style={{ marginLeft: '1rem' }} className="btn btn-secondary">
                  Back to Home
                </Link>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default OnlineGame