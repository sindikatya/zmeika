const tg = window.Telegram.WebApp;
tg.ready();
tg.expand();

const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');

const CELL = 20;
let COLS = canvas.width / CELL;
let ROWS = canvas.height / CELL;

let snake = [{ x: 10, y: 10 }];
let dir = { x: 1, y: 0 };
let food = { x: 5, y: 5 };
let score = 0;
let level = 1;
let speed = 250;
let timer = null;
let canChange = true;

function draw() {
    ctx.fillStyle = '#127807';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = 'lime';
    snake.forEach(seg => {
        ctx.fillRect(seg.x * CELL, seg.y * CELL, CELL - 2, CELL - 2);
    });

    ctx.fillStyle = 'red';
    ctx.fillRect(food.x * CELL, food.y * CELL, CELL - 2, CELL - 2);
}

function move() {
    canChange = true;
    const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };

    if (head.x < 0 || head.x >= COLS || head.y < 0 || head.y >= ROWS) {
        gameOver();
        return;
    }

    for (let i = 0; i < snake.length; i++) {
        if (snake[i].x === head.x && snake[i].y === head.y) {
            gameOver();
            return;
        }
    }

    snake.unshift(head);

    if (head.x === food.x && head.y === food.y) {
        score++;
        document.getElementById('score').textContent = 'Счёт: ' + score;

        if (tg.HapticFeedback) {
            tg.HapticFeedback.impactOccurred('light');
        }

        if (score % 3 === 0) {
            level++;
            document.getElementById('level').textContent = 'Уровень: ' + level;
            speedUp();
        }

        food = {
            x: Math.floor(Math.random() * COLS),
            y: Math.floor(Math.random() * ROWS)
        };
    } else {
        snake.pop();
    }

    draw();
}

function speedUp() {
    clearInterval(timer);
    speed = Math.max(80, speed - 30);
    timer = setInterval(move, speed);
}

function gameOver() {
    clearInterval(timer);
    timer = null;
    document.getElementById('start').style.display = 'inline-block';
    alert('Игра окончена! Счёт: ' + score + ', уровень: ' + level);
}

function startGame() {
    if (timer) return;

    document.getElementById('start').style.display = 'none';

    snake = [{ x: 10, y: 10 }];
    dir = { x: 1, y: 0 };
    food = { x: 5, y: 5 };
    score = 0;
    level = 1;
    speed = 250;

    document.getElementById('score').textContent = 'Счёт: 0';
    document.getElementById('level').textContent = 'Уровень: 1';
    draw();

    timer = setInterval(move, speed);
}

function resizeCanvas() {
    const size = Math.min(window.innerWidth, window.innerHeight * 0.55);
    const snapped = Math.floor(size / CELL) * CELL;
    canvas.width = snapped;
    canvas.height = snapped;
    COLS = canvas.width / CELL;
    ROWS = canvas.height / CELL;
    draw();
}

function setDirection(newDir) {
    if (!canChange) return;
    if (newDir.x === -dir.x && newDir.y === -dir.y) return;
    if (newDir.x === dir.x && newDir.y === dir.y) return;
    dir = newDir;
    canChange = false;
}

document.addEventListener('keydown', (e) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        e.preventDefault();
    }
    if (e.key === 'ArrowUp'    && dir.y !== 1)  setDirection({ x: 0, y: -1 });
    if (e.key === 'ArrowDown'  && dir.y !== -1) setDirection({ x: 0, y: 1 });
    if (e.key === 'ArrowLeft'  && dir.x !== 1)  setDirection({ x: -1, y: 0 });
    if (e.key === 'ArrowRight' && dir.x !== -1) setDirection({ x: 1, y: 0 });
});

document.querySelectorAll('.ctrl').forEach(btn => {
    btn.addEventListener('click', () => {
        const d = btn.dataset.dir;
        if (d === 'up'    && dir.y !== 1)  setDirection({ x: 0, y: -1 });
        if (d === 'down'  && dir.y !== -1) setDirection({ x: 0, y: 1 });
        if (d === 'left'  && dir.x !== 1)  setDirection({ x: -1, y: 0 });
        if (d === 'right' && dir.x !== -1) setDirection({ x: 1, y: 0 });
    });
});

let touchStartX = 0, touchStartY = 0;
canvas.addEventListener('touchstart', (e) => {
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
}, { passive: true });

canvas.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - touchStartX;
    const dy = e.changedTouches[0].clientY - touchStartY;
    if (Math.abs(dx) < 30 && Math.abs(dy) < 30) return;

    if (Math.abs(dx) > Math.abs(dy)) {
        if (dx > 0 && dir.x !== -1) setDirection({ x: 1, y: 0 });
        if (dx < 0 && dir.x !== 1)  setDirection({ x: -1, y: 0 });
    } else {
        if (dy > 0 && dir.y !== -1) setDirection({ x: 0, y: 1 });
        if (dy < 0 && dir.y !== 1)  setDirection({ x: 0, y: -1 });
    }
}, { passive: true });

document.getElementById('start').addEventListener('click', startGame);

window.addEventListener('resize', resizeCanvas);

resizeCanvas();
draw();