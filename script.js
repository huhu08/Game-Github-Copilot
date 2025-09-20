// Pong game settings
const canvas = document.getElementById('pong');
const ctx = canvas.getContext('2d');

const WIDTH = canvas.width;
const HEIGHT = canvas.height;

const PADDLE_WIDTH = 12;
const PADDLE_HEIGHT = 90;
const BALL_SIZE = 16;

const PADDLE_MARGIN = 18;
const PLAYER_COLOR = '#00ffe7';
const AI_COLOR = '#ff3c3c';
const BALL_COLOR = '#fff';

// Paddle objects
const player = {
    x: PADDLE_MARGIN,
    y: HEIGHT/2 - PADDLE_HEIGHT/2,
    width: PADDLE_WIDTH,
    height: PADDLE_HEIGHT,
    color: PLAYER_COLOR
};

const ai = {
    x: WIDTH - PADDLE_MARGIN - PADDLE_WIDTH,
    y: HEIGHT/2 - PADDLE_HEIGHT/2,
    width: PADDLE_WIDTH,
    height: PADDLE_HEIGHT,
    color: AI_COLOR,
    speed: 4
};

// Ball object
const ball = {
    x: WIDTH/2 - BALL_SIZE/2,
    y: HEIGHT/2 - BALL_SIZE/2,
    size: BALL_SIZE,
    speed: 6,
    velX: 6, // initial velocity X
    velY: 4 // initial velocity Y
};

// Draw functions
function drawRect(x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
}

function drawCircle(x, y, r, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, 2 * Math.PI, false);
    ctx.closePath();
    ctx.fill();
}

function drawNet() {
    ctx.setLineDash([10, 12]);
    ctx.strokeStyle = '#444';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(WIDTH/2, 0);
    ctx.lineTo(WIDTH/2, HEIGHT);
    ctx.stroke();
    ctx.setLineDash([]);
}

function draw() {
    // Clear canvas
    drawRect(0, 0, WIDTH, HEIGHT, '#111');

    drawNet();

    // Draw paddles
    drawRect(player.x, player.y, player.width, player.height, player.color);
    drawRect(ai.x, ai.y, ai.width, ai.height, ai.color);

    // Draw ball
    drawCircle(ball.x + ball.size/2, ball.y + ball.size/2, ball.size/2, BALL_COLOR);
}

// Game logic
function resetBall() {
    ball.x = WIDTH/2 - BALL_SIZE/2;
    ball.y = HEIGHT/2 - BALL_SIZE/2;
    // Randomize direction
    ball.velX = (Math.random() > 0.5 ? 1 : -1) * ball.speed;
    ball.velY = (Math.random() > 0.5 ? 1 : -1) * (Math.random() * 2 + 3);
}

function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
}

function update() {
    // Move ball
    ball.x += ball.velX;
    ball.y += ball.velY;

    // Wall collision (top and bottom)
    if (ball.y <= 0) {
        ball.y = 0;
        ball.velY *= -1;
    }
    if (ball.y + ball.size >= HEIGHT) {
        ball.y = HEIGHT - ball.size;
        ball.velY *= -1;
    }

    // Paddle collision
    // Player
    if (ball.x <= player.x + player.width &&
        ball.x >= player.x &&
        ball.y + ball.size > player.y &&
        ball.y < player.y + player.height) {
        ball.x = player.x + player.width; // reposition outside paddle
        ball.velX *= -1;
        // Add some "spin" based on hit position
        let collidePoint = (ball.y + ball.size/2) - (player.y + player.height/2);
        collidePoint = collidePoint / (player.height/2);
        ball.velY = collidePoint * ball.speed * 1.2;
    }

    // AI
    if (ball.x + ball.size >= ai.x &&
        ball.x + ball.size <= ai.x + ai.width &&
        ball.y + ball.size > ai.y &&
        ball.y < ai.y + ai.height) {
        ball.x = ai.x - ball.size; // reposition outside paddle
        ball.velX *= -1;
        let collidePoint = (ball.y + ball.size/2) - (ai.y + ai.height/2);
        collidePoint = collidePoint / (ai.height/2);
        ball.velY = collidePoint * ball.speed * 1.2;
    }

    // Score conditions (ball out of bounds)
    if (ball.x < 0 || ball.x > WIDTH) {
        resetBall();
    }

    // AI movement: simple tracking with a little delay
    let aiCenter = ai.y + ai.height/2;
    if (aiCenter < ball.y + ball.size/2 - 10) {
        ai.y += ai.speed;
    } else if (aiCenter > ball.y + ball.size/2 + 10) {
        ai.y -= ai.speed;
    }
    ai.y = clamp(ai.y, 0, HEIGHT - ai.height);
}

// Mouse control for player paddle
canvas.addEventListener('mousemove', function(e) {
    const rect = canvas.getBoundingClientRect();
    const mouseY = e.clientY - rect.top;
    player.y = clamp(mouseY - player.height/2, 0, HEIGHT - player.height);
});

// Main game loop
function game() {
    update();
    draw();
    requestAnimationFrame(game);
}

// Start the game
resetBall();
game();