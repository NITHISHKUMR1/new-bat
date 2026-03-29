const express = require('express');
const { createServer } = require('http');
const { Server } = require('socket.io');

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: "http://localhost:5173",
    methods: ["GET", "POST"]
  }
});

// Game state management
const rooms = new Map();

// Serve static files
app.use(express.static('public'));

app.get('/', (req, res) => {
  res.sendFile(__dirname + '/index.html');
});

io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  // Create room
  socket.on('createRoom', (data) => {
    const { roomId, playerName } = data;
    
    // Create room if it doesn't exist
    if (!rooms.has(roomId)) {
      rooms.set(roomId, {
        roomId: roomId,
        players: [],
        gameState: {
          gameId: roomId,
          players: [],
          currentPlayerId: null,
          isPlaying: false,
          isBatting: true,
          playerScore: 0,
          opponentScore: 0,
          currentOver: 0,
          ballsInOver: 0,
          wickets: 0,
          target: 0,
          gameStatus: 'waiting',
          lastShot: null,
          chatMessages: []
        }
      });
    }

    const room = rooms.get(roomId);
    
    // Add player to room
    const player = {
      id: socket.id,
      name: playerName,
      score: 0,
      wickets: 0,
      isPlaying: false
    };

    room.players.push(player);
    room.gameState.players.push(player);

    socket.join(roomId);
    socket.roomId = roomId;

    // Send room info to all players in room
    io.to(roomId).emit('roomCreated', {
      roomId: roomId,
      players: room.players,
      gameState: room.gameState
    });

    socket.emit('joinedRoom', { roomId, playerName });
  });

  // Join room
  socket.on('joinRoom', (data) => {
    const { roomId, playerName } = data;
    const room = rooms.get(roomId);

    if (!room) {
      socket.emit('error', { message: 'Room not found' });
      return;
    }

    if (room.players.length >= 2) {
      socket.emit('error', { message: 'Room is full' });
      return;
    }

    const player = {
      id: socket.id,
      name: playerName,
      score: 0,
      wickets: 0,
      isPlaying: false
    };

    room.players.push(player);
    room.gameState.players.push(player);

    socket.join(roomId);
    socket.roomId = roomId;

    // Send updated room info to all players
    io.to(roomId).emit('roomUpdated', {
      roomId: roomId,
      players: room.players,
      gameState: room.gameState
    });

    socket.emit('joinedRoom', { roomId, playerName });
  });

  // Start game
  socket.on('startGame', (data) => {
    const { gameId } = data;
    const room = rooms.get(gameId);

    if (room && room.players.length === 2) {
      room.gameState.gameStatus = 'playing';
      room.gameState.isPlaying = true;
      room.gameState.currentPlayerId = room.players[0].id;
      room.gameState.lastShot = 'Game started! Player 1 to bat first.';

      // Send updated game state to all players
      io.to(gameId).emit('gameState', room.gameState);
    }
  });

  // Player shot
  socket.on('playerShot', (data) => {
    const { gameId, playerId, shot } = data;
    const room = rooms.get(gameId);

    if (room && room.gameState.gameStatus === 'playing') {
      const playerIndex = room.players.findIndex(p => p.id === playerId);
      const opponentIndex = playerIndex === 0 ? 1 : 0;

      // Simple game logic
      const isOut = Math.random() > 0.8; // 20% chance of getting out
      
      if (isOut) {
        room.gameState.lastShot = `${room.players[playerIndex].name} is OUT!`;
        room.players[playerIndex].wickets++;
        
        // Switch innings or end game
        if (room.players[playerIndex].wickets >= 3 || room.gameState.ballsInOver >= 6) {
          if (room.gameState.isBatting) {
            // First innings over, set target
            room.gameState.target = room.gameState.playerScore + 1;
            room.gameState.isBatting = false;
            room.gameState.ballsInOver = 0;
            room.gameState.currentOver = 0;
            room.gameState.lastShot = `First innings over! Target: ${room.gameState.target}`;
          } else {
            // Game over
            room.gameState.gameStatus = 'finished';
            const winner = room.gameState.playerScore > room.gameState.opponentScore ? 
              room.players[0].name : room.players[1].name;
            room.gameState.lastShot = `Game over! ${winner} wins!`;
          }
        }
      } else {
        // Valid shot
        if (room.gameState.isBatting) {
          room.gameState.playerScore += shot;
          room.players[playerIndex].score += shot;
          room.gameState.lastShot = `${room.players[playerIndex].name} scored ${shot} runs!`;
        } else {
          room.gameState.opponentScore += shot;
          room.players[opponentIndex].score += shot;
          room.gameState.lastShot = `${room.players[opponentIndex].name} scored ${shot} runs!`;
        }
      }

      room.gameState.ballsInOver++;
      
      // Send updated game state
      io.to(gameId).emit('gameState', room.gameState);
    }
  });

  // Chat message
  socket.on('chatMessage', (data) => {
    const { gameId, message } = data;
    const room = rooms.get(gameId);

    if (room) {
      const msg = {
        player: room.players.find(p => p.id === socket.id)?.name || 'Unknown',
        message: message,
        timestamp: new Date()
      };

      room.gameState.chatMessages.push(msg);

      // Send message to all players in room
      io.to(gameId).emit('chatMessage', msg);
    }
  });

  // Reset game
  socket.on('resetGame', (data) => {
    const { gameId } = data;
    const room = rooms.get(gameId);

    if (room) {
      room.gameState = {
        gameId: gameId,
        players: room.players,
        currentPlayerId: null,
        isPlaying: false,
        isBatting: true,
        playerScore: 0,
        opponentScore: 0,
        currentOver: 0,
        ballsInOver: 0,
        wickets: 0,
        target: 0,
        gameStatus: 'waiting',
        lastShot: null,
        chatMessages: []
      };

      io.to(gameId).emit('gameState', room.gameState);
    }
  });

  // Disconnect
  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
    
    if (socket.roomId) {
      const room = rooms.get(socket.roomId);
      if (room) {
        // Remove player from room
        room.players = room.players.filter(p => p.id !== socket.id);
        room.gameState.players = room.gameState.players.filter(p => p.id !== socket.id);
        
        // If room is empty, delete it
        if (room.players.length === 0) {
          rooms.delete(socket.roomId);
        } else {
          // Update remaining players
          io.to(socket.roomId).emit('roomUpdated', {
            roomId: socket.roomId,
            players: room.players,
            gameState: room.gameState
          });
        }
      }
    }
  });
});

const PORT = process.env.PORT || 3001;
httpServer.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});