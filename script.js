// VARIABLES: Connect JavaScript to the HTML canvas and HUD displays
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const livesDisplay = document.getElementById("livesDisplay");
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

// VARIABLES: Game state, lives, and encouraging resilience quotes
let lives = 3;
let isGameOver = false;
let isPausedAfterHit = false;

const encouragingMessages = [
  "Setbacks happen! Press SPACEBAR to get back up and try again.",
  "You didn't fail—you learned the timing. Press SPACEBAR to bounce back!",
  "Resilience means trying again even when it's tough. Press SPACEBAR!"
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

// FUNCTION: Moves obstacles left and checks for collisions with the dinosaur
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
      // Dinosaur falls if its feet are on the ground over the gap
      if (
        dino.x + 10 > obs.x &&
        dino.x + dino.width - 10 < obs.x + obs.width &&
        dino.y >= groundY
      ) {
        handleMistake();
        return;
      }
    }

    // Remove obstacle once it moves off the left side of the screen
    if (obs.x + obs.width < 0) {
      obstacles.splice(i, 1);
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
    // Pick a random encouraging message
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

    // If all 3 lives were lost, reset lives to 3 and restart
    if (isGameOver) {
      lives = 3;
      livesDisplay.textContent = lives;
      isGameOver = false;
      messageDisplay.textContent = "Fresh start! Press SPACEBAR to jump!";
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

  // Only move the dinosaur and obstacles when not paused or game over
  if (!isPausedAfterHit && !isGameOver) {
    updateDino();
    updateObstacles();
  }

  requestAnimationFrame(gameLoop);
}

// Start the game loop
gameLoop();