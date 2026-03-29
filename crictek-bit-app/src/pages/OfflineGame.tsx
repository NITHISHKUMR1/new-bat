import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'

interface GameState {
  isPlaying: boolean
  isBatting: boolean
  playerScore: number
  computerScore: number
  currentOver: number
  ballsInOver: number
  wickets: number
  target: number
  gameStatus: 'waiting' | 'playing' | 'finished'
  lastShot: string | null
  computerLastShot: string | null
}

const OfflineGame: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>({
    isPlaying: false,
    isBatting: true,
    playerScore: 0,
    computerScore: 0,
    currentOver: 0,
    ballsInOver: 0,
    wickets: 0,
    target: 0,
    gameStatus: 'waiting',
    lastShot: null,
    computerLastShot: null
  })

  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium')

  const startGame = () => {
    setGameState({
      isPlaying: true,
      isBatting: true,
      playerScore: 0,
      computerScore: 0,
      currentOver: 0,
      ballsInOver: 0,
      wickets: 0,
      target: 0,
      gameStatus: 'playing',
      lastShot: null,
      computerLastShot: null
    })
  }

  const makeShot = (shot: number) => {
    if (!gameState.isPlaying || gameState.gameStatus !== 'playing') return

    // Player's turn
    const isOut = Math.random() > 0.8 // 20% chance of getting out
    let playerRuns = 0
    
    if (isOut) {
      gameState.lastShot = "OUT! 😢"
      gameState.wickets++
    } else {
      playerRuns = shot
      gameState.lastShot = `Player scored ${shot} runs! 🎯`
    }

    setGameState(prev => ({
      ...prev,
      playerScore: prev.playerScore + playerRuns,
      ballsInOver: prev.ballsInOver + 1,
      wickets: isOut ? prev.wickets + 1 : prev.wickets,
      lastShot: isOut ? "OUT! 😢" : `Player scored ${shot} runs! 🎯`
    }))

    // Check if innings is over
    setTimeout(() => {
      checkInningsOver()
    }, 1000)
  }

  const computerTurn = () => {
    if (!gameState.isPlaying) return

    const difficultyMultiplier = difficulty === 'easy' ? 0.3 : difficulty === 'medium' ? 0.5 : 0.7
    const computerShot = Math.floor(Math.random() * 6) + 1
    const computerOutChance = Math.random()

    let isComputerOut = false
    let computerRuns = 0

    if (computerOutChance < difficultyMultiplier) {
      isComputerOut = true
      gameState.computerLastShot = "Computer is OUT! 🎉"
    } else {
      computerRuns = computerShot
      gameState.computerLastShot = `Computer scored ${computerShot} runs!`
    }

    setGameState(prev => ({
      ...prev,
      computerScore: prev.computerScore + computerRuns,
      ballsInOver: prev.ballsInOver + 1,
      computerLastShot: isComputerOut ? "Computer is OUT! 🎉" : `Computer scored ${computerShot} runs!`
    }))

    // Check if computer innings is over
    setTimeout(() => {
      checkComputerInningsOver(isComputerOut)
    }, 1000)
  }

  const checkInningsOver = () => {
    if (gameState.ballsInOver >= 6 || gameState.wickets >= 3) {
      // First innings over, set target and switch to computer batting
      const target = gameState.playerScore + 1
      setGameState(prev => ({
        ...prev,
        isBatting: false,
        target: target,
        ballsInOver: 0,
        currentOver: 0,
        lastShot: `Target set: ${target} runs!`
      }))

      // Computer starts batting
      setTimeout(() => {
        computerTurn()
      }, 2000)
    } else {
      // Continue player's innings
      setGameState(prev => ({
        ...prev,
        ballsInOver: prev.ballsInOver + 1
      }))
    }
  }

  const checkComputerInningsOver = (isOut: boolean) => {
    if (gameState.ballsInOver >= 6 || isOut || gameState.computerScore >= gameState.target) {
      // Game over
      let result = ''
      if (gameState.computerScore >= gameState.target) {
        result = 'Computer wins! 🏆'
      } else if (gameState.computerScore < gameState.target) {
        result = 'You win! 🎉'
      } else {
        result = "It's a tie! 🤝"
      }

      setGameState(prev => ({
        ...prev,
        gameStatus: 'finished',
        lastShot: result
      }))
    } else {
      // Continue computer's innings
      setTimeout(() => {
        computerTurn()
      }, 1000)
    }
  }

  const resetGame = () => {
    setGameState({
      isPlaying: false,
      isBatting: true,
      playerScore: 0,
      computerScore: 0,
      currentOver: 0,
      ballsInOver: 0,
      wickets: 0,
      target: 0,
      gameStatus: 'waiting',
      lastShot: null,
      computerLastShot: null
    })
  }

  return (
    <div className="content">
      <h1 className="page-title">Offline Cricket Game</h1>
      
      {!gameState.isPlaying ? (
        <div className="container" style={{ textAlign: 'center' }}>
          <h2>Choose Difficulty</h2>
          <div style={{ marginBottom: '2rem' }}>
            <label>
              <input
                type="radio"
                value="easy"
                checked={difficulty === 'easy'}
                onChange={(e) => setDifficulty(e.target.value as 'easy' | 'medium' | 'hard')}
              />
              Easy
            </label>
            <label style={{ marginLeft: '2rem' }}>
              <input
                type="radio"
                value="medium"
                checked={difficulty === 'medium'}
                onChange={(e) => setDifficulty(e.target.value as 'easy' | 'medium' | 'hard')}
              />
              Medium
            </label>
            <label style={{ marginLeft: '2rem' }}>
              <input
                type="radio"
                value="hard"
                checked={difficulty === 'hard'}
                onChange={(e) => setDifficulty(e.target.value as 'easy' | 'medium' | 'hard')}
              />
              Hard
            </label>
          </div>
          <button className="btn" onClick={startGame}>
            Start Game
          </button>
          <div style={{ marginTop: '2rem' }}>
            <Link to="/" className="btn btn-secondary">
              Back to Home
            </Link>
          </div>
        </div>
      ) : (
        <div className="container">
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2rem' }}>
            <div>
              <h3>Player: {gameState.playerScore}/{gameState.wickets}</h3>
              <p>Target: {gameState.target}</p>
            </div>
            <div>
              <h3>Computer: {gameState.computerScore}</h3>
              <p>Over: {gameState.currentOver}.{gameState.ballsInOver}</p>
            </div>
          </div>

          {gameState.lastShot && (
            <div style={{ 
              textAlign: 'center', 
              padding: '1rem', 
              background: 'rgba(255,255,255,0.1)', 
              borderRadius: '10px',
              marginBottom: '2rem'
            }}>
              <h4>{gameState.lastShot}</h4>
            </div>
          )}

          {gameState.gameStatus === 'playing' && gameState.isBatting && (
            <div className="grid">
              <div className="card">
                <h3>Your Turn to Bat</h3>
                <p>Click a shot to play!</p>
                <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', marginTop: '2rem' }}>
                  {[1, 2, 3, 4, 6].map(shot => (
                    <button key={shot} className="btn" onClick={() => makeShot(shot)}>
                      {shot} Runs
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {gameState.gameStatus === 'finished' && (
            <div className="grid">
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
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default OfflineGame