require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const expect = require('chai');
const socket = require('socket.io');
const cors = require('cors');

// Import game classes (we will create these next)
const Player = require('./public/Player');
const Collectible = require('./public/Collectible');

const fccTestingRoutes = require('./routes/fcctesting.js');
const runner = require('./test-runner.js');

const app = express();

app.use(cors({origin: '*'}));

app.use('/public', express.static(process.cwd() + '/public'));
app.use('/assets', express.static(process.cwd() + '/assets'));

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// --- SECURITY HEADERS (FCC REQUIREMENTS) ---
app.use(function (req, res, next) {
  // 1. Prevent Sniffing
  res.setHeader('X-Content-Type-Options', 'nosniff');
  // 2. Prevent XSS
  res.setHeader('X-XSS-Protection', '1; mode=block');
  // 3. No Cache
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
  res.setHeader('Surrogate-Control', 'no-store');
  // 4. Fake PHP Header
  res.setHeader('X-Powered-By', 'PHP 7.4.3');
  next();
});

// Index page
app.route('/').get(function (req, res) {
  res.sendFile(process.cwd() + '/views/index.html');
});

fccTestingRoutes(app);

// 404 Middleware
app.use(function(req, res, next) {
  res.status(404).type('text').send('Not Found');
});

const portNum = process.env.PORT || 3000;

// Set up server and Socket.io
const server = app.listen(portNum, () => {
  console.log(`Listening on port ${portNum}`);
  if (process.env.NODE_ENV === 'test') {
    console.log('Running Tests...');
    setTimeout(function () {
      try {
        runner.run();
      } catch (e) {
        console.error('Tests are not valid:');
        console.error(e);
      }
    }, 1500);
  }
});

// --- GAME SERVER LOGIC ---
const io = socket(server);
let players = [];
let collectible = new Collectible({ x: Math.floor(Math.random() * 500), y: Math.floor(Math.random() * 300), value: 1, id: Date.now() });

io.on('connection', (socket) => {
  console.log('New connection:', socket.id);

  // Create new player
  const newPlayer = new Player({ x: Math.floor(Math.random() * 500), y: Math.floor(Math.random() * 300), score: 0, id: socket.id, main: true });
  players.push(newPlayer);

  // Send init data to the new player
  socket.emit('init', { id: socket.id, players: players, collectible: collectible });

  // Broadcast new player to everyone else
  socket.broadcast.emit('new-player', newPlayer);

  // Handle Movement
  socket.on('move-player', (dir, speed) => {
    const mover = players.find(p => p.id === socket.id);
    if (mover) {
      mover.movePlayer(dir, speed);
      
      // Check collision with collectible
      if (mover.collision(collectible)) {
        mover.score += collectible.value;
        // Respawn collectible
        collectible = new Collectible({ x: Math.floor(Math.random() * 500), y: Math.floor(Math.random() * 300), value: 1, id: Date.now() });
        io.emit('new-collectible', collectible);
      }
      
      io.emit('update-player', mover);
    }
  });

  // Handle Disconnect
  socket.on('disconnect', () => {
    console.log('Disconnected:', socket.id);
    players = players.filter(p => p.id !== socket.id);
    io.emit('remove-player', socket.id);
  });
});

module.exports = app;