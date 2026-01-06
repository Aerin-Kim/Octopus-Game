const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const sizeElement = document.getElementById('size');
const timeElement = document.getElementById('time');
const gameOverDiv = document.getElementById('gameOver');
const gameOverText = document.getElementById('gameOverText');

// 寃뚯엫 ?곹깭
let gameState = {
    score: 0,
    octopusSize: 1,
    gameTime: 0,
    isGameOver: false,
    isWin: false
};

// 臾몄뼱 媛앹껜
const octopus = {
    x: canvas.width / 2,
    y: canvas.height / 2,
    size: 30,
    speed: 5,
    color: '#FF69B4'
};

// ???낅젰
const keys = {};
document.addEventListener('keydown', (e) => {
    keys[e.key] = true;
});
document.addEventListener('keyup', (e) => {
    keys[e.key] = false;
});

// 癒뱀씠 諛곗뿴 (寃? 議곌컻, ?묒? 臾쇨퀬湲? ?덉슦)
const foods = [];
const foodTypes = [
    { name: '?덉슦', size: 15, points: 50, color: '#FFB6C1', spawnRate: 0.4 },
    { name: '?묒? 臾쇨퀬湲?, size: 20, points: 100, color: '#87CEEB', spawnRate: 0.3 },
    { name: '議곌컻', size: 25, points: 150, color: '#FFF8DC', spawnRate: 0.2 },
    { name: '寃?, size: 30, points: 200, color: '#FF6347', spawnRate: 0.1 }
];

// 泥쒖쟻 諛곗뿴
const predators = [];
const predatorTypes = [
    { name: '臾쇨컻', size: 40, damage: 50, spawnInterval: 30000, color: '#8B7355' },
    { name: '諛붾떎?쒕쾾', size: 50, damage: 150, spawnInterval: 60000, color: '#696969' },
    { name: '?곸뼱', size: 80, damage: 9999, spawnInterval: 120000, color: '#708090' }
];

let lastFoodSpawn = 0;
let lastPredatorSpawn = {
    '臾쇨컻': 0,
    '諛붾떎?쒕쾾': 0,
    '?곸뼱': 0
};
let gameStartTime = Date.now();

// 諛곌꼍 ?붿냼 (?댁큹, ??
const backgroundElements = [];
for (let i = 0; i < 20; i++) {
    backgroundElements.push({
        x: Math.random() * canvas.width,
        y: canvas.height - 50 - Math.random() * 100,
        type: Math.random() > 0.5 ? 'seaweed' : 'rock',
        size: 20 + Math.random() * 30
    });
}

// 臾몄뼱 洹몃━湲?
function drawOctopus(x, y, size) {
    ctx.save();
    ctx.translate(x, y);
    
    // 紐명넻
    ctx.fillStyle = octopus.color;
    ctx.beginPath();
    ctx.arc(0, 0, size * 0.6, 0, Math.PI * 2);
    ctx.fill();
    
    // ??
    ctx.fillStyle = 'white';
    ctx.beginPath();
    ctx.arc(-size * 0.2, -size * 0.1, size * 0.15, 0, Math.PI * 2);
    ctx.arc(size * 0.2, -size * 0.1, size * 0.15, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.fillStyle = 'black';
    ctx.beginPath();
    ctx.arc(-size * 0.2, -size * 0.1, size * 0.08, 0, Math.PI * 2);
    ctx.arc(size * 0.2, -size * 0.1, size * 0.08, 0, Math.PI * 2);
    ctx.fill();
    
    // ??(?껊뒗 紐⑥뼇)
    ctx.strokeStyle = 'black';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, size * 0.2, size * 0.15, 0, Math.PI);
    ctx.stroke();
    
    // ?ㅻ━ (8媛?
    ctx.fillStyle = octopus.color;
    for (let i = 0; i < 8; i++) {
        const angle = (Math.PI * 2 / 8) * i;
        ctx.save();
        ctx.translate(Math.cos(angle) * size * 0.5, Math.sin(angle) * size * 0.5);
        ctx.beginPath();
        ctx.ellipse(0, 0, size * 0.15, size * 0.4, angle, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
    
    ctx.restore();
}

// ?덉슦 洹몃━湲?
function drawShrimp(x, y, size) {
    ctx.save();
    ctx.translate(x, y);
    
    // 紐명넻
    ctx.fillStyle = '#FFB6C1';
    ctx.beginPath();
    ctx.ellipse(0, 0, size * 0.6, size * 0.4, 0, 0, Math.PI * 2);
    ctx.fill();
    
    // ??
    ctx.fillStyle = 'black';
    ctx.beginPath();
    ctx.arc(-size * 0.3, -size * 0.2, size * 0.1, 0, Math.PI * 2);
    ctx.fill();
    
    // ?ㅻ━
    ctx.strokeStyle = '#FFB6C1';
    ctx.lineWidth = 2;
    for (let i = 0; i < 5; i++) {
        ctx.beginPath();
        ctx.moveTo(-size * 0.2 + i * size * 0.1, size * 0.2);
        ctx.lineTo(-size * 0.2 + i * size * 0.1, size * 0.4);
        ctx.stroke();
    }
    
    ctx.restore();
}

// ?묒? 臾쇨퀬湲?洹몃━湲?
function drawSmallFish(x, y, size) {
    ctx.save();
    ctx.translate(x, y);
    
    // 紐명넻
    ctx.fillStyle = '#87CEEB';
    ctx.beginPath();
    ctx.ellipse(0, 0, size * 0.7, size * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();
    
    // ??
    ctx.fillStyle = 'white';
    ctx.beginPath();
    ctx.arc(size * 0.2, -size * 0.1, size * 0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'black';
    ctx.beginPath();
    ctx.arc(size * 0.2, -size * 0.1, size * 0.08, 0, Math.PI * 2);
    ctx.fill();
    
    // 吏?먮윭誘?
    ctx.fillStyle = '#5F9EA0';
    ctx.beginPath();
    ctx.moveTo(-size * 0.5, 0);
    ctx.lineTo(-size * 0.3, -size * 0.3);
    ctx.lineTo(-size * 0.1, 0);
    ctx.closePath();
    ctx.fill();
    
    ctx.beginPath();
    ctx.moveTo(-size * 0.5, 0);
    ctx.lineTo(-size * 0.3, size * 0.3);
    ctx.lineTo(-size * 0.1, 0);
    ctx.closePath();
    ctx.fill();
    
    ctx.restore();
}

// 議곌컻 洹몃━湲?
function drawClam(x, y, size) {
    ctx.save();
    ctx.translate(x, y);
    
    // 議곌컻 猿띿쭏
    ctx.fillStyle = '#FFF8DC';
    ctx.beginPath();
    ctx.ellipse(0, 0, size * 0.6, size * 0.4, 0, 0, Math.PI * 2);
    ctx.fill();
    
    // ??
    ctx.strokeStyle = '#DAA520';
    ctx.lineWidth = 2;
    for (let i = 0; i < 5; i++) {
        ctx.beginPath();
        ctx.moveTo(-size * 0.6, -size * 0.3 + i * size * 0.15);
        ctx.lineTo(size * 0.6, -size * 0.3 + i * size * 0.15);
        ctx.stroke();
    }
    
    // ??
    ctx.fillStyle = 'black';
    ctx.beginPath();
    ctx.arc(0, -size * 0.1, size * 0.08, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.restore();
}

// 寃?洹몃━湲?
function drawCrab(x, y, size) {
    ctx.save();
    ctx.translate(x, y);
    
    // 紐명넻
    ctx.fillStyle = '#FF6347';
    ctx.beginPath();
    ctx.arc(0, 0, size * 0.5, 0, Math.PI * 2);
    ctx.fill();
    
    // ??
    ctx.fillStyle = 'black';
    ctx.beginPath();
    ctx.arc(-size * 0.2, -size * 0.2, size * 0.1, 0, Math.PI * 2);
    ctx.arc(size * 0.2, -size * 0.2, size * 0.1, 0, Math.PI * 2);
    ctx.fill();
    
    // 吏묎쾶
    ctx.fillStyle = '#FF6347';
    ctx.beginPath();
    ctx.arc(-size * 0.6, 0, size * 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(size * 0.6, 0, size * 0.2, 0, Math.PI * 2);
    ctx.fill();
    
    // ?ㅻ━
    ctx.strokeStyle = '#FF6347';
    ctx.lineWidth = 3;
    for (let i = 0; i < 4; i++) {
        const angle = (Math.PI / 3) * (i - 1.5);
        ctx.beginPath();
        ctx.moveTo(Math.cos(angle) * size * 0.4, Math.sin(angle) * size * 0.4);
        ctx.lineTo(Math.cos(angle) * size * 0.8, Math.sin(angle) * size * 0.8);
        ctx.stroke();
    }
    
    ctx.restore();
}

// 臾쇨컻 洹몃━湲?
function drawSeal(x, y, size) {
    ctx.save();
    ctx.translate(x, y);
    
    // 紐명넻
    ctx.fillStyle = '#8B7355';
    ctx.beginPath();
    ctx.ellipse(0, 0, size * 0.6, size * 0.4, 0, 0, Math.PI * 2);
    ctx.fill();
    
    // 癒몃━
    ctx.beginPath();
    ctx.arc(size * 0.3, 0, size * 0.3, 0, Math.PI * 2);
    ctx.fill();
    
    // ??
    ctx.fillStyle = 'black';
    ctx.beginPath();
    ctx.arc(size * 0.4, -size * 0.1, size * 0.08, 0, Math.PI * 2);
    ctx.fill();
    
    // 吏?먮윭誘?
    ctx.fillStyle = '#8B7355';
    ctx.beginPath();
    ctx.moveTo(-size * 0.4, 0);
    ctx.lineTo(-size * 0.6, -size * 0.2);
    ctx.lineTo(-size * 0.5, 0);
    ctx.closePath();
    ctx.fill();
    
    ctx.restore();
}

// 諛붾떎?쒕쾾 洹몃━湲?
function drawSeaLeopard(x, y, size) {
    ctx.save();
    ctx.translate(x, y);
    
    // 紐명넻
    ctx.fillStyle = '#696969';
    ctx.beginPath();
    ctx.ellipse(0, 0, size * 0.7, size * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();
    
    // 癒몃━
    ctx.beginPath();
    ctx.arc(size * 0.35, 0, size * 0.35, 0, Math.PI * 2);
    ctx.fill();
    
    // ??
    ctx.fillStyle = 'black';
    ctx.beginPath();
    ctx.arc(size * 0.45, -size * 0.1, size * 0.1, 0, Math.PI * 2);
    ctx.fill();
    
    // 諛섏젏
    ctx.fillStyle = '#808080';
    for (let i = 0; i < 5; i++) {
        ctx.beginPath();
        ctx.arc(-size * 0.3 + i * size * 0.15, Math.sin(i) * size * 0.2, size * 0.08, 0, Math.PI * 2);
        ctx.fill();
    }
    
    ctx.restore();
}

// ?곸뼱 洹몃━湲?
function drawShark(x, y, size) {
    ctx.save();
    ctx.translate(x, y);
    
    // 紐명넻
    ctx.fillStyle = '#708090';
    ctx.beginPath();
    ctx.ellipse(0, 0, size * 0.8, size * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();
    
    // 癒몃━
    ctx.beginPath();
    ctx.arc(size * 0.4, 0, size * 0.4, 0, Math.PI * 2);
    ctx.fill();
    
    // ??
    ctx.fillStyle = 'black';
    ctx.beginPath();
    ctx.arc(size * 0.5, 0, size * 0.25, 0, Math.PI * 2);
    ctx.fill();
    
    // ?대묠
    ctx.fillStyle = 'white';
    for (let i = 0; i < 5; i++) {
        ctx.beginPath();
        ctx.moveTo(size * 0.5, -size * 0.15 + i * size * 0.075);
        ctx.lineTo(size * 0.6, -size * 0.1 + i * size * 0.075);
        ctx.lineTo(size * 0.55, -size * 0.12 + i * size * 0.075);
        ctx.closePath();
        ctx.fill();
    }
    
    // 吏?먮윭誘?
    ctx.fillStyle = '#708090';
    ctx.beginPath();
    ctx.moveTo(-size * 0.5, 0);
    ctx.lineTo(-size * 0.7, -size * 0.3);
    ctx.lineTo(-size * 0.6, 0);
    ctx.closePath();
    ctx.fill();
    
    ctx.beginPath();
    ctx.moveTo(-size * 0.5, 0);
    ctx.lineTo(-size * 0.7, size * 0.3);
    ctx.lineTo(-size * 0.6, 0);
    ctx.closePath();
    ctx.fill();
    
    // ?깆??먮윭誘?
    ctx.beginPath();
    ctx.moveTo(size * 0.1, -size * 0.3);
    ctx.lineTo(size * 0.2, -size * 0.5);
    ctx.lineTo(size * 0.15, -size * 0.3);
    ctx.closePath();
    ctx.fill();
    
    ctx.restore();
}

// ?댁큹 洹몃━湲?
function drawSeaweed(x, y, size) {
    ctx.save();
    ctx.translate(x, y);
    
    ctx.strokeStyle = '#228B22';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    for (let i = 0; i < 10; i++) {
        const wave = Math.sin(i * 0.5) * 5;
        ctx.lineTo(wave, -i * size * 0.1);
    }
    ctx.stroke();
    
    // ??
    ctx.fillStyle = '#32CD32';
    for (let i = 0; i < 5; i++) {
        ctx.beginPath();
        ctx.ellipse(Math.sin(i * 0.8) * 8, -i * size * 0.15, 5, 10, Math.sin(i * 0.8), 0, Math.PI * 2);
        ctx.fill();
    }
    
    ctx.restore();
}

// ??洹몃━湲?
function drawRock(x, y, size) {
    ctx.save();
    ctx.translate(x, y);
    
    ctx.fillStyle = '#696969';
    ctx.beginPath();
    ctx.arc(0, 0, size, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.fillStyle = '#808080';
    ctx.beginPath();
    ctx.arc(-size * 0.3, -size * 0.3, size * 0.3, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.restore();
}

// 癒뱀씠 洹몃━湲?
function drawFood(food) {
    switch(food.type) {
        case '?덉슦':
            drawShrimp(food.x, food.y, food.size);
            break;
        case '?묒? 臾쇨퀬湲?:
            drawSmallFish(food.x, food.y, food.size);
            break;
        case '議곌컻':
            drawClam(food.x, food.y, food.size);
            break;
        case '寃?:
            drawCrab(food.x, food.y, food.size);
            break;
    }
}

// 泥쒖쟻 洹몃━湲?
function drawPredator(predator) {
    switch(predator.type) {
        case '臾쇨컻':
            drawSeal(predator.x, predator.y, predator.size);
            break;
        case '諛붾떎?쒕쾾':
            drawSeaLeopard(predator.x, predator.y, predator.size);
            break;
        case '?곸뼱':
            drawShark(predator.x, predator.y, predator.size);
            break;
    }
}

// 異⑸룎 媛먯?
function checkCollision(x1, y1, size1, x2, y2, size2) {
    const dx = x1 - x2;
    const dy = y1 - y2;
    const distance = Math.sqrt(dx * dx + dy * dy);
    return distance < (size1 + size2) / 2;
}

// 癒뱀씠 ?ㅽ룿
function spawnFood() {
    if (gameState.gameTime - lastFoodSpawn < 1000) return;
    
    const rand = Math.random();
    let cumulativeRate = 0;
    let selectedType = null;
    
    for (const type of foodTypes) {
        cumulativeRate += type.spawnRate;
        if (rand <= cumulativeRate) {
            selectedType = type;
            break;
        }
    }
    
    if (selectedType) {
        foods.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            size: selectedType.size,
            type: selectedType.name,
            points: selectedType.points,
            speed: 1 + Math.random() * 2,
            direction: Math.random() * Math.PI * 2
        });
        lastFoodSpawn = gameState.gameTime;
    }
}

// 泥쒖쟻 ?ㅽ룿
function spawnPredator() {
    for (const predatorType of predatorTypes) {
        const timeSinceLastSpawn = gameState.gameTime - lastPredatorSpawn[predatorType.name];
        if (timeSinceLastSpawn >= predatorType.spawnInterval) {
            const side = Math.random() > 0.5 ? 'left' : 'right';
            predators.push({
                x: side === 'left' ? -predatorType.size : canvas.width + predatorType.size,
                y: Math.random() * canvas.height,
                size: predatorType.size,
                type: predatorType.name,
                damage: predatorType.damage,
                speed: 2 + Math.random() * 2,
                direction: side === 'left' ? 0 : Math.PI
            });
            lastPredatorSpawn[predatorType.name] = gameState.gameTime;
        }
    }
}

// 寃뚯엫 ?낅뜲?댄듃
function update() {
    if (gameState.isGameOver || gameState.isWin) return;
    
    gameState.gameTime += 16.67; // ??60fps
    
    // 臾몄뼱 ?대룞
    if (keys['ArrowUp'] && octopus.y > octopus.size) {
        octopus.y -= octopus.speed;
    }
    if (keys['ArrowDown'] && octopus.y < canvas.height - octopus.size) {
        octopus.y += octopus.speed;
    }
    if (keys['ArrowLeft'] && octopus.x > octopus.size) {
        octopus.x -= octopus.speed;
    }
    if (keys['ArrowRight'] && octopus.x < canvas.width - octopus.size) {
        octopus.x += octopus.speed;
    }
    
    // 癒뱀씠 ?ㅽ룿
    spawnFood();
    
    // 泥쒖쟻 ?ㅽ룿 (1遺??꾨???
    if (gameState.gameTime >= 60000) {
        spawnPredator();
    }
    
    // 癒뱀씠 ?대룞 諛?異⑸룎 泥댄겕
    for (let i = foods.length - 1; i >= 0; i--) {
        const food = foods[i];
        food.x += Math.cos(food.direction) * food.speed;
        food.y += Math.sin(food.direction) * food.speed;
        
        // 寃쎄퀎 泥댄겕
        if (food.x < 0 || food.x > canvas.width || food.y < 0 || food.y > canvas.height) {
            foods.splice(i, 1);
            continue;
        }
        
        // 臾몄뼱媛 癒뱀씠蹂대떎 ?щ㈃ 癒뱀쓣 ???덉쓬
        if (octopus.size >= food.size && checkCollision(octopus.x, octopus.y, octopus.size, food.x, food.y, food.size)) {
            gameState.score += food.points;
            octopus.size += 2;
            gameState.octopusSize = octopus.size;
            foods.splice(i, 1);
        }
    }
    
    // 泥쒖쟻 ?대룞 諛?異⑸룎 泥댄겕
    for (let i = predators.length - 1; i >= 0; i--) {
        const predator = predators[i];
        predator.x += Math.cos(predator.direction) * predator.speed;
        
        // 寃쎄퀎 泥댄겕
        if (predator.x < -predator.size * 2 || predator.x > canvas.width + predator.size * 2) {
            predators.splice(i, 1);
            continue;
        }
        
        // 異⑸룎 泥댄겕
        if (checkCollision(octopus.x, octopus.y, octopus.size, predator.x, predator.y, predator.size)) {
            if (predator.type === '?곸뼱') {
                gameState.isGameOver = true;
                gameOverText.textContent = '寃뚯엫 ?ㅻ쾭! ?곸뼱?먭쾶 ?≫삍?듬땲??';
                gameOverDiv.style.display = 'block';
            } else {
                gameState.score -= predator.damage;
                if (gameState.score < 0) gameState.score = 0;
                predators.splice(i, 1);
                
                if (gameState.score === 0) {
                    gameState.isGameOver = true;
                    gameOverText.textContent = '寃뚯엫 ?ㅻ쾭! ?먯닔媛 0?먯씠 ?섏뿀?듬땲??';
                    gameOverDiv.style.display = 'block';
                }
            }
        }
    }
    
    // ?밸━ 議곌굔
    if (gameState.score >= 2000) {
        gameState.isWin = true;
        gameOverText.textContent = '異뺥븯?⑸땲?? 2000?먯쓣 ?ъ꽦?덉뒿?덈떎!';
        gameOverDiv.style.display = 'block';
    }
    
    // UI ?낅뜲?댄듃
    scoreElement.textContent = gameState.score;
    sizeElement.textContent = Math.floor(octopus.size / 10);
    timeElement.textContent = Math.floor(gameState.gameTime / 1000);
}

// ?뚮뜑留?
function render() {
    // 諛곌꼍 洹몃━湲?
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // ?댁큹? ??洹몃━湲?
    backgroundElements.forEach(element => {
        if (element.type === 'seaweed') {
            drawSeaweed(element.x, element.y, element.size);
        } else {
            drawRock(element.x, element.y, element.size);
        }
    });
    
    // 癒뱀씠 洹몃━湲?
    foods.forEach(food => {
        drawFood(food);
    });
    
    // 泥쒖쟻 洹몃━湲?
    predators.forEach(predator => {
        drawPredator(predator);
    });
    
    // 臾몄뼱 洹몃━湲?
    drawOctopus(octopus.x, octopus.y, octopus.size);
}

// 寃뚯엫 猷⑦봽
function gameLoop() {
    update();
    render();
    requestAnimationFrame(gameLoop);
}

// 寃뚯엫 ?ъ떆??
function restartGame() {
    gameState.score = 0;
    gameState.octopusSize = 1;
    gameState.gameTime = 0;
    gameState.isGameOver = false;
    gameState.isWin = false;
    
    octopus.x = canvas.width / 2;
    octopus.y = canvas.height / 2;
    octopus.size = 30;
    
    foods.length = 0;
    predators.length = 0;
    
    lastFoodSpawn = 0;
    lastPredatorSpawn = {
        '臾쇨컻': 0,
        '諛붾떎?쒕쾾': 0,
        '?곸뼱': 0
    };
    gameStartTime = Date.now();
    
    gameOverDiv.style.display = 'none';
}

// 寃뚯엫 ?쒖옉
gameStartTime = Date.now();
gameLoop();
