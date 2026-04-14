// ============ CONFIG =================
const TILE = 48;
const GRAVITY = 2600;
const MOVE_SPEED = 220;
const JUMP_V = -760;
const CANVAS_WIDTH = 960;

// ================= TECLAS (padrão) =================
const DEFAULT_KEYS = { left: 'KeyA', right: 'KeyD', jump: 'Space' };
let keyMap = loadKeys();

function loadKeys() {
  const saved = localStorage.getItem('pikarun_keys');
  return saved ? JSON.parse(saved) : { ...DEFAULT_KEYS };
}

function saveKeys() {
  localStorage.setItem('pikarun_keys', JSON.stringify(keyMap));
}

function keyLabel(code) {
  const labels = {
    'KeyA': 'A', 'KeyB': 'B', 'KeyC': 'C', 'KeyD': 'D', 'KeyE': 'E',
    'KeyF': 'F', 'KeyG': 'G', 'KeyH': 'H', 'KeyI': 'I', 'KeyJ': 'J',
    'KeyK': 'K', 'KeyL': 'L', 'KeyM': 'M', 'KeyN': 'N', 'KeyO': 'O',
    'KeyP': 'P', 'KeyQ': 'Q', 'KeyR': 'R', 'KeyS': 'S', 'KeyT': 'T',
    'KeyU': 'U', 'KeyV': 'V', 'KeyW': 'W', 'KeyX': 'X', 'KeyY': 'Y',
    'KeyZ': 'Z', 'Space': 'ESPAÇO', 'ArrowLeft': '←', 'ArrowRight': '→',
    'ArrowUp': '↑', 'ArrowDown': '↓', 'ShiftLeft': 'SHIFT ESQ',
    'ShiftRight': 'SHIFT DIR', 'Enter': 'ENTER'
  };
  return labels[code] || code;
}

// ================= MENU =================
const menuScreen   = document.getElementById('menuScreen');
const configScreen = document.getElementById('configScreen');
const gameWrap     = document.getElementById('gameWrap');

const btnStart      = document.getElementById('btnStart');
const btnConfig     = document.getElementById('btnConfig');
const btnExit       = document.getElementById('btnExit');
const btnSaveConfig = document.getElementById('btnSaveConfig');
const btnBackConfig = document.getElementById('btnBackConfig');

const keyBtns = {
  left: document.getElementById('keyLeft'),
  right: document.getElementById('keyRight'),
  jump: document.getElementById('keyJump'),
};

function updateKeyLabels() {
  keyBtns.left.textContent  = keyLabel(keyMap.left);
  keyBtns.right.textContent = keyLabel(keyMap.right);
  keyBtns.jump.textContent  = keyLabel(keyMap.jump);
}

updateKeyLabels();

// ================= SELETOR DE FASE =================
let selectedPhase = 1;

function updatePhaseButtons() {
  for (let i = 1; i <= 5; i++) {
    const btn = document.getElementById(`phaseBtn${i}`);
    if (btn) btn.classList.toggle('active', i === selectedPhase);
  }
}

for (let i = 1; i <= 5; i++) {
  const btn = document.getElementById(`phaseBtn${i}`);
  if (btn) {
    btn.addEventListener('click', () => {
      selectedPhase = i;
      updatePhaseButtons();
    });
  }
}

updatePhaseButtons();

let listeningAction = null;

Object.entries(keyBtns).forEach(([action, btn]) => {
  btn.addEventListener('click', () => {
    Object.values(keyBtns).forEach(b => b.classList.remove('listening'));
    listeningAction = action;
    btn.classList.add('listening');
    btn.textContent = '...';
  });
});

document.addEventListener('keydown', e => {
  if (listeningAction) {
    e.preventDefault();
    keyMap[listeningAction] = e.code;
    keyBtns[listeningAction].classList.remove('listening');
    listeningAction = null;
    updateKeyLabels();
    return;
  }
  if (e.code === keyMap.left)  keys.left  = true;
  if (e.code === keyMap.right) keys.right = true;
  if (e.code === keyMap.jump)  jumpBuffer = JUMP_BUFFER_TIME;
});

document.addEventListener('keyup', e => {
  if (e.code === keyMap.left)  keys.left  = false;
  if (e.code === keyMap.right) keys.right = false;
});

btnStart.addEventListener('click', () => {
  menuScreen.style.animation = 'fadeOut 0.3s ease forwards';
  setTimeout(() => {
    menuScreen.classList.add('hidden');
    startGame(selectedPhase);
  }, 300);
});

btnConfig.addEventListener('click', () => {
  menuScreen.classList.add('hidden');
  configScreen.classList.remove('hidden');
});

