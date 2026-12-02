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
  // Apply gravity to vertical speed
  dino.velocityY += dino.gravity;
  dino.y += dino.velocityY;

  // Keep the dinosaur from falling through the ground
  if (dino.y >= groundY) {
    dino.y = groundY;
    dino.velocityY = 0;
    dino.isJumping = false;
  }
}

// EVENT LISTENER: Makes the dinosaur jump when Spacebar is pressed
document.addEventListener("keydown", function(event) {
  // Check if the Spacebar was pressed AND the dinosaur is on the ground
  if (event.code === "Space" && !dino.isJumping) {
    dino.velocityY = dino.jumpPower;
    dino.isJumping = true;
  }
});

// FUNCTION: Main game loop that redraws the screen 60 times per second
function gameLoop() {
  // Clear the previous frame
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Update and draw the dinosaur
  updateDino();
  drawDino();

  // Repeat the loop smoothly
  requestAnimationFrame(gameLoop);
}

// Start the game loop
gameLoop();