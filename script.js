// VARIABLES: Connect JavaScript to the HTML canvas
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// OBJECT: Stores the dinosaur character's position, size, and jump physics
let dino = {
  x: 80,              // Horizontal position on screen
  y: 280,             // Vertical position (ground level)
  width: 45,          // Width of the dinosaur
  height: 50,         // Height of the dinosaur
  velocityY: 0,       // Up/down speed
  gravity: 0.7,       // Pulls the dinosaur back down after jumping
  jumpPower: -13,     // How high the dinosaur jumps
  isJumping: false    // Tracks whether the dinosaur is currently in the air
};

const groundY = 280;  // Ground height so the dinosaur lands properly
let gameSpeed = 5;    // Speed that obstacles move toward the dinosaur

// ARRAY: Stores active obstacles (spikes and gaps) on the screen
let obstacles = [];
let spawnTimer = 0;   // Counts frames until the next obstacle appears

// FUNCTION: Draws a bright green dinosaur character on the canvas
function drawDino() {
  // Body
  ctx.fillStyle = "#38b000";
  ctx.fillRect(dino.x, dino.y + 15, 35, 30);

  // Head
  ctx.fillRect(dino.x + 22, dino.y, 23, 20);

  // Tail
  ctx.fillRect(dino.x - 10, dino.y + 22, 12, 10);

  // Legs
  ctx.fillRect(dino.x + 5, dino.y + 45, 8, 5);
  ctx.fillRect(dino.x + 22, dino.y + 45, 8, 5);

  // Eye
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(dino.x + 35, dino.y + 4, 5, 5);
}

// FUNCTION: Updates the dinosaur's jump physics every frame
function updateDino() {
  dino.velocityY += dino.gravity;
  dino.y += dino.velocityY;

  // Keep the dinosaur from falling through the ground
  if (dino.y >= groundY) {
    dino.y = groundY;
    dino.velocityY = 0;
    dino.isJumping = false;
  }
}

// FUNCTION: Creates either a red spike or a dark ground gap
function spawnObstacle() {
  // Randomly choose between a spike or a gap
  let type = Math.random() < 0.6 ? "spike" : "gap";

  if (type === "spike") {
    obstacles.push({
      type: "spike",
      x: canvas.width,
      y: 295,
      width: 30,
      height: 35
    });
  } else {
    obstacles.push({
      type: "gap",
      x: canvas.width,
      y: 330,
      width: 75,
      height: 20
    });
  }
}

// FUNCTION: Moves obstacles left and removes ones that leave the screen
function updateObstacles() {
  spawnTimer++;

  // Spawn a new obstacle every 95 frames
  if (spawnTimer >= 95) {
    spawnObstacle();
    spawnTimer = 0;
  }

  // Move each obstacle to the left
  for (let i = obstacles.length - 1; i >= 0; i--) {
    obstacles[i].x -= gameSpeed;

    // Remove obstacle once it moves off the left side of the screen
    if (obstacles[i].x + obstacles[i].width < 0) {
      obstacles.splice(i, 1);
    }
  }
}

// FUNCTION: Draws spikes (red triangles) and gaps (dark pits)
function drawObstacles() {
  for (let obs of obstacles) {
    if (obs.type === "spike") {
      ctx.fillStyle = "#e63946";
      ctx.beginPath();
      ctx.moveTo(obs.x, obs.y + obs.height);                  // Bottom-left
      ctx.lineTo(obs.x + obs.width / 2, obs.y);               // Top point
      ctx.lineTo(obs.x + obs.width, obs.y + obs.height);      // Bottom-right
      ctx.closePath();
      ctx.fill();
    } else if (obs.type === "gap") {
      ctx.fillStyle = "#2b2d42";
      ctx.fillRect(obs.x, obs.y, obs.width, obs.height);
    }
  }
}

// EVENT LISTENER: Makes the dinosaur jump when Spacebar is pressed
document.addEventListener("keydown", function(event) {
  if (event.code === "Space" && !dino.isJumping) {
    dino.velocityY = dino.jumpPower;
    dino.isJumping = true;
  }
});

// FUNCTION: Main game loop that redraws the screen 60 times per second
function gameLoop() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  updateDino();
  drawDino();

  updateObstacles();
  drawObstacles();

  requestAnimationFrame(gameLoop);
}

// Start the game loop
gameLoop();