btnExit.addEventListener('click', () => {
  location.reload();
});

btnSaveConfig.addEventListener('click', () => {
  saveKeys();
  configScreen.classList.add('hidden');
  menuScreen.classList.remove('hidden');
});

btnBackConfig.addEventListener('click', () => {
  keyMap = loadKeys();
  updateKeyLabels();
  configScreen.classList.add('hidden');
  menuScreen.classList.remove('hidden');
});

document.getElementById('menuBtn').addEventListener('click', () => {
  location.reload();
});

// ================= ELEMENTOS DO JOGO =================
const worldEl        = document.getElementById('world');
const scoreEl        = document.getElementById('score');
const livesEl        = document.getElementById('lives');
const phaseDisplayEl = document.getElementById('phaseDisplay');
const overlay        = document.getElementById('overlay');
const overlayTitle   = document.getElementById('overlayTitle');
const overlayScore   = document.getElementById('overlayScore');
const bgParallaxEl   = document.getElementById('bgParallax');
const phaseComplete  = document.getElementById('phaseComplete');
const phaseTitle     = document.getElementById('phaseTitle');
const phaseScoreEl   = document.getElementById('phaseScore');

// ================= ESTADO =================
let score = 0;
let lives = 3;
let running = false;
let isDying = false;
let currentPhase = 1;
const TOTAL_PHASES = 5;

let jumpBuffer = 0;
let coyoteTime = 0;
const JUMP_BUFFER_TIME = 0.12;
const COYOTE_TIME = 0.15;

const keys = { left: false, right: false };

// ================= PODERES =================
let powers = [];
let powerCount = 0; // quantidade de poderes = pizzas coletadas
const POWER_SPEED = 600;
let playerFacing = 1; // 1 = direita, -1 = esquerda

// ================= MAPAS DAS FASES =================
const levels = {

  1: [
    "......................................................................................................................................................................................",
    "..................................................................................................................................................................................",
    "................................G..................................G...........................................................C..........G...........................G............",
    "..................................................................................................................................................................................",
    "................................................................................................C.................................................................................",
    ".......................E....C..................................................................C...............C.....................................C......................C.......",
    "..............................................E............C..................................C.........E..............############.E..####...........................................",
    ".....................######.....................#####.......E......###.....E.................C...................###................##........####....................E...........",
    "..S.............E...........C......................C...........................C.................#############......................................######..####...#...#############F",
    "......................................................................................................................................................................................",
    "###########################################################################################################################################################################################",
    "###########################################################################################################################################################################################",
    "###########################################################################################################################################################################################"
  ],

  2: [
    "......................................................................................................................................................................................",
    "..................................................................................................................................................................................",
    "..............G..............G.......................................................................................................G.................G.............................",
    "..................................................................................................................................................................................",
    "..........C.......................C.......................................................C................................................................C.........................",
    "......E.........C.......E.............................................................................E.................C.....E.....................................E.............",
    "......####..................####..........E..........####.............E.......####.....C.......####..............####.............E.......####.............................####....",
    "....................E.................####.....E................####...................E...................####.................####.....E.....E.............................####....",
    "..S.............C.............................C..............C.......................C...........C.............................C.............................C.....F...............",
    "......................................................................................................................................................................................",
    "###########################################################################################################################################################################################",
    "###########################################################################################################################################################################################",
    "###########################################################################################################################################################################################"
  ],

  3: [
    "......................................................................................................................................................................................",
    "..................................................................................................................................................................................",
    "...G.........G..............G..........G.............................G..........G..............G..........G.............................G............................................",
    "..................................................................................................................................................................................",
    ".....C.....C.....C.....C.....C.....C.....C.....C.....C.....C.....C.....C.....C.....C.....C.....C.....C.....C.....C.....C.....C.....C.....C.....C.....C.....C.....C.....C......",
    "..............................................................................................................................................................................",
    "..####......####......####......####......####......####......####......####......####......####......####......####......####......####......####......####......####......####.....",
    "..............E...........E...........E...........E...........E...........E...................................E...........E...........E...........E...........E................",
    "..S.....C.....C.....C.....C.....C.....C.....C.....C.....C.....C.....C.....C.....C.....C.....C.....C.....C.....C.....C.....C.....C.....C.....C.....C.....C.....C.....C.....F...",
    "......................................................................................................................................................................................",
    "###########################################################################################################################################################################################",
    "###########################################################################################################################################################################################",
    "###########################################################################################################################################################################################"
  ],

  4: [
    ".M....................................................................................................................................................................................",
    "####..............................................................................................................................................................................",
    "...G.........G..............G..........G.............................G..........G..............G..........G.............................G............................................",
    "..................................................................................................................................................................................",
    ".....C.....C.....C.....C.....C.....C.....C.....C.....C.....C.....C.....C.....C.....C.....C.....C.....C.....C.....C.....C.....C.....C.....C.....C.....C.....C.....C.....C......",
    "..................................................................................................................................................................................",
    "..####......####......####......####......####......####......####......####......####......####......####......####......####......####......####......####......####......####.....",
    "..............E.....E.....E.....E.....E.....E.....E.....E.....E.....E.....E.....E.....E.....E.....E.....E.....E.....E.....E.....E.....E.....E.....E.....E.....E.....E..........",
    "..S.....C.....C.....C.....C.....C.....C.....C.....C.....C.....C.....C.....C.....C.....C.....C.....C.....C.....C.....C.....C.....C.....C.....C.....C.....C.....C.....C.....F...",
    "......................................................................................................................................................................................",
    "###########################################################################################################################################################################################",
    "###########################################################################################################################################################################################",
    "###########################################################################################################################################################################################"
  ],

  5: [
    "M.....................................................................................................................................................................................",
    "####..............................................................................................................................................................................",
    ".............P..............P..........P.............................P..........P..............P..........P.............................P............................................",
    "..................................................................................................................................................................................",
    ".....C.....C.....C.....C.....C.....C.....C.....C.....C.....C.....C.....C.....C.....C.....C.....C.....C.....C.....C.....C.....C.....C.....C.....C.....C.....C.....C.....C.............",
    "......................................................................................................................................................................................",
    "..####......####......####......####......####......####......####......####......####......####......####......####......####.............................................",
    "......................................................................................................................................................................................",
    "..S.....C.....C.....C.....C.....C.....C.....C.....C.....C.....C.....C.....C.....C.....C.....C.....C.....C.....C.....C.....C.....C.....C.....C.....C.....C.....C.....C.....F...",
    ".....................................................................................................................................B................................................",
    "###########################################################################################################################################################################################",
    "###########################################################################################################################################################################################",
    "###########################################################################################################################################################################################"
  ]
};

