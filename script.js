/**
 * Sweet Lottery Generator Logic
 */

let currentGameType = 'ssq'; // Default to Double Color Ball
let currentGenMode = 'direct'; // 'direct' or 'seed'

// Game Configs
const GAMES = {
    ssq: {
        name: '双色球',
        frontZone: { count: 6, max: 33, class: 'red' },
        backZone: { count: 1, max: 16, class: 'blue' }
    },
    dlt: {
        name: '大乐透',
        frontZone: { count: 5, max: 35, class: 'red' },
        backZone: { count: 2, max: 12, class: 'blue' }
    }
};

function setGame(type) {
    currentGameType = type;
    document.querySelectorAll('.type-btn').forEach(btn => btn.classList.remove('active'));
    document.querySelector(`.type-btn[data-type="${type}"]`).classList.add('active');

    resetDisplay();
}

function setMode(mode) {
    currentGenMode = mode;
    resetDisplay();
}

function resetDisplay() {
    const container = document.getElementById('balls-container');
    container.innerHTML = '<div class="placeholder-text">准备生成 ' + GAMES[currentGameType].name + ' (' + (currentGenMode === 'direct' ? '直选' : '幸运种子') + ') 号码...</div>';
    document.getElementById('message-box').innerText = '';
}

function generateLottery() {
    const inputs = [
        document.getElementById('userBirthday').value,
        document.getElementById('partnerBirthday').value,
        document.getElementById('anniversaryDate').value
    ];

    const validDates = inputs.filter(date => date !== "");
    const game = GAMES[currentGameType];

    let frontResult, backResult;

    if (currentGenMode === 'direct') {
        const luckyNumbers = extractNumbersFromDates(validDates);
        frontResult = generateZoneNumbersDirect(game.frontZone.count, game.frontZone.max, luckyNumbers);
        backResult = generateZoneNumbersDirect(game.backZone.count, game.backZone.max, luckyNumbers);
    } else {
        // Lucky Seed Mode
        // Use dates to seed random generator
        const seedStr = validDates.join('') + Date.now(); // Add entropy so clicking again changes result
        const seededRng = new SeededRNG(seedStr);

        frontResult = generateZoneNumbersSeeded(game.frontZone.count, game.frontZone.max, seededRng);
        backResult = generateZoneNumbersSeeded(game.backZone.count, game.backZone.max, seededRng);
    }

    displayResults(frontResult, backResult, game);
}

// Direct Mode Logic
function extractNumbersFromDates(dates) {
    let numbers = new Set();
    dates.forEach(dateStr => {
        const parts = dateStr.split('-');
        if (parts.length === 3) {
            const month = parseInt(parts[1], 10);
            const day = parseInt(parts[2], 10);
            numbers.add(month);
            numbers.add(day);
        }
    });
    return Array.from(numbers);
}

function generateZoneNumbersDirect(count, max, preferredNumbers) {
    let result = new Set();

    // 1. Try to use preferred numbers first
    const candidates = preferredNumbers.filter(n => n >= 1 && n <= max);
    shuffleArray(candidates); // Mix them up a bit

    for (let num of candidates) {
        if (result.size < count) {
            result.add(num);
        } else {
            break;
        }
    }

    // 2. Fill with random
    while (result.size < count) {
        const randomNum = Math.floor(Math.random() * max) + 1;
        result.add(randomNum);
    }

    return Array.from(result).sort((a, b) => a - b);
}

// Seeded Mode Logic & Utils
class SeededRNG {
    constructor(seedStr) {
        // Simple hash to integer
        let hash = 0;
        if (seedStr.length === 0) {
            this.seed = Math.random() * 2147483647;
            return;
        }
        for (let i = 0; i < seedStr.length; i++) {
            const char = seedStr.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash |= 0;
        }
        this.seed = Math.abs(hash);
    }

    // Simple LCG
    nextFloat() {
        this.seed = (this.seed * 9301 + 49297) % 233280;
        return this.seed / 233280;
    }
}

function generateZoneNumbersSeeded(count, max, rng) {
    let result = new Set();
    // Safety break loop
    let attempts = 0;
    while (result.size < count && attempts < 1000) {
        const randomNum = Math.floor(rng.nextFloat() * max) + 1;
        result.add(randomNum);
        attempts++;
    }
    return Array.from(result).sort((a, b) => a - b);
}

function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
}

function displayResults(frontNums, backNums, game) {
    const container = document.getElementById('balls-container');
    container.innerHTML = ''; // Clear

    let delay = 0;

    // Render Front Balls
    frontNums.forEach(num => {
        const ball = createBallElement(num, game.frontZone.class, delay);
        container.appendChild(ball);
        delay += 100;
    });

    // Render Back Balls
    backNums.forEach(num => {
        const ball = createBallElement(num, game.backZone.class, delay);
        container.appendChild(ball);
        delay += 100;
    });

    // Message
    const msgBox = document.getElementById('message-box');
    const msg = getRandomSweetMessage();
    msgBox.innerText = msg;
}

function createBallElement(num, className, delayMs) {
    const div = document.createElement('div');
    div.className = `ball ${className}`;
    div.innerText = num.toString().padStart(2, '0');
    div.style.animationDelay = `${delayMs}ms`;
    return div;
}

function getRandomSweetMessage() {
    const messages = [
        "愿这份好运与爱同在 💖",
        "每一个数字都是爱的印记 ✨",
        "好运正在向你奔赴而来 🍀",
        "今天的你也是甜甜的呢 🍬",
        "希望能中个大奖给亲爱的买礼物 🎁"
    ];
    return messages[Math.floor(Math.random() * messages.length)];
}
