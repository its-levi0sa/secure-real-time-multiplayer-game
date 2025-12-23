class Collectible {
  constructor({x, y, value, id}) {
    this.x = x;
    this.y = y;
    this.value = value;
    this.id = id;
  }
}

if (typeof module !== 'undefined') {
  module.exports = Collectible;
} else {
  window.Collectible = Collectible;
}