// ================= OBJETOS =================
let tiles = [], coins = [], enemies = [], bombs = [];
let player = null, finish = null;
const spawnPoint = { x: TILE * 2, y: 0 };

// ================= TAMANHO DO PLAYER =================
const PLAYER_VISUAL_W = TILE * 2.7;
const PLAYER_VISUAL_H = TILE * 2.7;
const PLAYER_W = TILE * 1.1;
const PLAYER_H = TILE * 1.5;
const PLAYER_OFFSET_X = (PLAYER_VISUAL_W - PLAYER_W) / 2;
const PLAYER_OFFSET_Y = PLAYER_VISUAL_H - PLAYER_H * 1.4;

// ================= HELPERS =================
function aabb(a, b) {
  return !(
    a.x + a.w <= b.x || a.x >= b.x + b.w ||
    a.y + a.h <= b.y || a.y >= b.y + b.h
  );
}

function collideTiles(box) {
  for (let t of tiles) if (aabb(box, t)) return t;
  return null;
}

// ================= CRIAÇÃO =================
function createTile(x, y, worldRows) {
  const el = document.createElement('div');
  const isGround = y >= (worldRows - 4) * TILE;
  el.className = isGround ? 'tile ground' : 'tile platform';
  el.style.left = x + 'px';
  el.style.top  = y + 'px';
  worldEl.appendChild(el);
  tiles.push({ x, y, w: TILE, h: TILE });
}

function createCoin(x, y) {
  const el = document.createElement('div');
  el.className = 'coin';
  el.style.left = x + TILE * 0.25 + 'px';
  el.style.top  = y + TILE * 0.1 + 'px';
  el.style.backgroundImage = 'url("./PASTA GIFS/img/Pizza.png")';
  el.style.backgroundSize = 'cover';
  el.style.backgroundRepeat = 'no-repeat';
  el.style.backgroundPosition = 'center';
  el.style.backgroundColor = 'transparent';
  el.style.border = 'none';
  worldEl.appendChild(el);
  coins.push({ x: x + TILE * 0.25, y: y + TILE * 0.1, w: TILE * 1.0, h: TILE * 1.0, el, collected: false });
}

