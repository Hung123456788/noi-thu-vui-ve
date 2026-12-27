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
    comboTimer: null,
    timeTotal: 240,
    timeLeft: 240,
    timerId: null,
    isLocked: false,
    soundOn: true,
    musicOn: true,
    audioCtx: null,
    bgmTimer: null,
    bgmStep: 0,
    bgmActive: false,
    particles: [],
    particleTimer: null,
    hintsUsed: 0,
    toastTimer: null,
    debugEnabled: window.location.search.indexOf('debug=1') !== -1
  };

  var COMBO_WINDOW_MS = 5000;

  /* ---------- DOM Refs ---------- */
  var boardArea = document.getElementById('boardArea');
  var boardFrame = document.getElementById('boardFrame');
  var boardInner = document.getElementById('boardInner');
  var tileLayer = document.getElementById('tileLayer');
  var lineCanvas = document.getElementById('lineCanvas');
  var lineCtx = lineCanvas.getContext('2d');
  var fxLayer = document.getElementById('fxLayer');
  var toastEl = document.getElementById('toast');

  var hudLevel = document.getElementById('hudLevel');
  var hudGravity = document.getElementById('hudGravity');
  var hudScore = document.getElementById('hudScore');
  var comboBadge = document.getElementById('comboBadge');
  var comboBarWrap = document.getElementById('comboBarWrap');
  var comboBarFill = document.getElementById('comboBarFill');
  var timerWrap = document.getElementById('timerWrap');
  var timerBar = document.getElementById('timerBar');
  var timerText = document.getElementById('timerText');
  var hintCount = document.getElementById('hintCount');
  var shuffleCount = document.getElementById('shuffleCount');

  var btnHome = document.getElementById('btnHome');
  var btnHint = document.getElementById('btnHint');
  var btnShuffle = document.getElementById('btnShuffle');
  var btnMusic = document.getElementById('btnMusic');
  var musicIcon = document.getElementById('musicIcon');
  var btnSound = document.getElementById('btnSound');
  var soundIcon = document.getElementById('soundIcon');
  var winStars = document.getElementById('winStars');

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

  /* ---------- Web Audio SFX & Background Music ---------- */
  function ensureAudio() {
    if (!state.soundOn && !state.musicOn) {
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

  function playRawTone(f1, f2, dur, type, vol, delay) {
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
      osc.stop(now + dur + 0.025);
    } catch (e) {}
  }

  function playTone(f1, f2, dur, type, vol, delay) {
    if (!state.soundOn) {
      return;
    }
    playRawTone(f1, f2, dur, type, vol, delay);
  }

  function playBgmNote(freq, dur, type, vol) {
    if (!state.musicOn || !freq) {
      return;
    }
    playRawTone(freq, freq, dur, type, vol, 0);
  }

  // Cheerful C-Major music-box / marimba loop (32 eighth-note steps)
  var BGM_MELODY = [
    523.25, 0, 659.25, 587.33, 523.25, 0, 392.00, 0,
    440.00, 0, 523.25, 440.00, 392.00, 0, 0, 0,
    659.25, 0, 783.99, 659.25, 587.33, 0, 523.25, 0,
    440.00, 523.25, 587.33, 523.25, 392.00, 0, 523.25, 0
  ];
  var BGM_BASS = [
    261.63, 0, 0, 0, 196.00, 0, 0, 0,
    220.00, 0, 0, 0, 196.00, 0, 0, 0,
    261.63, 0, 0, 0, 246.94, 0, 0, 0,
    220.00, 0, 196.00, 0, 196.00, 0, 261.63, 0
  ];
  var BGM_SPARKLE = [
    1046.50, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 783.99, 0, 0, 0,
    1046.50, 0, 0, 0, 880.00, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 1046.50, 0
  ];

  function updateMusicUI() {
    if (!btnMusic || !musicIcon) {
      return;
    }
    musicIcon.className = 'btn-icon ' + (state.musicOn ? 'icon-music-on' : 'icon-music-off');
    btnMusic.className = state.musicOn ? 'icon-btn music-active' : 'icon-btn';
  }

  function stopBGM() {
    if (state.bgmTimer) {
      clearInterval(state.bgmTimer);
      state.bgmTimer = null;
    }
  }

  function startBGM() {
    if (!state.musicOn || !state.bgmActive) {
      return;
    }
    if (state.bgmTimer) {
      return;
    }
    ensureAudio();
    // Pause BGM briefly during match pop to prevent audio spike on A5 chip
    state.bgmTimer = setInterval(function () {
      if (!state.musicOn || !state.bgmActive || document.hidden || state.isLocked) {
        return;
      }
      var idx = state.bgmStep % BGM_MELODY.length;
      if (BGM_MELODY[idx]) {
        playBgmNote(BGM_MELODY[idx], 0.21, 'triangle', 0.032);
      }
      if (BGM_BASS[idx]) {
        playBgmNote(BGM_BASS[idx], 0.34, 'sine', 0.026);
      }
      if (BGM_SPARKLE[idx]) {
        playBgmNote(BGM_SPARKLE[idx], 0.26, 'sine', 0.015);
      }
      state.bgmStep = (state.bgmStep + 1) % BGM_MELODY.length;
    }, 235);
  }

  // Pentatonic rising notes so even high combos sound musical & joyful
  var MATCH_SCALE = [523.25, 587.33, 659.25, 783.99, 880.00, 1046.50, 1174.66];

  function sfxSelect() { playTone(560, 690, 0.065, 'sine', 0.07, 0); }
  function sfxWrong() {
    playTone(250, 190, 0.11, 'triangle', 0.08, 0);
    playTone(190, 150, 0.14, 'triangle', 0.07, 0.08);
  }
  function sfxHint() {
    playTone(659.25, 880, 0.09, 'sine', 0.07, 0);
    playTone(880, 1046.5, 0.12, 'sine', 0.07, 0.08);
  }
  function sfxShuffle() {
    playTone(340, 520, 0.09, 'sine', 0.06, 0);
    playTone(460, 640, 0.09, 'sine', 0.06, 0.07);
    playTone(580, 780, 0.12, 'triangle', 0.06, 0.14);
  }
  function sfxMatch(combo) {
    var baseIdx = Math.min(Math.max(0, (combo || 1) - 1), MATCH_SCALE.length - 1);
    var root = MATCH_SCALE[baseIdx];
    // 1. Crisp cute bubble pop
    playTone(root * 0.72, root * 1.15, 0.07, 'sine', 0.08, 0);
    // 2. Joyful harmonic chord chime rising with combo
    playTone(root, root, 0.16, 'triangle', 0.095, 0.03);
    playTone(root * 1.25, root * 1.25, 0.18, 'sine', 0.085, 0.08);
    playTone(root * 1.5, root * 1.5, 0.24, 'sine', 0.09, 0.13);
    // 3. Extra twinkling shimmer for streaks
    if (combo >= 2) {
      playTone(root * 2, root * 2, 0.28, 'sine', 0.065, 0.19);
    }
    if (combo >= 4) {
      playTone(root * 2.5, root * 2.5, 0.32, 'triangle', 0.06, 0.25);
    }
  }
  function sfxWin() {
    playTone(523.25, 523.25, 0.14, 'triangle', 0.1, 0.0);
    playTone(659.25, 659.25, 0.14, 'triangle', 0.1, 0.11);
    playTone(783.99, 783.99, 0.16, 'triangle', 0.1, 0.22);
    playTone(1046.50, 1046.50, 0.28, 'sine', 0.11, 0.34);
    playTone(1318.51, 1318.51, 0.42, 'sine', 0.09, 0.46);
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
    var els = [];
    var spots = [];
    var r, c, i;
    var hasEls = (state.elGrid && state.elGrid.length === state.totalR);
    for (r = 1; r <= state.rows; r++) {
      for (c = 1; c <= state.cols; c++) {
        if (state.grid[r][c] !== -1) {
          vals.push(state.grid[r][c]);
          els.push(hasEls ? state.elGrid[r][c] : null);
          spots.push({ r: r, c: c });
        }
      }
    }
    if (vals.length < 2) {
      return;
    }

    // Shuffle indices so each value stays paired with its exact DOM element (zero SVG re-parse!)
    var indices = [];
    for (i = 0; i < vals.length; i++) {
      indices.push(i);
    }

    var attempt = 0;
    do {
      shuffleArray(indices);
      for (i = 0; i < spots.length; i++) {
        state.grid[spots[i].r][spots[i].c] = vals[indices[i]];
        if (hasEls) {
          state.elGrid[spots[i].r][spots[i].c] = els[indices[i]];
        }
      }
      attempt++;
    } while (!findAnyValidPair() && attempt < 25);

    // Failsafe guarantee: swap two matching tiles next to each other (keeping el paired with val)
    if (!findAnyValidPair() && spots.length >= 2) {
      var targetVal = state.grid[spots[0].r][spots[0].c];
      var matchSpotIdx = -1;
      for (i = 1; i < spots.length; i++) {
        if (state.grid[spots[i].r][spots[i].c] === targetVal) {
          matchSpotIdx = i;
          break;
        }
      }
      if (matchSpotIdx > 1) {
        var rA = spots[1].r, cA = spots[1].c;
        var rB = spots[matchSpotIdx].r, cB = spots[matchSpotIdx].c;
        var tmpV = state.grid[rA][cA];
        state.grid[rA][cA] = state.grid[rB][cB];
        state.grid[rB][cB] = tmpV;
        if (hasEls) {
          var tmpE = state.elGrid[rA][cA];
          state.elGrid[rA][cA] = state.elGrid[rB][cB];
          state.elGrid[rB][cB] = tmpE;
        }
      }
    }
  }

  /* ---------- Gravity Shifting Rules (Moves val + DOM el together) ---------- */
  function applyGravity() {
    var mode = currentGravity().id;
    if (mode === 'none') {
      return;
    }
    var r, c, list, i, mid;
    var hasEls = (state.elGrid && state.elGrid.length === state.totalR);

    if (mode === 'down') {
      for (c = 1; c <= state.cols; c++) {
        list = [];
        for (r = state.rows; r >= 1; r--) {
          if (state.grid[r][c] !== -1) {
            list.push({ v: state.grid[r][c], e: hasEls ? state.elGrid[r][c] : null });
          }
        }
        for (r = state.rows, i = 0; r >= 1; r--, i++) {
          state.grid[r][c] = (i < list.length) ? list[i].v : -1;
          if (hasEls) { state.elGrid[r][c] = (i < list.length) ? list[i].e : null; }
        }
      }
    } else if (mode === 'up') {
      for (c = 1; c <= state.cols; c++) {
        list = [];
        for (r = 1; r <= state.rows; r++) {
          if (state.grid[r][c] !== -1) {
            list.push({ v: state.grid[r][c], e: hasEls ? state.elGrid[r][c] : null });
          }
        }
        for (r = 1, i = 0; r <= state.rows; r++, i++) {
          state.grid[r][c] = (i < list.length) ? list[i].v : -1;
          if (hasEls) { state.elGrid[r][c] = (i < list.length) ? list[i].e : null; }
        }
      }
    } else if (mode === 'left') {
      for (r = 1; r <= state.rows; r++) {
        list = [];
        for (c = 1; c <= state.cols; c++) {
          if (state.grid[r][c] !== -1) {
            list.push({ v: state.grid[r][c], e: hasEls ? state.elGrid[r][c] : null });
          }
        }
        for (c = 1, i = 0; c <= state.cols; c++, i++) {
          state.grid[r][c] = (i < list.length) ? list[i].v : -1;
          if (hasEls) { state.elGrid[r][c] = (i < list.length) ? list[i].e : null; }
        }
      }
    } else if (mode === 'right') {
      for (r = 1; r <= state.rows; r++) {
        list = [];
        for (c = state.cols; c >= 1; c--) {
          if (state.grid[r][c] !== -1) {
            list.push({ v: state.grid[r][c], e: hasEls ? state.elGrid[r][c] : null });
          }
        }
        for (c = state.cols, i = 0; c >= 1; c--, i++) {
          state.grid[r][c] = (i < list.length) ? list[i].v : -1;
          if (hasEls) { state.elGrid[r][c] = (i < list.length) ? list[i].e : null; }
        }
      }
    } else if (mode === 'center') {
      mid = Math.floor(state.cols / 2);
      for (r = 1; r <= state.rows; r++) {
        var leftList = [];
        var rightList = [];
        for (c = mid; c >= 1; c--) {
          if (state.grid[r][c] !== -1) {
            leftList.push({ v: state.grid[r][c], e: hasEls ? state.elGrid[r][c] : null });
          }
        }
        for (c = mid + 1; c <= state.cols; c++) {
          if (state.grid[r][c] !== -1) {
            rightList.push({ v: state.grid[r][c], e: hasEls ? state.elGrid[r][c] : null });
          }
        }
        for (c = mid, i = 0; c >= 1; c--, i++) {
          state.grid[r][c] = (i < leftList.length) ? leftList[i].v : -1;
          if (hasEls) { state.elGrid[r][c] = (i < leftList.length) ? leftList[i].e : null; }
        }
        for (c = mid + 1, i = 0; c <= state.cols; c++, i++) {
          state.grid[r][c] = (i < rightList.length) ? rightList[i].v : -1;
          if (hasEls) { state.elGrid[r][c] = (i < rightList.length) ? rightList[i].e : null; }
        }
      }
    }
  }

  /* ---------- Layout & Zero-Reparse Rendering ---------- */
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

  function buildBoardDOM() {
    computeBoardLayout();
    tileLayer.innerHTML = '';
    state.tileEls = {};
    state.elGrid = [];
    clearLine();

    var ts = state.tileSize;
    var size = ts - state.gap;
    var offset = Math.floor(state.gap / 2);
    var frag = document.createDocumentFragment();
    var r, c, animalIdx, animal, btn;

    for (r = 0; r < state.totalR; r++) {
      state.elGrid[r] = [];
      for (c = 0; c < state.totalC; c++) {
        state.elGrid[r][c] = null;
      }
    }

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
        frag.appendChild(btn);
        state.elGrid[r][c] = btn;
        state.tileEls[keyOf(r, c)] = btn;
      }
    }
    // Single batch DOM insertion (fast on iOS 9!)
    tileLayer.appendChild(frag);
  }

  // Fast incremental sync: NEVER parses SVG or destroys DOM nodes!
  function syncBoardPositions(recomputeLayout) {
    if (!state.elGrid || state.elGrid.length !== state.totalR) {
      buildBoardDOM();
      return;
    }
    if (recomputeLayout) {
      computeBoardLayout();
    }
    var ts = state.tileSize;
    var size = ts - state.gap;
    var offset = Math.floor(state.gap / 2);
    var r, c, btn, newLeft, newTop;
    state.tileEls = {};

    for (r = 1; r <= state.rows; r++) {
      for (c = 1; c <= state.cols; c++) {
        btn = state.elGrid[r][c];
        if (state.grid[r][c] === -1 || !btn) {
          continue;
        }
        newLeft = (state.padX + (c - 1) * ts + offset) + 'px';
        newTop = (state.padY + (r - 1) * ts + offset) + 'px';
        if (btn.style.left !== newLeft) { btn.style.left = newLeft; }
        if (btn.style.top !== newTop) { btn.style.top = newTop; }
        if (recomputeLayout) {
          btn.style.width = size + 'px';
          btn.style.height = size + 'px';
        }
        if (btn.getAttribute('data-r') !== String(r)) { btn.setAttribute('data-r', String(r)); }
        if (btn.getAttribute('data-c') !== String(c)) { btn.setAttribute('data-c', String(c)); }
        state.tileEls[keyOf(r, c)] = btn;
      }
    }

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

  function renderBoard() {
    syncBoardPositions(false);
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
  /* ---------- Visual Juice (Particles, Popups, Combo Bar, Stars) ---------- */
  function spawnFloatPop(x, y, text, extraClass) {
    if (!fxLayer) {
      return;
    }
    var el = document.createElement('div');
    el.className = 'float-pop' + (extraClass ? (' ' + extraClass) : '');
    el.style.left = Math.round(x) + 'px';
    el.style.top = Math.round(y) + 'px';
    el.innerHTML = text;
    fxLayer.appendChild(el);
    setTimeout(function () {
      if (el.parentNode) {
        el.parentNode.removeChild(el);
      }
    }, 980);
  }

  function startParticleLoop() {
    if (state.particleTimer) {
      return;
    }
    state.particleTimer = setInterval(function () {
      if (!state.particles.length) {
        clearInterval(state.particleTimer);
        state.particleTimer = null;
        return;
      }
      var active = [];
      var i, p, j, a, rr;
      // Only clear if no active match path is holding the canvas
      if (!state.isLocked) {
        clearLine();
      }
      for (i = 0; i < state.particles.length; i++) {
        p = state.particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += p.g;
        p.life -= p.decay;
        if (p.life <= 0) {
          continue;
        }
        active.push(p);
        lineCtx.save();
        lineCtx.globalAlpha = Math.max(0, Math.min(1, p.life));
        lineCtx.translate(p.x, p.y);
        lineCtx.rotate(p.rot);
        p.rot += p.vr;
        lineCtx.fillStyle = p.color;
        if (p.star) {
          lineCtx.beginPath();
          for (j = 0; j < 10; j++) {
            rr = (j % 2 === 0) ? p.r : p.r * 0.45;
            a = -Math.PI / 2 + j * Math.PI / 5;
            if (j === 0) { lineCtx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); }
            else { lineCtx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
          }
          lineCtx.closePath();
          lineCtx.fill();
        } else {
          lineCtx.beginPath();
          lineCtx.arc(0, 0, p.r, 0, Math.PI * 2, false);
          lineCtx.fill();
        }
        lineCtx.restore();
      }
      state.particles = active;
      if (!active.length && !state.isLocked) {
        clearLine();
      }
    }, 34);
  }

  function spawnSparkleBurst(x, y, count) {
    var palette = ['#FFD43B', '#FF8C32', '#FF70A6', '#54C6EB', '#4ED077', '#FFFFFF'];
    var i, angle, speed;
    for (i = 0; i < count; i++) {
      angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
      speed = 2.6 + Math.random() * 4.2;
      state.particles.push({
        x: x,
        y: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.2,
        g: 0.18,
        r: 4 + Math.random() * 5.5,
        rot: Math.random() * Math.PI,
        vr: (Math.random() - 0.5) * 0.25,
        color: palette[i % palette.length],
        star: (i % 2 === 0),
        life: 1,
        decay: 0.06 + Math.random() * 0.025
      });
    }
    startParticleLoop();
  }

  function spawnWinConfetti() {
    var palette = ['#FFD43B', '#FF70A6', '#54C6EB', '#4ED077', '#FF9E44', '#A78BFA'];
    var w = lineCanvas.width || 600;
    var i;
    for (i = 0; i < 22; i++) {
      state.particles.push({
        x: Math.random() * w,
        y: -10 - Math.random() * 80,
        vx: (Math.random() - 0.5) * 4.2,
        vy: 3.5 + Math.random() * 4.8,
        g: 0.12,
        r: 6 + Math.random() * 6,
        rot: Math.random() * Math.PI,
        vr: (Math.random() - 0.5) * 0.22,
        color: palette[i % palette.length],
        star: (i % 3 !== 0),
        life: 1,
        decay: 0.022 + Math.random() * 0.01
      });
    }
    startParticleLoop();
  }

  function stopComboBar() {
    if (state.comboTimer) {
      clearInterval(state.comboTimer);
      state.comboTimer = null;
    }
    if (comboBarWrap) {
      comboBarWrap.className = 'combo-bar-wrap hidden';
    }
  }

  function startComboBar() {
    if (!comboBarWrap || !comboBarFill) {
      return;
    }
    if (state.comboTimer) {
      clearInterval(state.comboTimer);
    }
    comboBarWrap.className = 'combo-bar-wrap';
    comboBarFill.style.width = '100%';
    state.comboTimer = setInterval(function () {
      var elapsed = new Date().getTime() - state.lastMatchTime;
      var remain = Math.max(0, 1 - (elapsed / COMBO_WINDOW_MS));
      comboBarFill.style.width = Math.round(remain * 100) + '%';
      if (remain <= 0) {
        state.combo = 0;
        stopComboBar();
        updateHUD();
      }
    }, 100);
  }

  function updateWinStars() {
    if (!winStars) {
      return;
    }
    var stars = 3;
    if (state.timedMode) {
      var ratio = state.timeLeft / Math.max(1, state.timeTotal);
      if (ratio < 0.2) { stars = 1; }
      else if (ratio < 0.45) { stars = 2; }
    } else {
      if (state.hintsUsed >= 4) { stars = 1; }
      else if (state.hintsUsed >= 2) { stars = 2; }
    }
    var starEls = winStars.querySelectorAll('.star-svg');
    var i;
    for (i = 0; i < starEls.length; i++) {
      var base = (i === 1) ? 'star-svg star-mid' : 'star-svg';
      starEls[i].className = (i < stars) ? base : (base + ' dim');
    }
  }

  function handleTileElement(tileEl) {
    if (state.isLocked || !tileEl) {
      return;
    }
    ensureAudio();
    startBGM();
    var r = parseInt(tileEl.getAttribute('data-r'), 10);
    var c = parseInt(tileEl.getAttribute('data-c'), 10);
    if (isNaN(r) || isNaN(c) || state.grid[r][c] === -1) {
      return;
    }

    if (!state.selected) {
      state.selected = { r: r, c: c };
      tileEl.className = 'onet-tile selected';
      sfxSelect();
      return;
    }

    if (state.selected.r === r && state.selected.c === c) {
      tileEl.className = 'onet-tile';
      state.selected = null;
      sfxSelect();
      return;
    }

    var r1 = state.selected.r;
    var c1 = state.selected.c;
    var sameAnimal = (state.grid[r1][c1] === state.grid[r][c]);
    var path = findPath(r1, c1, r, c);

    if (!path) {
      var prevEl = state.tileEls[keyOf(r1, c1)];
      if (sameAnimal) {
        // Gentle wiggle feedback when same animal is blocked by >2 turns
        if (prevEl) { prevEl.className = 'onet-tile shake'; }
        tileEl.className = 'onet-tile shake';
        state.selected = null;
        sfxWrong();
        setTimeout(function () {
          if (prevEl && prevEl.className === 'onet-tile shake') { prevEl.className = 'onet-tile'; }
          if (tileEl && tileEl.className === 'onet-tile shake') { tileEl.className = 'onet-tile'; }
        }, 360);
        return;
      }
      // Switch selection cleanly to newly tapped tile so kids don't get stuck
      if (prevEl) { prevEl.className = 'onet-tile'; }
      state.selected = { r: r, c: c };
      tileEl.className = 'onet-tile selected';
      sfxWrong();
      return;
    }

    // Valid match!
    state.isLocked = true;
    clearHintClasses();

    var now = new Date().getTime();
    if (now - state.lastMatchTime <= COMBO_WINDOW_MS) {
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

    var p1 = cellCenter(r1, c1);
    var p2 = cellCenter(r, c);
    var midX = (p1.x + p2.x) / 2;
    var midY = (p1.y + p2.y) / 2;

    drawMatchPath(path);
    spawnSparkleBurst(p1.x, p1.y, 5);
    spawnSparkleBurst(p2.x, p2.y, 5);

    // Floating score / combo praise popup
    if (state.combo >= 5) {
      spawnFloatPop(midX, midY, '+' + ptsGained + ' Siêu đỉnh!', 'pop-praise');
    } else if (state.combo === 4) {
      spawnFloatPop(midX, midY, '+' + ptsGained + ' Xuất sắc!', 'pop-praise');
    } else if (state.combo === 3) {
      spawnFloatPop(midX, midY, '+' + ptsGained + ' Tuyệt vời!', 'pop-praise');
    } else if (state.combo === 2) {
      spawnFloatPop(midX, midY, '+' + ptsGained + ' x2!', '');
    } else {
      spawnFloatPop(midX, midY, '+' + ptsGained, '');
    }
    if (state.timedMode) {
      spawnFloatPop(midX, midY + 26, '+4s', 'pop-bonus');
    }

    startComboBar();
    sfxMatch(state.combo);
    updateHUD();

    setTimeout(function () {
      state.grid[r1][c1] = -1;
      state.grid[r][c] = -1;
      if (el1) { el1.style.display = 'none'; }
      if (el2) { el2.style.display = 'none'; }
      if (state.elGrid && state.elGrid[r1]) { state.elGrid[r1][c1] = null; }
      if (state.elGrid && state.elGrid[r]) { state.elGrid[r][c] = null; }
      delete state.tileEls[keyOf(r1, c1)];
      delete state.tileEls[keyOf(r, c)];
      state.remaining -= 2;
      clearLine();

      if (state.remaining <= 0) {
        stopTimer();
        stopComboBar();
        var bonus = state.timedMode ? state.timeLeft * 2 : 50;
        state.score += bonus;
        saveBestScore();
        updateHUD();
        updateWinStars();
        winTitle.innerHTML = 'Giỏi quá! Qua màn ' + state.level + '!';
        winDesc.innerHTML = 'Màn tiếp theo: ' + nextGravity().desc;
        winScore.innerHTML = String(state.score);
        state.isLocked = false;
        sfxWin();
        spawnWinConfetti();
        showModal(winModal);
        return;
      }

      var hasGravity = (currentGravity().id !== 'none');
      if (hasGravity) {
        applyGravity();
      }

      var autoShuffled = false;
      if (!findAnyValidPair()) {
        shuffleRemainingValues();
        autoShuffled = true;
      }
      if (hasGravity || autoShuffled) {
        syncBoardPositions(false);
      }
      state.isLocked = false;
      if (autoShuffled) {
        sfxShuffle();
        showToast('Hết nước! Tự động đảo hình', 1400);
      }
    }, 240);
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
    state.hintsUsed = 0;
    state.shufflesLeft = 3;
    state.combo = 0;
    state.isLocked = false;
    state.lastMatchTime = 0;
    state.elGrid = null;
    stopComboBar();

    buildGridData();
    updateHUD();
    buildBoardDOM();
    startTimer();
    startBGM();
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

  /* ---------- Zero-Delay Touch Helper (eliminates 300ms lag on iOS 9) ---------- */
  var lastTouchTapAt = 0;

  var supportsPassive = false;
  try {
    var passiveTest = Object.defineProperty({}, 'passive', {
      get: function () {
        supportsPassive = true;
        return false;
      }
    });
    window.addEventListener('testPassive', null, passiveTest);
    window.removeEventListener('testPassive', null, passiveTest);
  } catch (e) {
    supportsPassive = false;
  }

  function addTouchStartFast(el, fn) {
    if (supportsPassive) {
      el.addEventListener('touchstart', fn, { passive: false });
    } else {
      el.addEventListener('touchstart', fn, false);
    }
  }

  function bindFastTap(el, handler) {
    if (!el) {
      return;
    }
    addTouchStartFast(el, function (e) {
      e.preventDefault();
      lastTouchTapAt = new Date().getTime();
      handler(e);
    });
    el.addEventListener('click', function (e) {
      if (new Date().getTime() - lastTouchTapAt < 450) {
        return;
      }
      handler(e);
    });
  }

  function findTileAncestor(node) {
    var cur = node;
    var depth = 0;
    while (cur && cur !== tileLayer && depth < 4) {
      if (cur.getAttribute && cur.getAttribute('data-r') !== null) {
        return cur;
      }
      cur = cur.parentNode;
      depth++;
    }
    return null;
  }

  function bindEvents() {
    // Single delegated zero-delay listener for ALL 48/96 tiles!
    addTouchStartFast(tileLayer, function (e) {
      var tile = findTileAncestor(e.target);
      if (!tile) {
        return;
      }
      e.preventDefault();
      lastTouchTapAt = new Date().getTime();
      handleTileElement(tile);
    });
    tileLayer.addEventListener('click', function (e) {
      if (new Date().getTime() - lastTouchTapAt < 450) {
        return;
      }
      var tile = findTileAncestor(e.target);
      if (tile) {
        handleTileElement(tile);
      }
    });

    bindFastTap(optEasy, function () {
      state.difficulty = 'easy';
      updateMenuToggles();
      sfxSelect();
    });
    bindFastTap(optMedium, function () {
      state.difficulty = 'medium';
      updateMenuToggles();
      sfxSelect();
    });
    bindFastTap(optRelax, function () {
      state.timedMode = false;
      updateMenuToggles();
      sfxSelect();
    });
    bindFastTap(optTimed, function () {
      state.timedMode = true;
      updateMenuToggles();
      sfxSelect();
    });

    bindFastTap(btnPlay, function () {
      state.bgmActive = true;
      ensureAudio();
      sfxMatch(1);
      hideModal(startModal);
      startNewGame();
    });

    bindFastTap(btnHome, function () {
      stopTimer();
      stopComboBar();
      saveBestScore();
      showModal(startModal);
      sfxSelect();
    });

    bindFastTap(btnHint, function () {
      if (state.isLocked || state.hintsLeft <= 0 || state.remaining <= 0) {
        return;
      }
      clearHintClasses();
      var pair = findAnyValidPair();
      if (!pair) {
        shuffleRemainingValues();
        syncBoardPositions(false);
        pair = findAnyValidPair();
      }
      if (pair) {
        state.hintsLeft--;
        state.hintsUsed++;
        state.hintPair = pair;
        applyHintClasses();
        updateHUD();
        sfxHint();
      }
    });

    bindFastTap(btnShuffle, function () {
      if (state.isLocked || state.shufflesLeft <= 0 || state.remaining <= 0) {
        return;
      }
      clearHintClasses();
      state.selected = null;
      state.shufflesLeft--;
      shuffleRemainingValues();
      syncBoardPositions(false);
      updateHUD();
      sfxShuffle();
      showToast('Đã đảo hình!', 900);
    });

    bindFastTap(btnMusic, function () {
      state.musicOn = !state.musicOn;
      updateMusicUI();
      try {
        window.localStorage.setItem('noiThuVuiVe_v1_music', state.musicOn ? '1' : '0');
      } catch (e) {}
      if (state.musicOn) {
        state.bgmActive = true;
        startBGM();
        sfxSelect();
      } else {
        stopBGM();
      }
    });

    bindFastTap(btnSound, function () {
      state.soundOn = !state.soundOn;
      soundIcon.className = 'btn-icon ' + (state.soundOn ? 'icon-sound-on' : 'icon-sound-off');
      try {
        window.localStorage.setItem('noiThuVuiVe_v1_sound', state.soundOn ? '1' : '0');
      } catch (e) {}
      if (state.soundOn) {
        sfxSelect();
      }
    });

    bindFastTap(btnNextLevel, function () {
      hideModal(winModal);
      state.level++;
      startLevel();
      sfxShuffle();
    });
    bindFastTap(btnWinMenu, function () {
      hideModal(winModal);
      showModal(startModal);
    });

    bindFastTap(btnRetry, function () {
      hideModal(loseModal);
      startNewGame();
      sfxShuffle();
    });
    bindFastTap(btnLoseMenu, function () {
      hideModal(loseModal);
      showModal(startModal);
    });

    if (btnStartSplash && splashScreen) {
      bindFastTap(btnStartSplash, function () {
        state.bgmActive = true;
        ensureAudio();
        sfxWin();
        startBGM();
        splashScreen.className = 'splash-screen splash-hiding';
        setTimeout(function () {
          splashScreen.className = 'splash-screen hidden';
        }, 260);
      });
    }

    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        stopBGM();
      } else if (state.musicOn && state.bgmActive) {
        startBGM();
      }
    });

    var resizeTimer = null;
    window.addEventListener('resize', function () {
      if (resizeTimer) { clearTimeout(resizeTimer); }
      resizeTimer = setTimeout(function () {
        if (state.remaining > 0) {
          syncBoardPositions(true);
        }
      }, 100);
    });
    window.addEventListener('orientationchange', function () {
      setTimeout(function () {
        if (state.remaining > 0) {
          syncBoardPositions(true);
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
      if (window.localStorage.getItem('noiThuVuiVe_v1_music') === '0') {
        state.musicOn = false;
      }
    } catch (e) {}
    updateMusicUI();
    loadBestScore();
    populateMenuIcons();
    updateMenuToggles();
    bindEvents();
    registerOfflineSupport();
    logDebug('Nối Thú Ready! animals=' + ANIMALS.length + ', bgm=on');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
}());
