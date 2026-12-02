// Star Catcher: ein kleines Spiel mit JavaScript

const gameArea = document.getElementById("gameArea");
const player = document.getElementById("player");
const scoreDisplay = document.getElementById("score");
const livesDisplay = document.getElementById("lives");
const message = document.getElementById("message");
const startButton = document.getElementById("startButton");

let playerX = 0;
let score = 0;
let lives = 3;
let isPlaying = false;
let objects = [];
let gameTimer = null;
let spawnTimer = null;

const playerWidth = 36;
const playerSpeed = 7;
const keys = {};

// Startet ein neues Spiel.
function startGame() {
  clearInterval(gameTimer);
  clearInterval(spawnTimer);
  removeAllObjects();

  score = 0;
  lives = 3;
  playerX = (gameArea.clientWidth - playerWidth) / 2;
  isPlaying = true;

  updateStats();
  movePlayer();
  player.style.display = "block";
  message.textContent = "";
  startButton.textContent = "Neu starten";

  gameTimer = setInterval(updateGame, 30);
  spawnTimer = setInterval(createObject, 850);
}

// Erstellt einen Stern oder Meteoriten.
function createObject() {
  if (!isPlaying) return;

  const object = document.createElement("div");
  const isMeteor = Math.random() < 0.3;

  object.classList.add("falling-object");
  object.classList.add(isMeteor ? "meteor" : "star");

  const maxX = gameArea.clientWidth - 22;
  object.style.left = Math.random() * maxX + "px";
  gameArea.appendChild(object);

  objects.push({
    element: object,
    y: -25,
    x: parseFloat(object.style.left),
    type: isMeteor ? "meteor" : "star",
    speed: 2 + Math.random() * 2
  });
}

// Bewegt Objekte und prüft Kollisionen.
function updateGame() {
  if (keys["ArrowLeft"] || keys["a"] || keys["A"]) {
    playerX -= playerSpeed;
  }
  if (keys["ArrowRight"] || keys["d"] || keys["D"]) {
    playerX += playerSpeed;
  }

  const maxPlayerX = gameArea.clientWidth - playerWidth;
  playerX = Math.max(0, Math.min(maxPlayerX, playerX));
  movePlayer();

  objects = objects.filter((object) => {
    object.y += object.speed;
    object.element.style.top = object.y + "px";

    const playerY = gameArea.clientHeight - 46;
    const hitPlayer =
      object.y + 22 >= playerY &&
      object.y <= playerY + 28 &&
      object.x + 22 >= playerX &&
      object.x <= playerX + playerWidth;

    if (hitPlayer) {
      object.element.remove();

      if (object.type === "star") {
        score += 1;
      } else {
        lives -= 1;
      }

      updateStats();

      if (lives <= 0) {
        endGame();
      }
      return false;
    }

    if (object.y > gameArea.clientHeight) {
      object.element.remove();
      return false;
    }

    return true;
  });
}

// Setzt die Position des Spielers.
function movePlayer() {
  player.style.left = playerX + "px";
}

// Aktualisiert die Punktzahl und Leben.
function updateStats() {
  scoreDisplay.textContent = score;
  livesDisplay.textContent = lives;
}

// Beendet das Spiel.
function endGame() {
  isPlaying = false;
  clearInterval(gameTimer);
  clearInterval(spawnTimer);
  player.style.display = "none";
  message.textContent = "Spiel vorbei! Deine Punktzahl: " + score;
  startButton.textContent = "Noch einmal spielen";
  removeAllObjects();
}

// Entfernt alle Sterne und Meteoriten aus dem Spielfeld.
function removeAllObjects() {
  objects.forEach((object) => object.element.remove());
  objects = [];
}

// Merkt sich, welche Tasten gedrückt werden.
document.addEventListener("keydown", (event) => {
  keys[event.key] = true;

  if (["ArrowLeft", "ArrowRight", " "].includes(event.key)) {
    event.preventDefault();
  }
});

document.addEventListener("keyup", (event) => {
  keys[event.key] = false;
});

startButton.addEventListener("click", startGame);

// Passt die Spielerposition an, wenn das Fenster breiter oder schmaler wird.
window.addEventListener("resize", () => {
  const maxPlayerX = gameArea.clientWidth - playerWidth;
  playerX = Math.max(0, Math.min(maxPlayerX, playerX));
  movePlayer();
});