function createFinish(x, y) {
  const el = document.createElement('div');
  el.className = 'tile';
  el.textContent = '🏁';
  el.style.left = x + 'px';
  el.style.top  = y + 'px';
  el.style.width = TILE * 3 + 'px';
  el.style.height = TILE * 3 + 'px';
  el.style.fontSize = '3rem';
  el.style.display = 'flex';
  el.style.alignItems = 'center';
  el.style.justifyContent = 'center';
  el.style.background = 'transparent';
  el.style.border = 'none';
  worldEl.appendChild(el);
  finish = { x, y, w: TILE * 3, h: TILE * 3 };
}

function createPower(x, y, dirX) {
  const el = document.createElement('div');
  el.style.position = 'absolute';
  el.style.left = x + 'px';
  el.style.top  = y + 'px';
  el.style.width  = TILE * 1.5 + 'px';
  el.style.height = TILE * 1.5 + 'px';
  el.style.backgroundImage = 'url("./PASTA GIFS/img/Poder Azul.png")';
  el.style.backgroundSize = 'cover';
  el.style.backgroundRepeat = 'no-repeat';
  el.style.backgroundPosition = 'center';
  el.style.imageRendering = 'pixelated';
  el.style.zIndex = '6';
  el.style.transform = dirX < 0 ? 'scaleX(-1)' : 'scaleX(1)';
  worldEl.appendChild(el);
  powers.push({ x, y, w: TILE * 1.5, h: TILE * 1.5, vx: POWER_SPEED * dirX, el, exploding: false, explodeTimer: 0 });
}

function explodePower(p) {
  if (p.exploding) return;
  p.exploding = true;
  p.explodeTimer = 0.4;
  p.vx = 0;
  p.el.style.width  = TILE * 2.5 + 'px';
  p.el.style.height = TILE * 2.5 + 'px';
  p.el.style.backgroundImage = 'url("./PASTA GIFS/img/Poder Azul Explosão.png")';
}

function createEnemy(x, y) {
  const el = document.createElement('div');
  el.className = 'enemy';
  el.style.position = 'absolute';
  el.style.left = x + 'px';
  el.style.top  = y + 'px';
  el.style.width  = TILE * 2.0 + 'px';
  el.style.height = TILE * 2.0 + 'px';
  el.style.backgroundImage = 'url("./PASTA GIFS/img/CupCake.gif")';
  el.style.backgroundSize = 'cover';
  el.style.backgroundRepeat = 'no-repeat';
  el.style.backgroundPosition = 'center';
  el.style.backgroundColor = 'transparent';
  el.style.border = 'none';
  el.style.imageRendering = 'pixelated';
  worldEl.appendChild(el);
  enemies.push({ x, y, w: TILE * 0.5, h: TILE * 1.6, vx: 10, vy: 0, type: 'normal', el });
}

function createEnemy2(x, y) {
  const el = document.createElement('div');
  el.className = 'enemy';
  el.style.position = 'absolute';
  el.style.left = x + 'px';
  el.style.top  = y + 'px';
  el.style.width  = TILE * 2.0 + 'px';
  el.style.height = TILE * 2.0 + 'px';
  el.style.backgroundImage = 'url("./PASTA GIFS/img/BaloonBoy.gif")';
  el.style.backgroundSize = 'cover';
  el.style.backgroundRepeat = 'no-repeat';
  el.style.backgroundPosition = 'center';
  el.style.backgroundColor = 'transparent';
  el.style.border = 'none';
  el.style.imageRendering = 'pixelated';
  worldEl.appendChild(el);
  enemies.push({ x, y, w: TILE * 2.0, h: TILE * 2.0, vx: 60, vy: 0, type: 'flying', baseY: y, waveTime: 0, bombTimer: 3, el });
}

function createEnemy3(x, y) {
  const el = document.createElement('div');
  el.className = 'enemy';
  el.style.position = 'absolute';
  el.style.left = x + 'px';
  el.style.top  = y + 'px';
  el.style.width  = TILE * 2.0 + 'px';
  el.style.height = TILE * 2.0 + 'px';
  el.style.backgroundImage = 'url("./PASTA GIFS/img/PhantomBalloonBoy.gif")';
  el.style.backgroundSize = 'cover';
  el.style.backgroundRepeat = 'no-repeat';
  el.style.backgroundPosition = 'center';
  el.style.backgroundColor = 'transparent';
  el.style.border = 'none';
  el.style.imageRendering = 'pixelated';
  worldEl.appendChild(el);
  enemies.push({ x, y, w: TILE * 2.0, h: TILE * 2.0, vx: 60, vy: 0, type: 'flying', baseY: y, waveTime: 0, bombTimer: 3, el });
}

