
const game = document.getElementById("game");
const player = document.getElementById("player");
const scoreText = document.getElementById("score");
const overlay = document.getElementById("overlay");

let playerX = 155;
let enemies = [];
let score = 0;
let speed = 5;
let running = false;
let animation;
let lastEnemy = 0;
let lastTime = 0;

function startGame() {
    cancelAnimationFrame(animation);

    enemies.forEach(e => e.remove());
    enemies = [];

    playerX = 155;
    score = 0;
    speed = 5;
    lastEnemy = 0;
    lastTime = 0;

    player.style.left = playerX + "px";
    scoreText.textContent = "Score: 0";

    overlay.style.display = "none";

    document.querySelectorAll(".line").forEach(line => {
        line.style.top = "-100px";
    });

    running = true;
    animation = requestAnimationFrame(gameLoop);
}

function movePlayer(direction) {
    if (!running) return;

    playerX += direction * 25;

    playerX = Math.max(
        5,
        Math.min(307, playerX)
    );

    player.style.left = playerX + "px";
}

document.addEventListener("keydown", e => {
    if (e.key === "ArrowLeft" || e.key === "a") {
        movePlayer(-1);
    }

    if (e.key === "ArrowRight" || e.key === "d") {
        movePlayer(1);
    }
});

document.getElementById("left").addEventListener("pointerdown", () => {
    movePlayer(-1);
});

document.getElementById("right").addEventListener("pointerdown", () => {
    movePlayer(1);
});

function createEnemy() {
    const enemy = document.createElement("div");

    enemy.className = "car enemy";

    const lanes = [55, 155, 255];

    enemy.style.left =
        lanes[Math.floor(Math.random() * lanes.length)] + "px";

    enemy.style.top = "-100px";

    game.appendChild(enemy);
    enemies.push(enemy);
}

function gameLoop(time) {
    if (!running) return;

    const delta = Math.min(
        (time - (lastTime || time)) / 16.67,
        2
    );

    lastTime = time;

    // Road movement
    document.querySelectorAll(".line").forEach(line => {
        let y = parseFloat(line.style.top || -100);

        y += speed * delta;

        if (y > 600) y = -100;

        line.style.top = y + "px";
    });

    // Create enemy traffic
    if (time - lastEnemy > Math.max(450, 1100 - speed * 60)) {
        createEnemy();
        lastEnemy = time;
    }

    // Enemy movement
    enemies.forEach((enemy, index) => {
        let y = parseFloat(enemy.style.top);

        y += speed * delta;

        enemy.style.top = y + "px";

        const enemyX = parseFloat(enemy.style.left);

        // Collision detection
        if (
            playerX < enemyX + 40 &&
            playerX + 40 > enemyX &&
            y < 545 &&
            y + 85 > 460
        ) {
            endGame();
            return;
        }

        // Increase score
        if (y > 600) {
            enemy.remove();
            enemies.splice(index, 1);

            score += 10;

            scoreText.textContent = "Score: " + score;

            if (score % 100 === 0) {
                speed += 0.5;
            }
        }
    });

    if (running) {
        animation = requestAnimationFrame(gameLoop);
    }
}

function endGame() {
    running = false;

    cancelAnimationFrame(animation);

    overlay.style.display = "flex";

    overlay.innerHTML = `
        <h2>GAME OVER!</h2>
        <p>Your Score: ${score}</p>
        <button onclick="startGame()">PLAY AGAIN</button>
    `;
}
