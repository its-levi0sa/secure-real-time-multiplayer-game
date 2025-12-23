class Player {
  constructor({x, y, score, id}) {
    this.x = x;
    this.y = y;
    this.score = score;
    this.id = id;
    this.width = 30;
    this.height = 30;
  }

  movePlayer(dir, speed) {
    if (dir === 'up') this.y -= speed;
    if (dir === 'down') this.y += speed;
    if (dir === 'left') this.x -= speed;
    if (dir === 'right') this.x += speed;
  }

  collision(item) {
    if (
      this.x < item.x + 10 &&
      this.x + this.width > item.x &&
      this.y < item.y + 10 &&
      this.y + this.height > item.y
    ) {
      return true;
    }
    return false;
  }

  calculateRank(arr) {
    const sorted = arr.sort((a, b) => b.score - a.score);
    const rank = sorted.findIndex(p => p.id === this.id) + 1;
    return `Rank: ${rank} / ${arr.length}`;
  }
}

// Compatibility Trick:
// If on Node (Server), export it.
// If on Browser, attach it to the window so game.mjs can see it.
if (typeof module !== 'undefined') {
  module.exports = Player;
} else {
  window.Player = Player;
}