function createEnemy4(x, y) {
  const el = document.createElement('div');
  el.className = 'enemy';
  el.style.position = 'absolute';
  el.style.left = x + 'px';
  el.style.top  = y + 'px';
  el.style.width  = TILE * 3.0 + 'px';
  el.style.height = TILE * 3.0 + 'px';
  el.style.backgroundImage = 'url("./PASTA GIFS/img/Puppet.gif")';
  el.style.backgroundSize = 'cover';
  el.style.backgroundRepeat = 'no-repeat';
  el.style.backgroundPosition = 'center';
  el.style.backgroundColor = 'transparent';
  el.style.border = 'none';
  el.style.imageRendering = 'pixelated';
  worldEl.appendChild(el);
  enemies.push({ x, y, w: TILE * 2.0, h: TILE * 3.0, vx: 0, vy: 0, type: 'puppet', el });
}

function createEnemy5(x, y) {
  const el = document.createElement('div');
  el.className = 'enemy';
  el.style.position = 'absolute';
  el.style.left = x + 'px';
  el.style.top  = y + 'px';
  el.style.width  = TILE * 4.0 + 'px';
  el.style.height = TILE * 4.0 + 'px';
  el.style.backgroundImage = 'url("./PASTA GIFS/img/MolteinFreddy.gif")';
  el.style.backgroundSize = 'cover';
  el.style.backgroundRepeat = 'no-repeat';
  el.style.backgroundPosition = 'center';
  el.style.backgroundColor = 'transparent';
  el.style.border = 'none';
  el.style.imageRendering = 'pixelated';
  worldEl.appendChild(el);

  const handEl = document.createElement('div');
  handEl.style.position = 'absolute';
  handEl.style.width  = TILE * 3.0 + 'px';
  handEl.style.height = TILE * 3.5 + 'px';
  handEl.style.backgroundImage = 'url("./PASTA GIFS/img/MolteinFreddyMão.gif")';
  handEl.style.backgroundSize = 'cover';
  handEl.style.backgroundRepeat = 'no-repeat';
  handEl.style.backgroundPosition = 'center';
  handEl.style.backgroundColor = 'transparent';
  handEl.style.border = 'none';
  handEl.style.imageRendering = 'pixelated';
  handEl.style.display = 'none';
  handEl.style.zIndex = '6';
  worldEl.appendChild(handEl);

  const warningEl = document.createElement('div');
  warningEl.style.position = 'absolute';
  warningEl.style.width  = TILE * 2.0 + 'px';
  warningEl.style.height = TILE * 0.3 + 'px';
  warningEl.style.backgroundColor = 'rgba(255, 50, 0, 0.7)';
  warningEl.style.borderRadius = '50%';
  warningEl.style.display = 'none';
  warningEl.style.zIndex = '6';
  worldEl.appendChild(warningEl);

  enemies.push({
    x, y,
    w: TILE * 2.5,
    h: TILE * 2.5,
    vx: 0, vy: 0,
    type: 'molten',
    el, handEl, warningEl,
    state: 'idle',
    stateTimer: 0,
    attackInterval: 2 + Math.random() * 2,
    handX: 0,
    handY: 0,
    didDamage: false,
  });
}

function createBomb(x, y, dirX) {
  const el = document.createElement('div');
  el.style.position = 'absolute';
  el.style.left = x + 'px';
  el.style.top  = y + 'px';
  el.style.width  = TILE * 2.0 + 'px';
  el.style.height = TILE * 2.0 + 'px';
  el.style.backgroundImage = 'url("./PASTA GIFS/img/Bomba.png")';
  el.style.backgroundSize = 'cover';
  el.style.backgroundRepeat = 'no-repeat';
  el.style.backgroundPosition = 'center';
  el.style.imageRendering = 'pixelated';
  el.style.zIndex = '4';
  worldEl.appendChild(el);
  bombs.push({ x, y, w: TILE * 2.0, h: TILE * 2.0, vx: dirX * 80, vy: -200, el });
}

function createPlayer(x, y) {
  const el = document.createElement('div');
  el.className = 'player';
  el.style.width  = PLAYER_VISUAL_W + 'px';
  el.style.height = PLAYER_VISUAL_H + 'px';
  el.style.backgroundImage = 'url("./PASTA GIFS/img/ChicaImovel.gif")';
  el.style.backgroundSize = 'cover';
  el.style.backgroundRepeat = 'no-repeat';
  el.style.backgroundPosition = 'center';
  el.style.zIndex = '5';
  worldEl.appendChild(el);
  const hx = x, hy = y - PLAYER_H;
  player = { x: hx, y: hy, w: PLAYER_W, h: PLAYER_H, vx: 0, vy: 0, onGround: false, el };
  updatePlayerDOM();
}

