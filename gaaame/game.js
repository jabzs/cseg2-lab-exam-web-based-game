const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const CELL_SIZE = 50; // 8x8 grid fits in 400x400 canvas
const maze = [
  [1,1,1,1,1,1,1,1],
  [1,0,0,0,0,0,0,1],
  [1,0,1,0,1,0,0,1],
  [1,0,1,0,1,0,0,1],
  [1,0,0,0,0,0,0,1],
  [1,0,1,1,1,0,0,1],
  [1,0,0,0,0,0,0,1],
  [1,1,1,1,1,1,1,1],
];

// --- PLAYER ---
const player = {
  x: 1,
  y: 1,
  px: 1*CELL_SIZE + CELL_SIZE/2,
  py: 1*CELL_SIZE + CELL_SIZE/2,
  size: 30,
  speed: 3
};

// --- ENEMY ---
const enemy = {
  x: 6,
  y: 6,
  px: 6*CELL_SIZE + CELL_SIZE/2,
  py: 6*CELL_SIZE + CELL_SIZE/2,
  size: 30,
  vision: 120,
  speed: 2,
  state: "PATROL",
  path: [],
  pathIndex: 0,
  lastKnown: null
};

// --- INPUT ---
const keys = {};
document.addEventListener("keydown", e => keys[e.key] = true);
document.addEventListener("keyup", e => keys[e.key] = false);

// --- PATHFINDING ---
const grid = new PF.Grid(maze);
const finder = new PF.AStarFinder();

// --- GAME LOOP ---
function gameLoop() {
  update();
  draw();
  requestAnimationFrame(gameLoop);
}

// --- UPDATE ---
// --- UPDATE ---
function update() {
    // Player movement
    let dx = 0, dy = 0;
    if(keys["ArrowUp"]) dy -= player.speed;
    if(keys["ArrowDown"]) dy += player.speed;
    if(keys["ArrowLeft"]) dx -= player.speed;
    if(keys["ArrowRight"]) dx += player.speed;
  
    let newPx = player.px + dx;
    let newPy = player.py + dy;
  
    if(!isColliding(newPx, player.py)) player.px = newPx;
    if(!isColliding(player.px, newPy)) player.py = newPy;
  
    player.x = Math.floor(player.px / CELL_SIZE);
    player.y = Math.floor(player.py / CELL_SIZE);
  
    // Enemy AI - simple chase if player in vision
    const dist = Math.hypot(player.px - enemy.px, player.py - enemy.py);
    if(dist < enemy.vision) {
      enemy.state = "CHASE";
      enemy.lastKnown = { x: player.x, y: player.y };
      enemy.path = findPath(enemy, player);
      enemy.pathIndex = 0;
    }
  
    // Move enemy along path
    if(enemy.path.length > 0 && enemy.pathIndex < enemy.path.length) {
      const target = enemy.path[enemy.pathIndex];
      const targetPx = target[0]*CELL_SIZE + CELL_SIZE/2;
      const targetPy = target[1]*CELL_SIZE + CELL_SIZE/2;
  
      const angle = Math.atan2(targetPy - enemy.py, targetPx - enemy.px);
      const speed = (enemy.state==="CHASE") ? enemy.speed*1.5 : enemy.speed;
      enemy.px += Math.cos(angle) * speed;
      enemy.py += Math.sin(angle) * speed;
  
      if(Math.hypot(targetPx - enemy.px, targetPy - enemy.py) < 2) {
        enemy.pathIndex++;
        enemy.x = target[0];
        enemy.y = target[1];
      }
    }
  }
  