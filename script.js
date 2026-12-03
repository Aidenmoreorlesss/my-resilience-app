// VARIABLES: Connect JavaScript to the HTML canvas and HUD displays
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const levelDisplay = document.getElementById("levelDisplay");
const livesDisplay = document.getElementById("livesDisplay");
const resilienceDisplay = document.getElementById("resilienceDisplay");
const bestLevelDisplay = document.getElementById("bestLevelDisplay");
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
let gameSpeed = 5;    // Base speed that obstacles move toward the dinosaur

// VARIABLES: Game state, levels, lives, and resilience meter
let level = 1;
let lives = 3;
let resilience = 0;   // Tracks progress from 0% to 100%
let isGameOver = false;
let isPausedAfterHit = false;
let isLevelComplete = false;

// LOCAL STORAGE: Load the saved highest level (or default to 1 if none saved yet)
let bestLevel = Number(localStorage.getItem("resilienceBestLevel")) || 1;
bestLevelDisplay.textContent = bestLevel;

const encouragingMessages = [
  "Setbacks happen! +10% Resilience for getting back up. Press SPACEBAR!",
  "You didn't fail—you learned the timing. +10% Resilience! Press SPACEBAR!",
  "Resilience means trying again when it's tough. +10% Resilience! Press SPACEBAR!"
];

// ARRAYS: Store active obstacles (spikes/gaps) and moving platforms
let obstacles = [];
let platforms = [];
let spawnTimer = 0;   // Counts frames until the next obstacle or platform appears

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

// FUNCTION: Updates the dinosaur's jump physics and checks platform landings
function updateDino() {
  let previousBottom = dino.y + dino.height;

  dino.velocityY += dino.gravity;
  dino.y += dino.velocityY;

  // Check if dinosaur lands on top of any moving platform while falling
  for (let plat of platforms) {
    let dinoBottom = dino.y + dino.height;
    let withinX = dino.x + dino.width - 8 > plat.x && dino.x + 8 < plat.x + plat.width;

    if (
      dino.velocityY >= 0 &&
      withinX &&
      previousBottom <= plat.y + 8 &&
      dinoBottom >= plat.y
    ) {
      dino.y = plat.y - dino.height;
      dino.velocityY = 0;
      dino.isJumping = false;
    }
  }

  // Keep the dinosaur from falling through the ground
  if (dino.y >= groundY) {
    dino.y = groundY;
    dino.velocityY = 0;
    dino.isJumping = false;
  }
}

// FUNCTION: Creates a red spike, a dark ground gap, or a floating platform
function spawnObstacle() {
  let roll = Math.random();

  if (roll < 0.45) {
    obstacles.push({
      type: "spike",
      x: canvas.width,
      y: 295,
      width: 30,
      height: 35
    });
  } else if (roll < 0.75) {
    obstacles.push({
      type: "gap",
      x: canvas.width,
      y: 330,
      width: 75,
      height: 20
    });
  } else {
    platforms.push({
      x: canvas.width,
      y: 235,
      width: 110,
      height: 16
    });
    obstacles.push({
      type: "spike",
      x: canvas.width + 40,
      y: 295,
      width: 30,
      height: 35
    });
  }
}

// FUNCTION: Updates the Resilience Meter and unlocks the next level at 100%
function addResilience(amount) {
  resilience += amount;

  if (resilience >= 100) {
    resilience = 100;
    resilienceDisplay.textContent = resilience + "%";
    isLevelComplete = true;
    obstacles = [];
    platforms = [];
    messageDisplay.textContent =
      "LEVEL " + level + " COMPLETE! Press SPACEBAR to unlock Level " + (level + 1) + "!";
  } else {
    resilienceDisplay.textContent = resilience + "%";
  }
}

// FUNCTION: Moves platforms and obstacles left, checks collisions, and rewards progress
function updateObstacles() {
  spawnTimer++;

  let spawnInterval = Math.max(55, 95 - (level - 1) * 10);

  if (spawnTimer >= spawnInterval) {
    spawnObstacle();
    spawnTimer = 0;
  }

  for (let i = platforms.length - 1; i >= 0; i--) {
    platforms[i].x -= gameSpeed;

    if (platforms[i].x + platforms[i].width < 0) {
      platforms.splice(i, 1);
    }
  }

  for (let i = obstacles.length - 1; i >= 0; i--) {
    let obs = obstacles[i];
    obs.x -= gameSpeed;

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

  obstacles = [];
  platforms = [];
  spawnTimer = 0;
  dino.y = groundY;
  dino.velocityY = 0;
  dino.isJumping = false;

  if (lives > 0) {
    isPausedAfterHit = true;
    addResilience(10);
    let randomIndex = Math.floor(Math.random() * encouragingMessages.length);
    messageDisplay.textContent = encouragingMessages[randomIndex];
  } else {
    isGameOver = true;
    messageDisplay.textContent =
      "Out of lives on Level " + level + "—don't give up! Press SPACEBAR to retry Level " + level + ".";
  }
}

// FUNCTION: Draws floating orange platforms
function drawPlatforms() {
  ctx.fillStyle = "#ff9f1c";
  for (let plat of platforms) {
    ctx.fillRect(plat.x, plat.y, plat.width, plat.height);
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

// EVENT LISTENER: Handles jumping, bouncing back, retrying, or advancing levels
document.addEventListener("keydown", function(event) {
  if (event.code === "Space") {
    // 1. Resume after losing 1 life
    if (isPausedAfterHit) {
      isPausedAfterHit = false;
      messageDisplay.textContent = "Keep going! You've got this!";
      return;
    }

    // 2. Advance to the next unlocked level and save Best Level in localStorage
    if (isLevelComplete) {
      level++;
      gameSpeed += 1.2;
      lives = 3;
      resilience = 0;

      // Save new highest level if player beat their previous record
      if (level > bestLevel) {
        bestLevel = level;
        localStorage.setItem("resilienceBestLevel", bestLevel);
        bestLevelDisplay.textContent = bestLevel;
      }

      levelDisplay.textContent = level;
      livesDisplay.textContent = lives;
      resilienceDisplay.textContent = "0%";

      isLevelComplete = false;
      messageDisplay.textContent = "Level " + level + " unlocked! Obstacles are faster now—stay resilient!";
      return;
    }

    // 3. Retry the current level if all 3 lives were lost
    if (isGameOver) {
      lives = 3;
      resilience = 0;
      livesDisplay.textContent = lives;
      resilienceDisplay.textContent = "0%";
      isGameOver = false;
      messageDisplay.textContent = "Retrying Level " + level + "! Press SPACEBAR to jump!";
      return;
    }

    // 4. Normal jump during active gameplay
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
  drawPlatforms();
  drawObstacles();

  if (!isPausedAfterHit && !isGameOver && !isLevelComplete) {
    updateDino();
    updateObstacles();
  }

  requestAnimationFrame(gameLoop);
}

// Start the game loop
gameLoop();