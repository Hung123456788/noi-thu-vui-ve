/* =====================================================
   Nối Thú Vui Vẻ - Classic Onet / Pikachu Engine (ES5)
   Optimized for early iPad mini Safari (iOS 9 - 15)
   ===================================================== */

(function () {
  'use strict';

  var ANIMALS = window.ONET_ANIMALS || [];
  var STORAGE_KEY = 'noiThuVuiVe_v1_best';

  var GRAVITY_MODES = [
    { id: 'none', name: 'Đứng yên', desc: 'Màn khởi động nhẹ nhàng' },
    { id: 'down', name: 'Rơi xuống', desc: 'Các ô sẽ rơi xuống dưới' },
    { id: 'up', name: 'Trôi lên', desc: 'Các ô sẽ trôi lên trên' },
    { id: 'left', name: 'Dồn trái', desc: 'Các ô sẽ dồn sang trái' },
    { id: 'right', name: 'Dồn phải', desc: 'Các ô sẽ dồn sang phải' },
    { id: 'center', name: 'Vào giữa', desc: 'Các ô sẽ dồn vào giữa' }
  ];

  /* ---------- State ---------- */
  var state = {
    difficulty: 'easy', // 'easy' (6x8) or 'medium' (8x12)
    timedMode: false,   // false = relax, true = countdown
    rows: 6,
    cols: 8,
    totalR: 8,
    totalC: 10,
    tileSize: 64,
    padX: 28,
    padY: 28,
    gap: 5,
    grid: [],           // grid[r][c] = animalIndex (0..n-1) or -1
    tileEls: {},        // 'r_c' -> DOM element
    level: 1,
    score: 0,
    bestScore: 0,
    remaining: 0,
    selected: null,     // { r, c }
    hintPair: null,     // [{ r, c }, { r, c }]
    hintsLeft: 5,
    shufflesLeft: 3,
    combo: 0,
    lastMatchTime: 0,
    timeTotal: 240,
    timeLeft: 240,
    timerId: null,
    isLocked: false,
    soundOn: true,
    audioCtx: null,
    toastTimer: null,
    debugEnabled: window.location.search.indexOf('debug=1') !== -1
  };

  /* ---------- DOM Refs ---------- */
  var boardArea = document.getElementById('boardArea');
  var boardFrame = document.getElementById('boardFrame');
  var boardInner = document.getElementById('boardInner');
  var tileLayer = document.getElementById('tileLayer');
  var lineCanvas = document.getElementById('lineCanvas');
  var lineCtx = lineCanvas.getContext('2d');
  var toastEl = document.getElementById('toast');

  var hudLevel = document.getElementById('hudLevel');
  var hudGravity = document.getElementById('hudGravity');
  var hudScore = document.getElementById('hudScore');
  var comboBadge = document.getElementById('comboBadge');
  var timerWrap = document.getElementById('timerWrap');
  var timerBar = document.getElementById('timerBar');
  var timerText = document.getElementById('timerText');
  var hintCount = document.getElementById('hintCount');
  var shuffleCount = document.getElementById('shuffleCount');

  var btnHome = document.getElementById('btnHome');
  var btnHint = document.getElementById('btnHint');
  var btnShuffle = document.getElementById('btnShuffle');
  var btnSound = document.getElementById('btnSound');
  var soundIcon = document.getElementById('soundIcon');

  var startModal = document.getElementById('startModal');
  var menuIconsRow = document.getElementById('menuIconsRow');
  var optEasy = document.getElementById('optEasy');
  var optMedium = document.getElementById('optMedium');
  var optRelax = document.getElementById('optRelax');
  var optTimed = document.getElementById('optTimed');
  var menuBestScore = document.getElementById('menuBestScore');
  var btnPlay = document.getElementById('btnPlay');

  var winModal = document.getElementById('winModal');
  var winTitle = document.getElementById('winTitle');
  var winDesc = document.getElementById('winDesc');
  var winScore = document.getElementById('winScore');
  var btnWinMenu = document.getElementById('btnWinMenu');
  var btnNextLevel = document.getElementById('btnNextLevel');

  var loseModal = document.getElementById('loseModal');
  var loseScore = document.getElementById('loseScore');
  var loseBest = document.getElementById('loseBest');
  var btnLoseMenu = document.getElementById('btnLoseMenu');
  var btnRetry = document.getElementById('btnRetry');

  var splashScreen = document.getElementById('splashScreen');
  var btnStartSplash = document.getElementById('btnStartSplash');

  var debugLogEl = document.getElementById('debugLog');

  function logDebug(msg) {
    if (!state.debugEnabled || !debugLogEl) {
      return;
    }
    debugLogEl.className = 'debug-log';
    var d = document.createElement('div');
    d.appendChild(document.createTextNode(String(msg)));
    debugLogEl.appendChild(d);
    debugLogEl.scrollTop = debugLogEl.scrollHeight;
  }

  if (state.debugEnabled) {
    window.onerror = function (m, s, l) {
      logDebug('ERR: ' + m + ' @ ' + l);
    };
  }

  /* ---------- Safe localStorage ---------- */
  function loadBestScore() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      var num = parseInt(raw, 10);
      if (!isNaN(num) && num > 0) {
        state.bestScore = num;
      }
    } catch (e) {}
    menuBestScore.innerHTML = String(state.bestScore);
  }

  function saveBestScore() {
    if (state.score > state.bestScore) {
      state.bestScore = state.score;
      try {
        window.localStorage.setItem(STORAGE_KEY, String(state.bestScore));
      } catch (e) {}
    }
    menuBestScore.innerHTML = String(state.bestScore);
  }

  /* ---------- Web Audio SFX ---------- */
  function ensureAudio() {
    if (!state.soundOn) {
      return null;
    }
    if (!state.audioCtx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) {
        return null;
      }
      try {
        state.audioCtx = new AC();
      } catch (e) {
        return null;
      }
    }
    if (state.audioCtx && state.audioCtx.state === 'suspended') {
      try {
        state.audioCtx.resume();
      } catch (e2) {}
    }
    return state.audioCtx;
  }

  function playTone(f1, f2, dur, type, vol, delay) {
    var ctx = ensureAudio();
    if (!ctx) {
      return;
    }
    try {
      var now = ctx.currentTime + (delay || 0);
      var osc = ctx.createOscillator();
      var gain = ctx.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(f1, now);
      if (f2 && f2 !== f1) {
        osc.frequency.exponentialRampToValueAtTime(f2, now + dur);
      }
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(vol || 0.08, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    } catch (e) {}
  }

  function sfxSelect() { playTone(520, 620, 0.06, 'sine', 0.06, 0); }
  function sfxWrong() { playTone(220, 160, 0.14, 'triangle', 0.07, 0); }
  function sfxShuffle() {
    playTone(340, 520, 0.1, 'sine', 0.06, 0);
    playTone(520, 680, 0.1, 'sine', 0.06, 0.08);
  }
  function sfxMatch(combo) {
    var boost = Math.min(combo, 6) * 45;
    playTone(523 + boost, 659 + boost, 0.11, 'triangle', 0.08, 0);
    playTone(659 + boost, 784 + boost, 0.16, 'sine', 0.08, 0.07);
  }
  function sfxWin() {
    playTone(523.25, 523.25, 0.14, 'triangle', 0.09, 0.0);
    playTone(659.25, 659.25, 0.14, 'triangle', 0.09, 0.11);
    playTone(783.99, 783.99, 0.16, 'triangle', 0.09, 0.22);
    playTone(1046.5, 1046.5, 0.36, 'sine', 0.1, 0.34);
  }
  function sfxLose() {
    playTone(360, 300, 0.18, 'triangle', 0.08, 0.0);
    playTone(280, 200, 0.28, 'triangle', 0.08, 0.18);
  }

  /* ---------- Utilities ---------- */
  function showModal(el) { el.className = 'modal-backdrop'; }
  function hideModal(el) { el.className = 'modal-backdrop hidden'; }

  function showToast(msg, ms) {
    if (state.toastTimer) {
      clearTimeout(state.toastTimer);
    }
    toastEl.innerHTML = msg;
    toastEl.className = 'toast';
    state.toastTimer = setTimeout(function () {
      toastEl.className = 'toast hidden';
    }, ms || 1300);
  }

  function shuffleArray(arr) {
    var i, j, tmp;
    for (i = arr.length - 1; i > 0; i--) {
      j = Math.floor(Math.random() * (i + 1));
      tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  function currentGravity() {
    return GRAVITY_MODES[(state.level - 1) % GRAVITY_MODES.length];
  }

  function nextGravity() {
    return GRAVITY_MODES[state.level % GRAVITY_MODES.length];
  }

  function keyOf(r, c) {
    return r + '_' + c;
  }

  /* ---------- Classic Onet Pathfinding (<= 2 turns) ---------- */
  function isClearRow(r, c1, c2) {
    var start = Math.min(c1, c2) + 1;
    var end = Math.max(c1, c2);
    var c;
    for (c = start; c < end; c++) {
      if (state.grid[r][c] !== -1) {
        return false;
      }
    }
    return true;
  }

  function isClearCol(c, r1, r2) {
    var start = Math.min(r1, r2) + 1;
    var end = Math.max(r1, r2);
    var r;
    for (r = start; r < end; r++) {
      if (state.grid[r][c] !== -1) {
        return false;
      }
    }
    return true;
  }

  function pathLength(pts) {
    var total = 0;
    var i;
    for (i = 0; i < pts.length - 1; i++) {
      total += Math.abs(pts[i].r - pts[i + 1].r) + Math.abs(pts[i].c - pts[i + 1].c);
    }
    return total;
  }

  function findPath(r1, c1, r2, c2) {
    if (r1 === r2 && c1 === c2) {
      return null;
    }
    if (state.grid[r1][c1] === -1 || state.grid[r2][c2] === -1) {
      return null;
    }
    if (state.grid[r1][c1] !== state.grid[r2][c2]) {
      return null;
    }

    // 0 turns (straight line)
    if (r1 === r2 && isClearRow(r1, c1, c2)) {
      return [{ r: r1, c: c1 }, { r: r2, c: c2 }];
    }
    if (c1 === c2 && isClearCol(c1, r1, r2)) {
      return [{ r: r1, c: c1 }, { r: r2, c: c2 }];
    }

    // 1 turn (L-shape)
    if (state.grid[r1][c2] === -1 && isClearRow(r1, c1, c2) && isClearCol(c2, r1, r2)) {
      return [{ r: r1, c: c1 }, { r: r1, c: c2 }, { r: r2, c: c2 }];
    }
    if (state.grid[r2][c1] === -1 && isClearCol(c1, r1, r2) && isClearRow(r2, c1, c2)) {
      return [{ r: r1, c: c1 }, { r: r2, c: c1 }, { r: r2, c: c2 }];
    }

    // 2 turns (U or Z-shape, including outer empty padding ring 0 / total-1)
    var best = null;
    var bestLen = 999999;
    var r, c, cand, len;

    for (r = 0; r < state.totalR; r++) {
      if (r === r1 || r === r2) {
        continue;
      }
      if (state.grid[r][c1] === -1 && state.grid[r][c2] === -1 &&
          isClearCol(c1, r1, r) && isClearRow(r, c1, c2) && isClearCol(c2, r, r2)) {
        cand = [{ r: r1, c: c1 }, { r: r, c: c1 }, { r: r, c: c2 }, { r: r2, c: c2 }];
        len = pathLength(cand);
        if (len < bestLen) {
          best = cand;
          bestLen = len;
        }
      }
    }

    for (c = 0; c < state.totalC; c++) {
      if (c === c1 || c === c2) {
        continue;
      }
      if (state.grid[r1][c] === -1 && state.grid[r2][c] === -1 &&
          isClearRow(r1, c1, c) && isClearCol(c, r1, r2) && isClearRow(r2, c, c2)) {
        cand = [{ r: r1, c: c1 }, { r: r1, c: c }, { r: r2, c: c }, { r: r2, c: c2 }];
        len = pathLength(cand);
        if (len < bestLen) {
          best = cand;
          bestLen = len;
        }
      }
    }

    return best;
  }

  function findAnyValidPair() {
    var coords = [];
    var r, c, i, j, a, b;
    for (r = 1; r <= state.rows; r++) {
      for (c = 1; c <= state.cols; c++) {
        if (state.grid[r][c] !== -1) {
          coords.push({ r: r, c: c, v: state.grid[r][c] });
        }
      }
    }
    for (i = 0; i < coords.length; i++) {
      a = coords[i];
      for (j = i + 1; j < coords.length; j++) {
        b = coords[j];
        if (a.v === b.v && findPath(a.r, a.c, b.r, b.c)) {
          return [a, b];
        }
      }
    }
    return null;
  }

  /* ---------- Board Generation & Shuffling ---------- */
  function buildGridData() {
    var totalCells = state.rows * state.cols;
    var pairCount = totalCells / 2;
    var typesCount = (state.difficulty === 'easy') ? 12 : 16;
    if (typesCount > ANIMALS.length) {
      typesCount = ANIMALS.length;
    }

    var pool = [];
    var i, animalIdx;
    for (i = 0; i < pairCount; i++) {
      animalIdx = i % typesCount;
      pool.push(animalIdx, animalIdx);
    }
    shuffleArray(pool);

    state.grid = [];
    var r, c, idx = 0;
    for (r = 0; r < state.totalR; r++) {
      state.grid[r] = [];
      for (c = 0; c < state.totalC; c++) {
        if (r >= 1 && r <= state.rows && c >= 1 && c <= state.cols) {
          state.grid[r][c] = pool[idx++];
        } else {
          state.grid[r][c] = -1;
        }
      }
    }
    state.remaining = totalCells;

    var guard = 0;
    while (!findAnyValidPair() && guard < 12) {
      shuffleRemainingValues();
      guard++;
    }
  }

  function shuffleRemainingValues() {
    var vals = [];
    var spots = [];
    var r, c, i;
    for (r = 1; r <= state.rows; r++) {
      for (c = 1; c <= state.cols; c++) {
        if (state.grid[r][c] !== -1) {
          vals.push(state.grid[r][c]);
          spots.push({ r: r, c: c });
        }
      }
    }
    if (vals.length < 2) {
      return;
    }

    var attempt = 0;
    do {
      shuffleArray(vals);
      for (i = 0; i < spots.length; i++) {
        state.grid[spots[i].r][spots[i].c] = vals[i];
      }
      attempt++;
    } while (!findAnyValidPair() && attempt < 25);

    // Failsafe guarantee: if random shuffle somehow still has no pair, swap two matching tiles next to each other
    if (!findAnyValidPair() && spots.length >= 2) {
      var targetVal = vals[0];
      var matchSpotIdx = -1;
      for (i = 1; i < vals.length; i++) {
        if (vals[i] === targetVal) {
          matchSpotIdx = i;
          break;
        }
      }
      if (matchSpotIdx > 1) {
        var tmp = state.grid[spots[1].r][spots[1].c];
        state.grid[spots[1].r][spots[1].c] = targetVal;
        state.grid[spots[matchSpotIdx].r][spots[matchSpotIdx].c] = tmp;
      }
    }
  }

  /* ---------- Gravity Shifting Rules ---------- */
  function applyGravity() {
    var mode = currentGravity().id;
    if (mode === 'none') {
      return;
    }
    var r, c, list, i, mid;

    if (mode === 'down') {
      for (c = 1; c <= state.cols; c++) {
        list = [];
        for (r = state.rows; r >= 1; r--) {
          if (state.grid[r][c] !== -1) { list.push(state.grid[r][c]); }
        }
        for (r = state.rows, i = 0; r >= 1; r--, i++) {
          state.grid[r][c] = (i < list.length) ? list[i] : -1;
        }
      }
    } else if (mode === 'up') {
      for (c = 1; c <= state.cols; c++) {
        list = [];
        for (r = 1; r <= state.rows; r++) {
          if (state.grid[r][c] !== -1) { list.push(state.grid[r][c]); }
        }
        for (r = 1, i = 0; r <= state.rows; r++, i++) {
          state.grid[r][c] = (i < list.length) ? list[i] : -1;
        }
      }
    } else if (mode === 'left') {
      for (r = 1; r <= state.rows; r++) {
        list = [];
        for (c = 1; c <= state.cols; c++) {
          if (state.grid[r][c] !== -1) { list.push(state.grid[r][c]); }
        }
        for (c = 1, i = 0; c <= state.cols; c++, i++) {
          state.grid[r][c] = (i < list.length) ? list[i] : -1;
        }
      }
    } else if (mode === 'right') {
      for (r = 1; r <= state.rows; r++) {
        list = [];
        for (c = state.cols; c >= 1; c--) {
          if (state.grid[r][c] !== -1) { list.push(state.grid[r][c]); }
        }
        for (c = state.cols, i = 0; c >= 1; c--, i++) {
          state.grid[r][c] = (i < list.length) ? list[i] : -1;
        }
      }
    } else if (mode === 'center') {
      mid = Math.floor(state.cols / 2);
      for (r = 1; r <= state.rows; r++) {
        var leftList = [];
        var rightList = [];
        for (c = mid; c >= 1; c--) {
          if (state.grid[r][c] !== -1) { leftList.push(state.grid[r][c]); }
        }
        for (c = mid + 1; c <= state.cols; c++) {
          if (state.grid[r][c] !== -1) { rightList.push(state.grid[r][c]); }
        }
        for (c = mid, i = 0; c >= 1; c--, i++) {
          state.grid[r][c] = (i < leftList.length) ? leftList[i] : -1;
        }
        for (c = mid + 1, i = 0; c <= state.cols; c++, i++) {
          state.grid[r][c] = (i < rightList.length) ? rightList[i] : -1;
        }
      }
    }
  }

  /* ---------- Layout & Rendering ---------- */
  function computeBoardLayout() {
    var rect = boardArea.getBoundingClientRect();
    var framePad = window.innerWidth <= 560 ? 14 : 24;
    var availW = Math.max(260, rect.width - framePad - 4);
    var availH = Math.max(220, rect.height - framePad - 4);

    // Reserve outer empty ring (0.55 tile each side) so outer path lines show clearly
    var unitsW = state.cols + 1.1;
    var unitsH = state.rows + 1.1;
    var ts = Math.floor(Math.min(availW / unitsW, availH / unitsH));
    if (ts > 88) { ts = 88; }
    if (ts < 28) { ts = 28; }

    state.tileSize = ts;
    state.gap = Math.max(3, Math.round(ts * 0.07));
    state.padX = Math.round(ts * 0.55);
    state.padY = Math.round(ts * 0.55);

    var innerW = state.cols * ts + state.padX * 2;
    var innerH = state.rows * ts + state.padY * 2;

    boardInner.style.width = innerW + 'px';
    boardInner.style.height = innerH + 'px';

    lineCanvas.width = innerW;
    lineCanvas.height = innerH;
    lineCanvas.style.width = innerW + 'px';
    lineCanvas.style.height = innerH + 'px';
  }

  function cellCenter(r, c) {
    var ts = state.tileSize;
    var x, y;
    if (c === 0) {
      x = state.padX * 0.45;
    } else if (c === state.totalC - 1) {
      x = state.padX + state.cols * ts + state.padX * 0.55;
    } else {
      x = state.padX + (c - 1) * ts + ts / 2;
    }

    if (r === 0) {
      y = state.padY * 0.45;
    } else if (r === state.totalR - 1) {
      y = state.padY + state.rows * ts + state.padY * 0.55;
    } else {
      y = state.padY + (r - 1) * ts + ts / 2;
    }
    return { x: x, y: y };
  }

  function renderBoard() {
    computeBoardLayout();
    tileLayer.innerHTML = '';
    state.tileEls = {};
    clearLine();

    var ts = state.tileSize;
    var size = ts - state.gap;
    var offset = Math.floor(state.gap / 2);
    var r, c, animalIdx, animal, btn;

    for (r = 1; r <= state.rows; r++) {
      for (c = 1; c <= state.cols; c++) {
        animalIdx = state.grid[r][c];
        if (animalIdx === -1) {
          continue;
        }
        animal = ANIMALS[animalIdx];
        btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'onet-tile';
        btn.setAttribute('data-r', String(r));
        btn.setAttribute('data-c', String(c));
        btn.setAttribute('aria-label', animal.name);
        btn.style.left = (state.padX + (c - 1) * ts + offset) + 'px';
        btn.style.top = (state.padY + (r - 1) * ts + offset) + 'px';
        btn.style.width = size + 'px';
        btn.style.height = size + 'px';
        btn.style.backgroundColor = animal.bg;
        btn.innerHTML = animal.svg;
        btn.addEventListener('click', onTileTap);
        tileLayer.appendChild(btn);
        state.tileEls[keyOf(r, c)] = btn;
      }
    }

    // Re-apply selection / hint classes if present
    if (state.selected) {
      var selEl = state.tileEls[keyOf(state.selected.r, state.selected.c)];
      if (selEl) {
        selEl.className = 'onet-tile selected';
      } else {
        state.selected = null;
      }
    }
    applyHintClasses();
  }

  function clearLine() {
    lineCtx.clearRect(0, 0, lineCanvas.width, lineCanvas.height);
  }

  function drawMatchPath(pts) {
    clearLine();
    if (!pts || pts.length < 2) {
      return;
    }
    var i, p;

    lineCtx.save();
    lineCtx.lineCap = 'round';
    lineCtx.lineJoin = 'round';

    // Outer glow stroke
    lineCtx.beginPath();
    for (i = 0; i < pts.length; i++) {
      p = cellCenter(pts[i].r, pts[i].c);
      if (i === 0) { lineCtx.moveTo(p.x, p.y); } else { lineCtx.lineTo(p.x, p.y); }
    }
    lineCtx.strokeStyle = '#FF9F1C';
    lineCtx.lineWidth = Math.max(8, Math.round(state.tileSize * 0.17));
    lineCtx.stroke();

    // Inner bright core
    lineCtx.strokeStyle = '#FFF7B2';
    lineCtx.lineWidth = Math.max(3, Math.round(state.tileSize * 0.07));
    lineCtx.stroke();

    // Endpoint circles
    var startPt = cellCenter(pts[0].r, pts[0].c);
    var endPt = cellCenter(pts[pts.length - 1].r, pts[pts.length - 1].c);
    var dotR = Math.max(6, Math.round(state.tileSize * 0.12));

    lineCtx.fillStyle = '#FF6B35';
    lineCtx.beginPath();
    lineCtx.arc(startPt.x, startPt.y, dotR, 0, Math.PI * 2, false);
    lineCtx.arc(endPt.x, endPt.y, dotR, 0, Math.PI * 2, false);
    lineCtx.fill();

    lineCtx.restore();
  }

  function clearHintClasses() {
    if (!state.hintPair) {
      return;
    }
    var i, el;
    for (i = 0; i < state.hintPair.length; i++) {
      el = state.tileEls[keyOf(state.hintPair[i].r, state.hintPair[i].c)];
      if (el && el.className === 'onet-tile hint') {
        el.className = 'onet-tile';
      }
    }
    state.hintPair = null;
  }

  function applyHintClasses() {
    if (!state.hintPair) {
      return;
    }
    var i, el;
    for (i = 0; i < state.hintPair.length; i++) {
      el = state.tileEls[keyOf(state.hintPair[i].r, state.hintPair[i].c)];
      if (el && el.className === 'onet-tile') {
        el.className = 'onet-tile hint';
      }
    }
  }

  /* ---------- HUD & Timer ---------- */
  function formatTime(sec) {
    if (sec < 0) { sec = 0; }
    var m = Math.floor(sec / 60);
    var s = sec % 60;
    return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
  }

  function updateHUD() {
    hudLevel.innerHTML = String(state.level);
    hudGravity.innerHTML = currentGravity().name;
    hudScore.innerHTML = String(state.score);
    hintCount.innerHTML = String(state.hintsLeft);
    shuffleCount.innerHTML = String(state.shufflesLeft);

    btnHint.className = state.hintsLeft > 0 ? 'action-pill hint-btn' : 'action-pill hint-btn disabled';
    btnShuffle.className = state.shufflesLeft > 0 ? 'action-pill shuffle-btn' : 'action-pill shuffle-btn disabled';

    if (state.combo >= 2) {
      comboBadge.innerHTML = 'x' + state.combo;
      comboBadge.className = 'combo-badge';
    } else {
      comboBadge.className = 'combo-badge hidden';
    }

    if (!state.timedMode) {
      timerWrap.className = 'timer-wrap relax';
      timerText.innerHTML = 'Thư giãn';
      timerBar.className = 'timer-bar';
      timerBar.style.width = '100%';
    } else {
      timerWrap.className = 'timer-wrap';
      var pct = Math.max(0, Math.min(100, (state.timeLeft / state.timeTotal) * 100));
      timerBar.style.width = pct + '%';
      timerText.innerHTML = formatTime(state.timeLeft);
      if (pct < 20) {
        timerBar.className = 'timer-bar danger';
      } else if (pct < 45) {
        timerBar.className = 'timer-bar warn';
      } else {
        timerBar.className = 'timer-bar';
      }
    }
  }

  function stopTimer() {
    if (state.timerId) {
      clearInterval(state.timerId);
      state.timerId = null;
    }
  }

  function startTimer() {
    stopTimer();
    if (!state.timedMode) {
      updateHUD();
      return;
    }
    var base = (state.difficulty === 'easy') ? 210 : 300;
    state.timeTotal = Math.max(120, base - (state.level - 1) * 12);
    state.timeLeft = state.timeTotal;
    updateHUD();

    state.timerId = setInterval(function () {
      state.timeLeft--;
      updateHUD();
      if (state.timeLeft <= 0) {
        stopTimer();
        state.isLocked = true;
        saveBestScore();
        loseScore.innerHTML = String(state.score);
        loseBest.innerHTML = String(state.bestScore);
        sfxLose();
        showModal(loseModal);
      }
    }, 1000);
  }

  /* ---------- Tile Interaction ---------- */
  function onTileTap(e) {
    if (state.isLocked) {
      return;
    }
    ensureAudio();
    var r = parseInt(e.currentTarget.getAttribute('data-r'), 10);
    var c = parseInt(e.currentTarget.getAttribute('data-c'), 10);
    if (isNaN(r) || isNaN(c) || state.grid[r][c] === -1) {
      return;
    }

    if (!state.selected) {
      state.selected = { r: r, c: c };
      e.currentTarget.className = 'onet-tile selected';
      sfxSelect();
      return;
    }

    if (state.selected.r === r && state.selected.c === c) {
      e.currentTarget.className = 'onet-tile';
      state.selected = null;
      sfxSelect();
      return;
    }

    var r1 = state.selected.r;
    var c1 = state.selected.c;
    var path = findPath(r1, c1, r, c);

    if (!path) {
      // Switch selection cleanly to newly tapped tile so kids don't get stuck
      var prevEl = state.tileEls[keyOf(r1, c1)];
      if (prevEl) { prevEl.className = 'onet-tile'; }
      state.selected = { r: r, c: c };
      e.currentTarget.className = 'onet-tile selected';
      sfxWrong();
      return;
    }

    // Valid match!
    state.isLocked = true;
    clearHintClasses();

    var now = new Date().getTime();
    if (now - state.lastMatchTime <= 4500) {
      state.combo++;
    } else {
      state.combo = 1;
    }
    state.lastMatchTime = now;

    var ptsGained = 10 * state.combo;
    state.score += ptsGained;
    saveBestScore();
    if (state.timedMode) {
      state.timeLeft = Math.min(state.timeTotal, state.timeLeft + 4);
    }

    var el1 = state.tileEls[keyOf(r1, c1)];
    var el2 = state.tileEls[keyOf(r, c)];
    if (el1) { el1.className = 'onet-tile matched'; }
    if (el2) { el2.className = 'onet-tile matched'; }
    state.selected = null;

    drawMatchPath(path);
    sfxMatch(state.combo);
    updateHUD();

    setTimeout(function () {
      state.grid[r1][c1] = -1;
      state.grid[r][c] = -1;
      state.remaining -= 2;
      clearLine();

      if (state.remaining <= 0) {
        stopTimer();
        var bonus = state.timedMode ? state.timeLeft * 2 : 50;
        state.score += bonus;
        saveBestScore();
        updateHUD();
        winTitle.innerHTML = 'Giỏi quá! Qua màn ' + state.level + '!';
        winDesc.innerHTML = 'Màn tiếp theo: ' + nextGravity().desc;
        winScore.innerHTML = String(state.score);
        state.isLocked = false;
        sfxWin();
        showModal(winModal);
        return;
      }

      applyGravity();

      var autoShuffled = false;
      if (!findAnyValidPair()) {
        shuffleRemainingValues();
        autoShuffled = true;
      }
      renderBoard();
      state.isLocked = false;
      if (autoShuffled) {
        sfxShuffle();
        showToast('Hết nước! Tự động đảo hình', 1400);
      }
    }, 250);
  }

  /* ---------- Start / Reset / Level ---------- */
  function startNewGame() {
    state.rows = (state.difficulty === 'easy') ? 6 : 8;
    state.cols = (state.difficulty === 'easy') ? 8 : 12;
    state.totalR = state.rows + 2;
    state.totalC = state.cols + 2;
    state.level = 1;
    state.score = 0;
    state.combo = 0;
    startLevel();
  }

  function startLevel() {
    state.selected = null;
    state.hintPair = null;
    state.hintsLeft = 5;
    state.shufflesLeft = 3;
    state.combo = 0;
    state.isLocked = false;
    state.lastMatchTime = 0;

    buildGridData();
    updateHUD();
    renderBoard();
    startTimer();
    logDebug('Level ' + state.level + ' (' + state.rows + 'x' + state.cols + ') ' + currentGravity().id);
  }

  /* ---------- Menu & Events ---------- */
  function populateMenuIcons() {
    menuIconsRow.innerHTML = '';
    var picks = [0, 2, 4, 3, 5];
    var i, a, box;
    for (i = 0; i < picks.length; i++) {
      a = ANIMALS[picks[i]];
      if (!a) { continue; }
      box = document.createElement('div');
      box.className = 'menu-mini-tile';
      box.style.backgroundColor = a.bg;
      box.innerHTML = a.svg;
      menuIconsRow.appendChild(box);
    }
  }

  function updateMenuToggles() {
    optEasy.className = (state.difficulty === 'easy') ? 'seg-btn active' : 'seg-btn';
    optMedium.className = (state.difficulty === 'medium') ? 'seg-btn active' : 'seg-btn';
    optRelax.className = (!state.timedMode) ? 'seg-btn active' : 'seg-btn';
    optTimed.className = (state.timedMode) ? 'seg-btn active' : 'seg-btn';
  }

  function bindEvents() {
    optEasy.addEventListener('click', function () {
      state.difficulty = 'easy';
      updateMenuToggles();
      sfxSelect();
    });
    optMedium.addEventListener('click', function () {
      state.difficulty = 'medium';
      updateMenuToggles();
      sfxSelect();
    });
    optRelax.addEventListener('click', function () {
      state.timedMode = false;
      updateMenuToggles();
      sfxSelect();
    });
    optTimed.addEventListener('click', function () {
      state.timedMode = true;
      updateMenuToggles();
      sfxSelect();
    });

    btnPlay.addEventListener('click', function () {
      ensureAudio();
      sfxMatch(1);
      hideModal(startModal);
      startNewGame();
    });

    btnHome.addEventListener('click', function () {
      stopTimer();
      saveBestScore();
      showModal(startModal);
      sfxSelect();
    });

    btnHint.addEventListener('click', function () {
      if (state.isLocked || state.hintsLeft <= 0 || state.remaining <= 0) {
        return;
      }
      clearHintClasses();
      var pair = findAnyValidPair();
      if (!pair) {
        shuffleRemainingValues();
        renderBoard();
        pair = findAnyValidPair();
      }
      if (pair) {
        state.hintsLeft--;
        state.hintPair = pair;
        applyHintClasses();
        updateHUD();
        sfxSelect();
      }
    });

    btnShuffle.addEventListener('click', function () {
      if (state.isLocked || state.shufflesLeft <= 0 || state.remaining <= 0) {
        return;
      }
      clearHintClasses();
      state.selected = null;
      state.shufflesLeft--;
      shuffleRemainingValues();
      renderBoard();
      updateHUD();
      sfxShuffle();
      showToast('Đã đảo hình!', 900);
    });

    btnSound.addEventListener('click', function () {
      state.soundOn = !state.soundOn;
      soundIcon.className = 'btn-icon ' + (state.soundOn ? 'icon-sound-on' : 'icon-sound-off');
      try {
        window.localStorage.setItem('noiThuVuiVe_v1_sound', state.soundOn ? '1' : '0');
      } catch (e) {}
      if (state.soundOn) {
        sfxSelect();
      }
    });

    btnNextLevel.addEventListener('click', function () {
      hideModal(winModal);
      state.level++;
      startLevel();
      sfxShuffle();
    });
    btnWinMenu.addEventListener('click', function () {
      hideModal(winModal);
      showModal(startModal);
    });

    btnRetry.addEventListener('click', function () {
      hideModal(loseModal);
      startNewGame();
      sfxShuffle();
    });
    btnLoseMenu.addEventListener('click', function () {
      hideModal(loseModal);
      showModal(startModal);
    });

    if (btnStartSplash && splashScreen) {
      btnStartSplash.addEventListener('click', function () {
        ensureAudio();
        sfxWin();
        splashScreen.className = 'splash-screen splash-hiding';
        setTimeout(function () {
          splashScreen.className = 'splash-screen hidden';
        }, 260);
      });
    }

    var resizeTimer = null;
    window.addEventListener('resize', function () {
      if (resizeTimer) { clearTimeout(resizeTimer); }
      resizeTimer = setTimeout(function () {
        if (state.remaining > 0) {
          renderBoard();
        }
      }, 100);
    });
    window.addEventListener('orientationchange', function () {
      setTimeout(function () {
        if (state.remaining > 0) {
          renderBoard();
        }
      }, 200);
    });
  }

  function registerOfflineSupport() {
    if (window.applicationCache) {
      try {
        window.applicationCache.addEventListener('updateready', function () {
          try {
            if (window.applicationCache.status === window.applicationCache.UPDATEREADY) {
              window.applicationCache.swapCache();
            }
          } catch (e) {}
        }, false);
      } catch (e2) {}
    }
    if (navigator.serviceWorker && typeof navigator.serviceWorker.register === 'function') {
      try {
        navigator.serviceWorker.register('sw.js');
      } catch (e3) {}
    }
  }

  function init() {
    try {
      if (window.localStorage.getItem('noiThuVuiVe_v1_sound') === '0') {
        state.soundOn = false;
        soundIcon.className = 'btn-icon icon-sound-off';
      }
    } catch (e) {}
    loadBestScore();
    populateMenuIcons();
    updateMenuToggles();
    bindEvents();
    registerOfflineSupport();
    logDebug('Nối Thú Ready! animals=' + ANIMALS.length);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
}());
