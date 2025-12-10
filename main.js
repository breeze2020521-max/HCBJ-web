// main.js

// ========= 1. 基础麻将数据结构 =========

const TileSuit = {
  CHARACTERS: "wan",   // 万
  BAMBOOS: "tiao",     // 条
  DOTS: "tong",        // 筒
  WINDS: "feng",       // 东南西北
  DRAGONS: "jian"      // 中发白
};

class MahjongTile {
  constructor(suit, rank) {
    this.suit = suit;
    this.rank = rank;
  }

  toString() {
    return `${this.suit}-${this.rank}`;
  }
}

class MahjongDeck {
  constructor() {
    this.tiles = [];
    this.generateTiles();
    this.shuffle();
  }

  generateTiles() {
    this.tiles = [];

    // 万 / 条 / 筒：1~9，每张4个（共 3 * 9 * 4 = 108 张）
    for (let rank = 1; rank <= 9; rank++) {
      for (let i = 0; i < 4; i++) {
        this.tiles.push(new MahjongTile(TileSuit.CHARACTERS, rank));
        this.tiles.push(new MahjongTile(TileSuit.BAMBOOS, rank));
        this.tiles.push(new MahjongTile(TileSuit.DOTS, rank));
      }
    }

    // 风牌：东南西北（rank:1~4），每张4个（16 张）
    for (let rank = 1; rank <= 4; rank++) {
      for (let i = 0; i < 4; i++) {
        this.tiles.push(new MahjongTile(TileSuit.WINDS, rank));
      }
    }

    // 中发白：rank:1~3，每张4个（12 张）
    for (let rank = 1; rank <= 3; rank++) {
      for (let i = 0; i < 4; i++) {
        this.tiles.push(new MahjongTile(TileSuit.DRAGONS, rank));
      }
    }
  }

  shuffle() {
    for (let i = this.tiles.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [this.tiles[i], this.tiles[j]] = [this.tiles[j], this.tiles[i]];
    }
  }

  draw() {
    return this.tiles.shift() || null;
  }

  get count() {
    return this.tiles.length;
  }
}

// ========= 2. 画布和全局状态 =========

const canvas = document.getElementById("game-canvas");
const ctx = canvas.getContext("2d");

const TILE_WIDTH = 50;
const TILE_HEIGHT = 80;
const TILE_GAP = 6;

let deck;
let playerHand = [];
let discardPile = [];
let handRenderRects = []; // [{x,y,w,h,index}, ...]
let gameOver = false;

// 花色排序顺序（万 < 条 < 筒 < 风 < 箭）
const suitOrder = {
  [TileSuit.CHARACTERS]: 0,
  [TileSuit.BAMBOOS]: 1,
  [TileSuit.DOTS]: 2,
  [TileSuit.WINDS]: 3,
  [TileSuit.DRAGONS]: 4
};

// ========= 3. 初始化 & 主流程 =========

function initGame() {
  deck = new MahjongDeck();
  playerHand = [];
  discardPile = [];
  handRenderRects = [];
  gameOver = false;

  // 发 14 张给玩家（当做“自摸练习模式”）
  for (let i = 0; i < 14; i++) {
    const t = deck.draw();
    if (t) playerHand.push(t);
  }
  sortHand(playerHand);
  renderAll();
}

function sortHand(hand) {
  hand.sort((a, b) => {
    const sa = suitOrder[a.suit];
    const sb = suitOrder[b.suit];
    if (sa !== sb) return sa - sb;
    return a.rank - b.rank;
  });
}

function renderAll() {
  // 清空画布
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // 桌布背景（额外保险，虽然 CSS 已经有底色）
  ctx.fillStyle = "#145a32";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // 画弃牌区
  renderDiscardPile();

  // 画玩家手牌
  renderPlayerHand();

  // 显示剩余牌数
  ctx.fillStyle = "#fff";
  ctx.font = "16px sans-serif";
  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  ctx.fillText(`牌堆剩余：${deck.count}`, 10, 10);
}

function renderPlayerHand() {
  handRenderRects = [];

  const count = playerHand.length;
  const totalWidth = count * TILE_WIDTH + (count - 1) * TILE_GAP;
  let startX = (canvas.width - totalWidth) / 2;
  const y = canvas.height - TILE_HEIGHT - 20;

  playerHand.forEach((tile, index) => {
    const x = startX + index * (TILE_WIDTH + TILE_GAP);
    drawTile(x, y, tile);
    handRenderRects.push({ x, y, w: TILE_WIDTH, h: TILE_HEIGHT, index });
  });
}

function renderDiscardPile() {
  const cx = canvas.width / 2;
  const cy = canvas.height / 2;

  ctx.fillStyle = "rgba(0,0,0,0.2)";
  ctx.fillRect(cx - 80, cy - 60, 160, 120);

  ctx.strokeStyle = "rgba(255,255,255,0.5)";
  ctx.strokeRect(cx - 80, cy - 60, 160, 120);

  ctx.fillStyle = "#fff";
  ctx.font = "14px sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  ctx.fillText("弃牌区", cx, cy - 55);

  if (discardPile.length > 0) {
    const topTile = discardPile[discardPile.length - 1];
    drawTile(cx - TILE_WIDTH / 2, cy - TILE_HEIGHT / 2, topTile);
  } else {
    ctx.fillText("（暂无）", cx, cy - 20);
  }
}

