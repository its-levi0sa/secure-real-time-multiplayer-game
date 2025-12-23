const socket = io();
const canvas = document.getElementById('game-window');
const context = canvas.getContext('2d');

let currentUser;
let allPlayers = [];
let item;

// Draw loop
function draw() {
  context.clearRect(0, 0, canvas.width, canvas.height);

  // Draw Item
  if (item) {
    context.fillStyle = 'gold';
    context.fillRect(item.x, item.y, 15, 15);
  }

  // Draw Players
  allPlayers.forEach(p => {
    context.fillStyle = p.id === currentUser.id ? 'red' : 'white';
    context.fillRect(p.x, p.y, 30, 30);
  });

  // Draw Rank
  if (currentUser) {
    context.fillStyle = 'white';
    context.font = '20px Arial';
    context.fillText(currentUser.calculateRank(allPlayers), 10, 30);
    context.fillText(`Score: ${currentUser.score}`, 10, 50);
  }

  requestAnimationFrame(draw);
}

// Controls
document.onkeydown = (e) => {
  const speed = 10;
  let dir = null;
  if (e.keyCode === 87 || e.keyCode === 38) dir = 'up';
  if (e.keyCode === 83 || e.keyCode === 40) dir = 'down';
  if (e.keyCode === 65 || e.keyCode === 37) dir = 'left';
  if (e.keyCode === 68 || e.keyCode === 39) dir = 'right';

  if (dir && currentUser) {
    socket.emit('move-player', dir, speed);
  }
};

// Socket Listeners
socket.on('init', ({ id, players, collectible }) => {
  console.log('Connected as ' + id);
  item = new Collectible(collectible);
  allPlayers = players.map(p => new Player(p));
  currentUser = allPlayers.find(p => p.id === id);
  
  // Start drawing
  requestAnimationFrame(draw);
});

socket.on('new-player', (obj) => {
  allPlayers.push(new Player(obj));
});

socket.on('update-player', (obj) => {
  const index = allPlayers.findIndex(p => p.id === obj.id);
  if (index > -1) {
    allPlayers[index].x = obj.x;
    allPlayers[index].y = obj.y;
    allPlayers[index].score = obj.score;
    // Update current user ref if it's us
    if (obj.id === currentUser.id) currentUser = allPlayers[index];
  }
});

socket.on('remove-player', (id) => {
  allPlayers = allPlayers.filter(p => p.id !== id);
});

socket.on('new-collectible', (obj) => {
  item = new Collectible(obj);
});