function updatePlayerDOM() {
  player.el.style.left = (player.x - PLAYER_OFFSET_X) + 'px';
  player.el.style.top  = (player.y - PLAYER_OFFSET_Y) + 'px';
}

// ================= BUILD =================
function buildLevel() {
  worldEl.innerHTML = '';
  tiles = []; coins = []; enemies = []; bombs = [];
  finish = null; player = null;

  const levelMap = levels[currentPhase];
  const worldRows = levelMap.length;
  const worldCols = levelMap[0].length;
  const worldWidth = worldCols * TILE;
  const worldHeight = worldRows * TILE;

  worldEl.style.width  = worldWidth + 'px';
  worldEl.style.height = worldHeight + 'px';

  spawnPoint.x = TILE * 2;
  spawnPoint.y = worldHeight - TILE * 4;

  if (currentPhase === 1) {
    bgParallaxEl.style.backgroundImage = 'url("./PASTA GIFS/img/FundoJogo (2).png")';
  } else if (currentPhase === 2) {
    bgParallaxEl.style.backgroundImage = 'url("./PASTA GIFS/img/FundoJogo (2).png")';
  } else if (currentPhase === 3) {
    bgParallaxEl.style.backgroundImage = 'url("./PASTA GIFS/img/FundoNoite.png")';
  } else if (currentPhase === 4) {
    bgParallaxEl.style.backgroundImage = 'url("./PASTA GIFS/img/FundoFrenteFábrica (2).png")';
  } else if (currentPhase === 5) {
    bgParallaxEl.style.backgroundImage = 'url("./PASTA GIFS/img/FundoFábrica (2).png")';
  }

  for (let r = 0; r < worldRows; r++) {
    for (let c = 0; c < worldCols; c++) {
      const ch = levelMap[r][c];
      const x = c * TILE, y = r * TILE;
      if (ch === '#') createTile(x, y, worldRows);
      if (ch === 'C') createCoin(x, y);
      if (ch === 'F') createFinish(x, y);
      if (ch === 'E') createEnemy(x, y - TILE * 2.0 + TILE);
      if (ch === 'G') createEnemy2(x, y - TILE * 2.0 + TILE);
      if (ch === 'P') createEnemy3(x, y - TILE * 2.0 + TILE);
      if (ch === 'S') createPlayer(x, y + TILE);
      if (ch === 'M') createEnemy4(x, y - TILE * 2.0 + TILE);
      if (ch === 'B') createEnemy5(x, y - TILE * 4.0 + TILE);
    }
  }
}

// ================= START =================
function startGame(phase = 1) {
  score = 0;
  lives = 10;
  currentPhase = phase;
  running = true;
  isDying = false;
  lastTs = 0;
  scoreEl.textContent = score;
  livesEl.textContent = lives;
  phaseDisplayEl.textContent = currentPhase;
  buildLevel();
  requestAnimationFrame(gameLoop);
}

// ================= PRÓXIMA FASE =================
function nextPhase() {
  currentPhase++;
  phaseDisplayEl.textContent = currentPhase;
  running = true;
  isDying = false;
  lastTs = 0;
  phaseComplete.classList.add('hidden');
  buildLevel();
  requestAnimationFrame(gameLoop);
}

document.getElementById('nextPhaseBtn').addEventListener('click', nextPhase);

// ================= FASE CONCLUÍDA =================
function completePhase() {
  if (!running) return;
  running = false;
  isDying = false;
  if (currentPhase >= TOTAL_PHASES) {
    overlayTitle.textContent = 'Você Venceu! 🎉';
    overlayScore.textContent = score;
    overlay.classList.remove('hidden');
  } else {
    phaseTitle.textContent = `Fase ${currentPhase} Concluída! 🎉`;
    phaseScoreEl.textContent = score;
    phaseComplete.classList.remove('hidden');
  }
}

// ================= MORTE =================
function killPlayer() {
  if (isDying) return;
  isDying = true;
  lives--;
  livesEl.textContent = lives;
  player.vy = -500;
  player.vx = 0;
  player.el.style.backgroundImage = 'url("./PASTA GIFS/img/ChicaMorrendo.gif")';

  setTimeout(() => {
    if (lives <= 0) {
      const jumpscare = document.getElementById('jumpscare');
      const img = document.getElementById('jumpscareImg');
      img.src = '';
      img.src = './PASTA GIFS/img/ChicaJumpscare.gif';
      jumpscare.classList.remove('hidden');

      setTimeout(() => {
        jumpscare.classList.add('hidden');
        running = false;
        overlayTitle.textContent = 'Game Over';
        overlayScore.textContent = score;
        overlay.classList.remove('hidden');
      }, 700);

    } else {
  isDying = false;

  buildLevel();

  player.el.style.backgroundImage = 'url("./PASTA GIFS/img/ChicaImovel.gif")';
}
  }, 750);
}