function drawTile(x, y, tile) {
  // 背景
  ctx.fillStyle = "#f8f1e7";
  ctx.strokeStyle = "#333";
  ctx.lineWidth = 2;
  ctx.fillRect(x, y, TILE_WIDTH, TILE_HEIGHT);
  ctx.strokeRect(x, y, TILE_WIDTH, TILE_HEIGHT);

  // 值
  ctx.fillStyle = "#000";
  ctx.font = "16px sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  // 简单一点：只画 rank（后面可以换成真正的牌面图片）
  ctx.fillText(`${tile.rank}`, x + TILE_WIDTH / 2, y + TILE_HEIGHT / 2);
}

// ========= 4. 点击出牌逻辑 =========

// 坐标换算：把鼠标坐标转换到 canvas 内部坐标（考虑缩放）
function getCanvasPos(evt) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  return {
    x: (evt.clientX - rect.left) * scaleX,
    y: (evt.clientY - rect.top) * scaleY
  };
}

function onCanvasClick(evt) {
  if (gameOver) {
    // 如果已经结束，点击重新开局
    initGame();
    return;
  }

  const pos = getCanvasPos(evt);
  const idx = hitTestHand(pos.x, pos.y);
  if (idx !== -1) {
    handlePlayerDiscard(idx);
  }
}

function hitTestHand(x, y) {
  for (let i = 0; i < handRenderRects.length; i++) {
    const r = handRenderRects[i];
    if (
      x >= r.x &&
      x <= r.x + r.w &&
      y >= r.y &&
      y <= r.y + r.h
    ) {
      return r.index;
    }
  }
  return -1;
}

function handlePlayerDiscard(index) {
  if (index < 0 || index >= playerHand.length) return;

  // 打出这张牌
  const tile = playerHand.splice(index, 1)[0];
  discardPile.push(tile);

  // 牌堆没牌了就流局
  if (deck.count === 0) {
    gameOver = true;
    renderAll();
    setTimeout(() => {
      alert("牌摸完了，流局！点击画面重新开局。");
    }, 10);
    return;
  }

  // 摸牌
  const newTile = deck.draw();
  if (newTile) {
    playerHand.push(newTile);
    sortHand(playerHand);
  }

  // 自摸胡牌检查
  if (isWinningHand(playerHand)) {
    gameOver = true;
    renderAll();
    setTimeout(() => {
      alert("自摸胡了！🎉 点击画面重新开局。");
    }, 10);
    return;
  }

  renderAll();
}

// ========= 5. 胡牌判断：4 面子 + 1 将 =========

function tileToIndex(tile) {
  // 万：0-8, 条：9-17, 筒：18-26, 风：27-30, 中发白：31-33
  switch (tile.suit) {
    case TileSuit.CHARACTERS:
      return tile.rank - 1;          // 0~8
    case TileSuit.BAMBOOS:
      return 9 + tile.rank - 1;      // 9~17
    case TileSuit.DOTS:
      return 18 + tile.rank - 1;     // 18~26
    case TileSuit.WINDS:
      return 27 + tile.rank - 1;     // 27~30
    case TileSuit.DRAGONS:
      return 31 + tile.rank - 1;     // 31~33
    default:
      return -1;
  }
}

function isWinningHand(hand) {
  if (hand.length % 3 !== 2) return false;

  const counts = new Array(34).fill(0);
  hand.forEach(tile => {
    const idx = tileToIndex(tile);
    if (idx >= 0) counts[idx]++;
  });

  return huChecker(counts);
}

function huChecker(counts) {
  const total = counts.reduce((a, b) => a + b, 0);
  if (total % 3 !== 2) return false;

  // 尝试每种牌作为将
  for (let i = 0; i < 34; i++) {
    if (counts[i] >= 2) {
      counts[i] -= 2;
      if (canFormMelds(counts, 0)) {
        counts[i] += 2;
        return true;
      }
      counts[i] += 2;
    }
  }
  return false;
}

function canFormMelds(counts, start) {
  let i = start;
  while (i < 34 && counts[i] === 0) i++;
  if (i === 34) return true; // 没牌了，说明都拆成面子了

  // 尝试刻子
  if (counts[i] >= 3) {
    counts[i] -= 3;
    if (canFormMelds(counts, i)) {
      counts[i] += 3;
      return true;
    }
    counts[i] += 3;
  }

  // 尝试顺子（仅限万/条/筒）
  if (isInNumberRange(i)) {
    const suitStart = getSuitStart(i);
    const offset = i - suitStart;
    if (offset <= 6) {
      if (
        counts[i] > 0 &&
        counts[i + 1] > 0 &&
        counts[i + 2] > 0
      ) {
        counts[i]--;
        counts[i + 1]--;
        counts[i + 2]--;
        if (canFormMelds(counts, i)) {
          counts[i]++;
          counts[i + 1]++;
          counts[i + 2]++;
          return true;
        }
        counts[i]++;
        counts[i + 1]++;
        counts[i + 2]++;
      }
    }
  }

  return false;
}

function isInNumberRange(index) {
  return (
    (index >= 0 && index <= 8) ||      // 万
    (index >= 9 && index <= 17) ||     // 条
    (index >= 18 && index <= 26)       // 筒
  );
}

function getSuitStart(index) {
  if (index <= 8) return 0;         // 万
  if (index <= 17) return 9;        // 条
  return 18;                        // 筒
}

// ========= 6. 事件绑定 & 开始游戏 =========

canvas.addEventListener("click", onCanvasClick);
window.onload = () => {
  initGame();
};
