# CricTek Bit - Cricket Game

A React + Vite cricket game with offline and online multiplayer modes.

## Features

- 🏏 **Home Page**: Welcome screen with game information and quick start guide
- 🎮 **Offline Mode**: Single-player mode against AI with different difficulty levels
- 🌐 **Online Mode**: Real-time multiplayer with friends using WebSockets
- 💬 **Chat**: In-game chat for online multiplayer
- 🎯 **Simple Controls**: Easy-to-learn gameplay with timing-based mechanics

## Game Modes

### Offline Mode
- Play against AI opponents
- Choose from Easy, Medium, or Hard difficulty
- 6-ball overs with 3 wickets per innings
- Simple batting mechanics with 1, 2, 3, 4, or 6 runs

### Online Mode
- Create or join rooms with unique room IDs
- Real-time multiplayer with WebSocket communication
- Live chat functionality
- Turn-based gameplay with proper state synchronization

## Installation

### Prerequisites
- Node.js (version 16 or higher)
- npm or yarn

### Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd crictek-bit-app
   ```

2. **Install frontend dependencies**
   ```bash
   npm install
   ```

3. **Install backend dependencies**
   ```bash
   cd server
   npm install
   cd ..
   ```

## Running the Application

### Start the Backend Server
```bash
cd server
npm run dev
```
The server will start on `http://localhost:3001`

### Start the Frontend Development Server
```bash
npm run dev
```
The frontend will start on `http://localhost:5173`

## Game Instructions

### Offline Mode
1. Choose your difficulty level (Easy, Medium, Hard)
2. Click "Start Game"
3. Click on shot buttons (1, 2, 3, 4, 6) to play shots
4. Try to score as many runs as possible before getting out
5. The computer will then chase your target

### Online Mode
1. Enter your name
2. Either create a new room or join an existing one using a room ID
3. Share the room ID with your friends
4. Wait for another player to join
5. Click "Start Game" when ready
6. Take turns playing shots
7. Use the chat to communicate with your opponent

## Project Structure

```
crictek-bit-app/
├── src/
│   ├── App.tsx              # Main app component with routing
│   ├── App.css              # App styles
│   ├── main.tsx             # Entry point
│   ├── index.css            # Global styles
│   └── pages/               # Page components
│       ├── Home.tsx         # Home page
│       ├── OfflineGame.tsx  # Offline game logic
│       └── OnlineGame.tsx   # Online multiplayer
├── server/                  # Backend server
│   ├── server.js           # Socket.IO server
│   └── package.json        # Server dependencies
├── package.json            # Frontend dependencies
├── vite.config.ts          # Vite configuration
└── README.md              # This file
```

## Technologies Used

### Frontend
- React 18
- TypeScript
- Vite
- React Router DOM
- Socket.IO Client

### Backend
- Node.js
- Express
- Socket.IO
- Nodemon (development)

## Game Logic

The game follows simplified cricket rules:
- Each innings has 6 balls maximum
- Each player has 3 wickets
- Runs can be scored: 1, 2, 3, 4, or 6
- Random chance determines if a player gets out
- Target is set after first innings
- Second innings chases the target

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support or questions, please create an issue in the repository.