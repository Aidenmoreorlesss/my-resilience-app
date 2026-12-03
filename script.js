// VARIABLES: Connect JavaScript to the HTML canvas and HUD displays
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const levelDisplay = document.getElementById("levelDisplay");
const livesDisplay = document.getElementById("livesDisplay");
const resilienceDisplay = document.getElementById("resilienceDisplay");
const messageDisplay = document.getElementById("messageDisplay");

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

// VARIABLES: Game state, lives, resilience meter, and encouraging quotes
let level = 1;
let lives = 3;
let resilience = 0;   // Tracks progress from 0% to 100%
let isGameOver = false;
let isPausedAfterHit = false;
let isLevelComplete = false;

const encouragingMessages = [
  "Setbacks happen! +10% Resilience for getting back up. Press SPACEBAR!",
  "You didn't fail—you learned the timing. +10% Resilience! Press SPACEBAR!",
  "Resilience means trying again when it's tough. +10% Resilience! Press SPACEBAR!"
];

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

// FUNCTION: Updates the Resilience Meter and checks if the level is complete
function addResilience(amount) {
  resilience += amount;

  // Cap resilience at 100% and complete the level
  if (resilience >= 100) {
    resilience = 100;
    resilienceDisplay.textContent = resilience + "%";
    isLevelComplete = true;
    obstacles = [];
    messageDisplay.textContent = "LEVEL COMPLETE! Your resilience carried you through! Press SPACEBAR to play again.";
  } else {
    resilienceDisplay.textContent = resilience + "%";
  }
}

// FUNCTION: Moves obstacles left, checks collisions, and rewards dodging obstacles
function updateObstacles() {
  spawnTimer++;

  // Spawn a new obstacle every 95 frames
  if (spawnTimer >= 95) {
    spawnObstacle();
    spawnTimer = 0;
  }

  for (let i = obstacles.length - 1; i >= 0; i--) {
    let obs = obstacles[i];
    obs.x -= gameSpeed;

    // COLLISION CHECK: Check if dinosaur hits a spike or falls into a gap
    if (obs.type === "spike") {
      if (
        dino.x < obs.x + obs.width - 5 &&
        dino.x + dino.width - 5 > obs.x &&
        dino.y + dino.height > obs.y + 5
      ) {
        handleMistake();
        return;
      }
    } else if (obs.type === "gap") {
      if (
        dino.x + 10 > obs.x &&
        dino.x + dino.width - 10 < obs.x + obs.width &&
        dino.y >= groundY
      ) {
        handleMistake();
        return;
      }
    }

    // Remove obstacle once it passes the dinosaur safely and boost resilience
    if (obs.x + obs.width < 0) {
      obstacles.splice(i, 1);
      addResilience(15);
    }
  }
}

// FUNCTION: Handles losing a life and encourages the player to bounce back
function handleMistake() {
  lives--;
  livesDisplay.textContent = lives;

  // Clear obstacles so the player gets a clean retry
  obstacles = [];
  spawnTimer = 0;
  dino.y = groundY;
  dino.velocityY = 0;
  dino.isJumping = false;

  if (lives > 0) {
    isPausedAfterHit = true;
    // Reward bouncing back with +10% resilience
    addResilience(10);
    let randomIndex = Math.floor(Math.random() * encouragingMessages.length);
    messageDisplay.textContent = encouragingMessages[randomIndex];
  } else {
    isGameOver = true;
    messageDisplay.textContent = "Out of lives—don't give up! Press SPACEBAR to restart Level 1 stronger.";
  }
}

// FUNCTION: Draws spikes (red triangles) and gaps (dark pits)
function drawObstacles() {
  for (let obs of obstacles) {
    if (obs.type === "spike") {
      ctx.fillStyle = "#e63946";
      ctx.beginPath();
      ctx.moveTo(obs.x, obs.y + obs.height);
      ctx.lineTo(obs.x + obs.width / 2, obs.y);
      ctx.lineTo(obs.x + obs.width, obs.y + obs.height);
      ctx.closePath();
      ctx.fill();
    } else if (obs.type === "gap") {
      ctx.fillStyle = "#2b2d42";
      ctx.fillRect(obs.x, obs.y, obs.width, obs.height);
    }
  }
}

// EVENT LISTENER: Handles jumping, bouncing back after a hit, or restarting
document.addEventListener("keydown", function(event) {
  if (event.code === "Space") {
    // If paused after losing 1 life, resume playing
    if (isPausedAfterHit) {
      isPausedAfterHit = false;
      messageDisplay.textContent = "Keep going! You've got this!";
      return;
    }

    // If all 3 lives were lost OR level was completed, reset for a fresh run
    if (isGameOver || isLevelComplete) {
      lives = 3;
      resilience = 0;
      livesDisplay.textContent = lives;
      resilienceDisplay.textContent = "0%";
      isGameOver = false;
      isLevelComplete = false;
      messageDisplay.textContent = "Fresh run! Press SPACEBAR to jump!";
      return;
    }

    // Normal jump during active gameplay
    if (!dino.isJumping) {
      dino.velocityY = dino.jumpPower;
      dino.isJumping = true;
    }
  }
});

// FUNCTION: Main game loop that redraws the screen 60 times per second
function gameLoop() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  drawDino();
  drawObstacles();

  // Only move the dinosaur and obstacles during active gameplay
  if (!isPausedAfterHit && !isGameOver && !isLevelComplete) {
    updateDino();
    updateObstacles();
  }

  requestAnimationFrame(gameLoop);
}

// Start the game loop
gameLoop();