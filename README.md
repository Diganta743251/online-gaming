# Zero-Backend Chess

A modern, offline-capable chess game that runs entirely in the browser with no backend required. Play against an AI or a friend on the same device.

## Features

- Play against AI with 3 difficulty levels
- Play against a friend on the same device
- Move timer and game time limits
- Move history
- Responsive design that works on mobile and desktop
- Works offline (PWA)

## How to Play

1. Choose game mode (AI or Friend)
2. Select your color (when playing against AI)
3. Set difficulty level (Easy, Medium, Hard)
4. Configure timer settings (optional)
5. Click "Start Game"

## Timer Settings

### AI Mode (Hard difficulty only)
- **Move Time**: Maximum time per move (in seconds)
- **Max Game**: Maximum total game time per player (in minutes)

### Friend Mode
- **Enable Timer**: Toggle timer on/off
- **Move Time**: Maximum time per move (in seconds)
- **Max Game**: Maximum total game time per player (in minutes)

## Technologies Used

- HTML5, CSS3, JavaScript (ES6+)
- [Chess.js](https://github.com/jhlywa/chess.js/) for game logic
- [chessboard.js](https://chessboardjs.com/) for the chessboard UI
- Service Workers for offline functionality

## Installation

No installation required! Just open `index.html` in a modern web browser.

## License

MIT
