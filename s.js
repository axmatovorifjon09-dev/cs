const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

let player = { x: 300, y: 200, size: 20, speed: 4 };

let bullets = [];
let enemies = [];

let boss = null;
let bossSpawned = false;
let bossFight = false;

let hp = 100;
let score = 0;
let level = 1;

const hpText = document.getElementById("hp");
const scoreText = document.getElementById("score");

// LEVEL UI
document.querySelector("p").innerHTML += " | Level: <span id='level'>1</span>";
const levelEl = document.getElementById("level");

// KEYS
let keys = {};
document.addEventListener("keydown", e => keys[e.key] = true);
document.addEventListener("keyup", e => keys[e.key] = false);

// SHOOT
let shooting = false;

canvas.addEventListener("mousedown", () => shooting = true);
canvas.addEventListener("mouseup", () => shooting = false);

let lastMouseX = 0;
let lastMouseY = 0;

canvas.addEventListener("mousemove", (e) => {
    lastMouseX = e.offsetX;
    lastMouseY = e.offsetY;
});

function shoot() {
    bullets.push({
        x: player.x,
        y: player.y,
        dx: lastMouseX - player.x,
        dy: lastMouseY - player.y
    });
}

setInterval(() => {
    if (shooting) shoot();
}, 100);

// ENEMY SPAWN (faqat boss yo‘q paytda)
function spawnEnemy() {
    if (bossFight) return; // 🔥 boss paytida STOP

    enemies.push({
        x: Math.random() * 600,
        y: Math.random() * 400,
        size: 20,
        speed: 1 + level * 0.25,
        hp: 3 + Math.floor(level / 2)
    });
}

setInterval(spawnEnemy, 1000);

// UPDATE
function update() {

    // PLAYER MOVE
    if (keys["w"]) player.y -= player.speed;
    if (keys["s"]) player.y += player.speed;
    if (keys["a"]) player.x -= player.speed;
    if (keys["d"]) player.x += player.speed;

    // BULLETS MOVE (kattaroq va kuchli)
    bullets.forEach(b => {
        b.x += b.dx * 0.08;
        b.y += b.dy * 0.08;
    });

    // ENEMIES MOVE
    enemies.forEach(e => {
        let dx = player.x - e.x;
        let dy = player.y - e.y;
        let dist = Math.sqrt(dx*dx + dy*dy);

        e.x += (dx / dist) * e.speed;
        e.y += (dy / dist) * e.speed;

        if (dist < 20) hp -= 0.4;
    });

    // LEVEL UP
    if (score >= level * 5) {
        level++;
    }

    // 🔥 BOSS SPAWN LEVEL 10
    if (level >= 10 && !bossSpawned) {
        bossSpawned = true;
        bossFight = true; // 🔥 enemylar STOP

        enemies = []; // 🔥 hammasini yo‘q qilamiz

        boss = {
            x: 450,
            y: 150,
            w: 140,
            h: 140,
            hp: 250,
            speed: 1.4
        };
    }

    // BOSS MOVE
    if (boss) {
        let dx = player.x - boss.x;
        let dy = player.y - boss.y;
        let dist = Math.sqrt(dx*dx + dy*dy);

        boss.x += (dx / dist) * boss.speed;
        boss.y += (dy / dist) * boss.speed;

        if (dist < 60) hp -= 2;
    }

    // COLLISIONS
    bullets.forEach(b => {

        // enemy hit
        enemies.forEach(e => {
            let dx = b.x - e.x;
            let dy = b.y - e.y;
            let dist = Math.sqrt(dx*dx + dy*dy);

            if (dist < 20) {
                e.hp -= 2;
                b.hit = true;
            }
        });

        // boss hit (🔥 kuchli o‘q)
        if (boss) {
            let dx = b.x - boss.x;
            let dy = b.y - boss.y;
            let dist = Math.sqrt(dx*dx + dy*dy);

            if (dist < 70) {
                boss.hp -= 4; // 🔥 2x damage
                b.hit = true;
            }
        }
    });

    bullets = bullets.filter(b => !b.hit);

    // enemy die
    enemies = enemies.filter(e => {
        if (e.hp <= 0) {
            score++;
            return false;
        }
        return true;
    });

    // BOSS WIN
    if (boss && boss.hp <= 0) {
        alert("👑 YOU WIN! Boss defeated!");
        location.reload();
    }

    // GAME OVER
    if (hp <= 0) {
        alert("💀 Game Over! Level: " + level + " Score: " + score);
        location.reload();
    }

    // UI
    hpText.textContent = Math.floor(hp);
    scoreText.textContent = score;
    levelEl.textContent = level;
}

// DRAW
function draw() {
    ctx.clearRect(0, 0, 600, 400);

    // PLAYER
    ctx.fillStyle = "lime";
    ctx.fillRect(player.x, player.y, player.size, player.size);

    // BULLETS (🔥 kattaroq o‘q)
    ctx.fillStyle = "yellow";
    bullets.forEach(b => {
        ctx.fillRect(b.x, b.y, 8, 8); // 🔥 kattaroq
    });

    // ENEMIES
    enemies.forEach(e => {
        ctx.fillStyle = "red";
        ctx.fillRect(e.x, e.y, e.size, e.size);

        ctx.fillStyle = "green";
        ctx.fillRect(e.x, e.y - 5, e.hp * 4, 3);
    });

    // BOSS
    if (boss) {
        ctx.fillStyle = "purple";
        ctx.fillRect(boss.x, boss.y, boss.w, boss.h);

        ctx.fillStyle = "red";
        ctx.fillRect(boss.x, boss.y - 15, boss.hp * 1.2, 10);
    }
}

// LOOP
function gameLoop() {
    update();
    draw();
    requestAnimationFrame(gameLoop);
}

gameLoop();