// ================= LOOP =================
let lastTs = 0;

function gameLoop(ts) {
  if (!lastTs) lastTs = ts;
  const dt = Math.min((ts - lastTs) / 1000, 0.04);
  lastTs = ts;

  const levelMap = levels[currentPhase];
  const worldWidth  = levelMap[0].length * TILE;
  const worldHeight = levelMap.length * TILE;

  if (player && running) {
    player.vx = 0;
    if (!isDying) {
      if (keys.left)  player.vx = -MOVE_SPEED;
      if (keys.right) player.vx =  MOVE_SPEED;

      if (!player.onGround && player.vy < -10) {
        player.el.style.backgroundImage = 'url("./PASTA GIFS/img/ChicaPulando.gif")';
      } else if (player.vx < 0) {
        player.el.style.backgroundImage = 'url("./PASTA GIFS/img/ChicaAndando.gif")';
        player.el.style.transform = 'scaleX(-1)';
      } else if (player.vx > 0) {
        player.el.style.backgroundImage = 'url("./PASTA GIFS/img/ChicaAndando.gif")';
        player.el.style.transform = 'scaleX(1)';
      } else {
        player.el.style.backgroundImage = 'url("./PASTA GIFS/img/ChicaImovel.gif")';
      }
    }

  //COLISÃO COM BLOCOS

    player.vy += GRAVITY * dt;

player.x += player.vx * dt;
if (collideTiles(player)) player.x -= player.vx * dt;

player.y += player.vy * dt;
const colV = collideTiles(player);

if (colV) {
  if (player.vy > 0) {
    
    player.y = colV.y - player.h - 1;
    player.vy = 0;
    player.onGround = true;
  } else if (player.vy < 0) {

    player.y = colV.y + colV.h + 1;
    player.vy = 0;
  }
} else {
  player.onGround = false;
}

if (player.onGround) coyoteTime = COYOTE_TIME;
else coyoteTime -= dt;

jumpBuffer -= dt;

if (!isDying && jumpBuffer > 0 && coyoteTime > 0) {
  player.vy = JUMP_V;
  jumpBuffer = 0;
}

    // MOEDAS
    for (let c of coins) {
      if (!c.collected && aabb(player, c)) {
        c.collected = true;
        worldEl.removeChild(c.el);
        score += 10;
        scoreEl.textContent = score;
      }
      
    }

    // INIMIGOS
    for (let i = enemies.length - 1; i >= 0; i--) {
      const e = enemies[i];

      if (e.type === 'flying') {
        e.waveTime += dt;
        e.x += e.vx * dt;
        e.y = e.baseY + Math.sin(e.waveTime * 2) * TILE * 1.5;

        if (collideTiles(e) || e.x < 0 || e.x + e.w > worldWidth) {
          e.x -= e.vx * dt;
          e.vx *= -1;
        }

        e.bombTimer -= dt;
        if (e.bombTimer <= 0) {
          e.bombTimer = 3;
          const dirX = player.x > e.x ? 1 : -1;
          createBomb(e.x + e.w / 2, e.y + e.h, dirX);
        }
        e.el.style.transform = e.vx < 0 ? 'scaleX(-1)' : 'scaleX(1)';
        e.el.style.left = e.x + 'px';
        e.el.style.top  = e.y + 'px';

      } else if (e.type === 'puppet') {
        const dx = (player.x + player.w / 2) - (e.x + e.w / 2);
        const dy = (player.y + player.h / 2) - (e.y + e.h / 2);
        const dist = Math.sqrt(dx * dx + dy * dy);
        const speed = 60;
        if (dist > 5) {
          e.x += (dx / dist) * speed * dt;
          e.y += (dy / dist) * speed * dt;
        }
        e.el.style.transform = dx < 0 ? 'scaleX(1)' : 'scaleX(-1)';
        e.el.style.left = e.x + 'px';
        e.el.style.top  = e.y + 'px';

      } else if (e.type === 'molten') {
        e.stateTimer -= dt;

        if (e.state === 'idle') {
          e.el.style.backgroundImage = 'url("./PASTA GIFS/img/MolteinFreddy.gif")';
          e.warningEl.style.display = 'none';
          e.handEl.style.display = 'none';

          if (e.stateTimer <= 0) {
            e.state = 'warning';
            e.stateTimer = 0.8;
            e.handX = player.x - TILE * 1.0;
            e.handY = worldHeight - TILE * 5;
            e.warningEl.style.display = 'block';
            e.warningEl.style.left = e.handX + 'px';
            e.warningEl.style.top  = (worldHeight - TILE * 3.5) + 'px';
            e.warningEl.style.animation = 'moltenWarning 0.2s infinite alternate';
          }

        } else if (e.state === 'warning') {
          e.el.style.backgroundImage = 'url("./PASTA GIFS/img/MolteinAtaque.gif")';

          if (e.stateTimer <= 0) {
            e.state = 'attack';
            e.stateTimer = 0.8;
            e.didDamage = false;
            e.warningEl.style.display = 'none';
            e.handEl.style.display = 'block';
            e.handEl.style.left = e.handX + 'px';
            e.handEl.style.top  = e.handY + 'px';
          }

        } else if (e.state === 'attack') {
          const targetY = worldHeight - TILE * 6.0;
          e.handY += (targetY - e.handY) * 0.3;
          e.handEl.style.top = e.handY + 'px';

          const handBox = { x: e.handX, y: e.handY, w: TILE * 2.0, h: TILE * 2.5 };
          if (!e.didDamage && !isDying && aabb(player, handBox)) {
            e.didDamage = true;
            killPlayer();
          }

          if (e.stateTimer <= 0) {
            e.state = 'idle';
            e.stateTimer = 2 + Math.random() * 2;
            e.handEl.style.display = 'none';
            e.el.style.backgroundImage = 'url("./PASTA GIFS/img/MolteinFreddy.gif")';
          }
        }

        e.el.style.left = e.x + 'px';
        e.el.style.top  = e.y + 'px';

      } else {
        e.vy += GRAVITY * dt;
        e.x += e.vx * dt;
        if (collideTiles(e)) { e.x -= e.vx * dt; e.vx *= -1; }

        e.y += e.vy * dt;
        const colEV = collideTiles(e);
        if (colEV) {
          if (e.vy > 0) { e.y = colEV.y - e.h - 1; e.vy = 0; }
          else e.vy = 0;
        }

        if (e.x < 0) { e.x = 0; e.vx *= -1; }
        if (e.x + e.w > worldWidth) { e.x = worldWidth - e.w; e.vx *= -1; }
        e.el.style.transform = e.vx < 0 ? 'scaleX(-1)' : 'scaleX(1)';
        e.el.style.left = e.x + 'px';
        e.el.style.top  = e.y + 'px';
      }

      if (e.type !== 'molten' && !isDying && aabb(player, e)) {
        const playerBottom = player.y + player.h;
        const enemyTop = e.y + 10;
        if (playerBottom <= enemyTop + 15 && player.vy > 0) {
          worldEl.removeChild(e.el);
          enemies.splice(i, 1);
          player.vy = -150;
          score += 50;
          scoreEl.textContent = score;
        } else {
          killPlayer();
        }
      }
    }

    // BOMBAS
    for (let i = bombs.length - 1; i >= 0; i--) {
      const b = bombs[i];
      b.vy += GRAVITY * dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;

      if (collideTiles(b) || b.y > worldHeight + 100) {
        worldEl.removeChild(b.el);
        bombs.splice(i, 1);
        continue;
      }

      b.el.style.left = b.x + 'px';
      b.el.style.top  = b.y + 'px';

      if (!isDying && aabb(player, b)) {
        worldEl.removeChild(b.el);
        bombs.splice(i, 1);
        killPlayer();
      }
    }

    if (finish && !isDying && aabb(player, finish)) {
      completePhase();
    }

    if (player.y > worldHeight + 200) killPlayer();

    updatePlayerDOM();

    const camX = Math.max(0, Math.min(player.x - CANVAS_WIDTH / 2, worldWidth - CANVAS_WIDTH));
    worldEl.style.transform = `translate(${-camX}px,0)`;
    bgParallaxEl.style.transform = `translate(${camX * -1.0}px, 0)`;
  }

  if (running || isDying) requestAnimationFrame(gameLoop);
}

// ================= RESTART =================
document.getElementById('restartBtn').addEventListener('click', () => {
  score = 0;
  lives = 10;
  currentPhase = 1;
  running = true;
  isDying = false;
  lastTs = 0;
  scoreEl.textContent = score;
  livesEl.textContent = lives;
  phaseDisplayEl.textContent = currentPhase;
  overlay.classList.add('hidden');
  buildLevel();
  requestAnimationFrame(gameLoop);
});