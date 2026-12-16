// Twice Upon a Postcard — game state, input, HUD and overlays.
// Two paintings of the same postcard sit side by side; eight differences
// hide between them. Click one on either painting to ring it on both.
(function () {
  'use strict';

  var canvas = document.getElementById('game');
  var ctx = canvas.getContext('2d');
  var W = 1280, H = 720;
  var PIC_W = 580, PIC_H = 435;
  var LEFT = { x: 36, y: 148 }, RIGHT = { x: 664, y: 148 };

  var params = new URLSearchParams(location.search);
  var sceneIdx = Math.min(3, Math.max(0, parseInt(params.get('scene') || '0', 10) || 0));

  var unlocked = 0;
  try { unlocked = Math.min(3, parseInt(localStorage.getItem('postcard-unlocked') || '0', 10) || 0); }
  catch (e) { unlocked = 0; }
  if (params.has('scene')) unlocked = Math.max(unlocked, sceneIdx);

  var state = 'play'; // play | clear | results | select | help | paused
  var found = [], score = 0, totalScore = 0, mistakes = 0, hintsLeft = 3;
  var startedAt = performance.now(), elapsedBefore = 0, clearTime = 0;
  var combo = 0, lastFindAt = 0, message = '', messageUntil = 0;
  var hintDiff = null, hintUntil = 0, wrongMark = null, wrongUntil = 0;
  var cross = { x: 290, y: 217, show: false };
  var results = [null, null, null, null];
  var buttons = [];

  function scene() { return window.SCENES[sceneIdx]; }
  function remaining() { return scene().diffs.length - found.filter(Boolean).length; }
  function elapsed() {
    return elapsedBefore + (state === 'play' ? (performance.now() - startedAt) / 1000 : 0);
  }
  function fmtTime(s) {
    s = Math.floor(s);
    return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2);
  }
  function say(text, ms) { message = text; messageUntil = performance.now() + (ms || 2600); }

  function startScene(idx) {
    sceneIdx = idx;
    found = scene().diffs.map(function () { return false; });
    score = 0; mistakes = 0; hintsLeft = 3; combo = 0;
    elapsedBefore = 0; startedAt = performance.now();
    hintDiff = null; wrongMark = null; state = 'play';
    say(scene().place + ' — find ' + scene().diffs.length + ' differences.', 3200);
  }

  // Optional demo/screenshot state: ?scene=1&found=3&hint=1 or ?results=1
  startScene(sceneIdx);
  var presetFound = Math.min(scene().diffs.length - 1,
    Math.max(0, parseInt(params.get('found') || '0', 10) || 0));
  for (var i = 0; i < presetFound; i++) { found[i] = true; score += 100; }
  if (params.get('hint') === '1') {
    hintDiff = scene().diffs[presetFound];
    hintUntil = performance.now() + 60000;
    hintsLeft = 2;
  }
  if (params.get('results') === '1') {
    results = window.SCENES.map(function (s, i) {
      return { time: 96 + i * 23, score: 900 - i * 60, stars: i === 3 ? 2 : 3 };
    });
    totalScore = results.reduce(function (a, r) { return a + r.score; }, 0);
    state = 'results';
  }
  if (params.has('scene') || params.has('found')) {
    startedAt = performance.now() - 47000; // a believable mid-game clock
  }

  function starsFor(time, mist, hintsUsed) {
    var s = 3;
    if (time > scene().par) s--;
    if (mist >= 3 || hintsUsed >= 2) s--;
    return Math.max(1, s);
  }

  function finishScene() {
    clearTime = elapsed();
    var bonus = Math.max(0, Math.round((scene().par - clearTime) * 2));
    score += 200 + bonus;
    totalScore += score;
    results[sceneIdx] = {
      time: clearTime, score: score,
      stars: starsFor(clearTime, mistakes, 3 - hintsLeft)
    };
    if (sceneIdx < 3) {
      unlocked = Math.max(unlocked, sceneIdx + 1);
      try { localStorage.setItem('postcard-unlocked', String(unlocked)); } catch (e) {}
    }
    state = sceneIdx === 3 ? 'results' : 'clear';
    window.Sfx.clear();
  }

  function markAt(px, py) {
    if (state !== 'play') return;
    var diffs = scene().diffs;
    for (var i = 0; i < diffs.length; i++) {
      if (found[i]) continue;
      var d = diffs[i];
      if (Math.hypot(px - d.x, py - d.y) <= d.r) {
        found[i] = true;
        var now = performance.now();
        combo = (now - lastFindAt < 7000) ? combo + 1 : 0;
        lastFindAt = now;
        var gained = 100 + combo * 25;
        score += gained;
        if (hintDiff === d) hintDiff = null;
        say('Found: ' + d.label + '  (+' + gained + ')' +
            (combo ? '  combo ×' + (combo + 1) : ''));
        window.Sfx.found();
        if (remaining() === 0) finishScene();
        return;
      }
    }
    mistakes++;
    combo = 0;
    elapsedBefore += 5;
    wrongMark = { x: px, y: py };
    wrongUntil = performance.now() + 700;
    say('Nothing differs there. (+5s)');
    window.Sfx.wrong();
  }

  function useHint() {
    if (state !== 'play') return;
    if (hintsLeft <= 0) { say('No hints left on this postcard.'); return; }
    var open = scene().diffs.filter(function (d, i) { return !found[i]; });
    if (!open.length) return;
    hintDiff = open[Math.floor(Math.random() * open.length)];
    hintUntil = performance.now() + 2600;
    hintsLeft--;
    score = Math.max(0, score - 50);
    say('Hint: look inside the pulsing ring. (−50)');
    window.Sfx.hint();
  }

  /* ---------------- drawing ---------------- */
  function rrect(x, y, w, h, r, fill, stroke) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke(); }
  }
  function text(str, x, y, size, col, align, bold) {
    ctx.fillStyle = col || '#2c3542';
    ctx.font = (bold ? 'bold ' : '') + size + 'px Georgia, serif';
    ctx.textAlign = align || 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(str, x, y);
  }

  function drawPicture(origin, twin, label) {
    // postcard frame with a stamp corner
    rrect(origin.x - 10, origin.y - 10, PIC_W + 20, PIC_H + 20, 8, '#fffdf6', '#c9b083');
    ctx.save();
    ctx.translate(origin.x, origin.y);
    window.Art.drawScene(ctx, scene().id, twin);
    // found rings
    scene().diffs.forEach(function (d, i) {
      if (!found[i]) return;
      ctx.beginPath(); ctx.arc(d.x, d.y, d.r - 4, 0, Math.PI * 2);
      ctx.strokeStyle = '#d63a2f'; ctx.lineWidth = 4; ctx.stroke();
      ctx.beginPath(); ctx.arc(d.x, d.y, d.r - 4, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(d.x - 7, d.y); ctx.lineTo(d.x - 2, d.y + 6); ctx.lineTo(d.x + 9, d.y - 7);
      ctx.strokeStyle = '#d63a2f'; ctx.lineWidth = 3.5; ctx.lineCap = 'round'; ctx.stroke();
    });
    // hint ring
    if (hintDiff && performance.now() < hintUntil && state === 'play') {
      var pulse = 34 + Math.sin(performance.now() / 160) * 7;
      ctx.beginPath(); ctx.arc(hintDiff.x, hintDiff.y, pulse, 0, Math.PI * 2);
      ctx.strokeStyle = '#f2b134'; ctx.lineWidth = 4;
      ctx.setLineDash([9, 7]); ctx.stroke(); ctx.setLineDash([]);
    }
    // wrong-click cross (only on the picture that was clicked is mirrored
    // too, so the player sees the penalty land)
    if (wrongMark && performance.now() < wrongUntil) {
      var w = wrongMark;
      ctx.strokeStyle = '#7a2d24'; ctx.lineWidth = 4; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(w.x - 11, w.y - 11); ctx.lineTo(w.x + 11, w.y + 11);
      ctx.moveTo(w.x + 11, w.y - 11); ctx.lineTo(w.x - 11, w.y + 11);
      ctx.stroke();
    }
    // keyboard crosshair, mirrored
    if (cross.show && state === 'play') {
      ctx.strokeStyle = 'rgba(30,60,90,0.9)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(cross.x, cross.y, 14, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cross.x - 20, cross.y); ctx.lineTo(cross.x - 6, cross.y);
      ctx.moveTo(cross.x + 6, cross.y); ctx.lineTo(cross.x + 20, cross.y);
      ctx.moveTo(cross.x, cross.y - 20); ctx.lineTo(cross.x, cross.y - 6);
      ctx.moveTo(cross.x, cross.y + 6); ctx.lineTo(cross.x, cross.y + 20);
      ctx.stroke();
    }
    ctx.restore();
    // stamp + caption
    rrect(origin.x + PIC_W - 58, origin.y + 12, 44, 52, 3, '#f6e8c8', '#c9b083');
    text(twin ? 'TWIN' : 'ORIG.', origin.x + PIC_W - 36, origin.y + 30, 11, '#8a6d3f', 'center', true);
    text('✉', origin.x + PIC_W - 36, origin.y + 50, 17, '#b5542f', 'center');
    text(label, origin.x + PIC_W / 2, origin.y + PIC_H + 26, 16, '#6b5636', 'center', true);
  }

  function drawButton(x, y, w, label, action, primary) {
    rrect(x, y, w, 40, 8, primary ? '#b5542f' : '#fffdf6', primary ? '#8a4526' : '#c9b083');
    text(label, x + w / 2, y + 21, 16, primary ? '#ffffff' : '#5b4632', 'center', true);
    buttons.push({ x: x, y: y, w: w, h: 40, action: action });
  }

  function draw() {
    buttons = [];
    ctx.fillStyle = '#f4ead5'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#eadfc6'; ctx.fillRect(0, 0, W, 128);
    ctx.fillStyle = '#c9b083'; ctx.fillRect(0, 128, W, 3);

    text('✉  Twice Upon a Postcard', 36, 38, 34, '#4a3826', 'left', true);
    text(scene().title + '  ·  ' + scene().place, 38, 76, 18, '#7a6448');
    text('Click a difference on either postcard — it rings on both.',
         38, 104, 15, '#97805f');

    // big remaining counter
    rrect(880, 18, 168, 96, 12, '#b5542f');
    text(String(remaining()), 964, 58, 52, '#ffffff', 'center', true);
    text(remaining() === 1 ? 'difference left' : 'differences left',
         964, 96, 15, '#ffd9c4', 'center', true);
    text('Score  ' + score, 1072, 36, 19, '#4a3826', 'left', true);
    text('Time  ' + fmtTime(elapsed()) + '  / par ' + fmtTime(scene().par),
         1072, 64, 17, '#6b5636');
    text('Mistakes  ' + mistakes + '   Hints  ' + hintsLeft, 1072, 90, 17, '#6b5636');

    drawPicture(LEFT, false, 'The original postcard');
    drawPicture(RIGHT, true, 'Its near-identical twin');

    // progress pips
    var pipY = 652;
    scene().diffs.forEach(function (d, i) {
      var x = 470 + i * 44;
      ctx.beginPath(); ctx.arc(x, pipY, 13, 0, Math.PI * 2);
      ctx.fillStyle = found[i] ? '#d63a2f' : '#fffdf6'; ctx.fill();
      ctx.strokeStyle = '#c9b083'; ctx.lineWidth = 2; ctx.stroke();
      if (found[i]) text('✓', x, pipY + 1, 15, '#ffffff', 'center', true);
    });

    if (message && performance.now() < messageUntil) {
      text(message, W / 2, 692, 18, '#5b4632', 'center', true);
    } else {
      text('Arrows + Enter also work · H hint · P pause · R restart · ? help',
           W / 2, 692, 15, '#97805f', 'center');
    }

    drawButton(36, 632, 150, '💡 Hint (H)', 'hint');
    drawButton(198, 632, 150, '↺ Restart (R)', 'restart');
    drawButton(932, 632, 150, '✉ Postcards', 'select');
    drawButton(1094, 632, 150, '? Help', 'help');

    if (state === 'clear') drawClear();
    if (state === 'results') drawResults();
    if (state === 'select') drawSelect();
    if (state === 'help') drawHelp();
    if (state === 'paused') drawPaused();
  }

  function panel(w, h) {
    ctx.fillStyle = 'rgba(35,28,20,0.55)'; ctx.fillRect(0, 0, W, H);
    var x = (W - w) / 2, y = (H - h) / 2;
    rrect(x, y, w, h, 16, '#fffaf0', '#c9b083');
    return { x: x, y: y, w: w, h: h };
  }
  function starRow(cx, cy, n) {
    for (var i = 0; i < 3; i++) {
      text(i < n ? '★' : '☆', cx + (i - 1) * 52, cy, 44,
           i < n ? '#f2b134' : '#cbb894', 'center', true);
    }
  }
  function drawClear() {
    var p = panel(560, 380), r = results[sceneIdx];
    text('Postcard complete!', W / 2, p.y + 58, 34, '#4a3826', 'center', true);
    starRow(W / 2, p.y + 118, r.stars);
    text('Time ' + fmtTime(r.time) + '  ·  Score ' + r.score +
         '  ·  Mistakes ' + mistakes, W / 2, p.y + 172, 19, '#6b5636', 'center');
    text('All eight differences found. The next postcard', W / 2, p.y + 212, 17, '#97805f', 'center');
    text('is already in the post…', W / 2, p.y + 238, 17, '#97805f', 'center');
    drawButton(W / 2 - 190, p.y + 278, 180, 'Next postcard →', 'next', true);
    drawButton(W / 2 + 10, p.y + 278, 180, 'Replay', 'restart');
  }
  function drawResults() {
    var p = panel(640, 470);
    text('✉  The Full Tour', W / 2, p.y + 54, 36, '#4a3826', 'center', true);
    text('Four postcards, thirty-two differences, all found.',
         W / 2, p.y + 94, 17, '#97805f', 'center');
    window.SCENES.forEach(function (s, i) {
      var y = p.y + 146 + i * 52, r = results[i];
      text(s.title.replace('Postcard ', ''), p.x + 56, y, 18, '#5b4632', 'left', true);
      if (r) {
        text('★'.repeat(r.stars) + '☆'.repeat(3 - r.stars), p.x + 420, y, 22, '#f2b134', 'center');
        text(fmtTime(r.time) + ' · ' + r.score, p.x + 584, y, 17, '#6b5636', 'right');
      } else {
        text('not yet posted', p.x + 584, y, 16, '#b3a184', 'right');
      }
    });
    text('Total score  ' + totalScore, W / 2, p.y + 372, 24, '#b5542f', 'center', true);
    drawButton(W / 2 - 190, p.y + 398, 180, 'Play again', 'again', true);
    drawButton(W / 2 + 10, p.y + 398, 180, '✉ Postcards', 'select');
  }
  function drawSelect() {
    var p = panel(620, 430);
    text('Choose a postcard', W / 2, p.y + 52, 32, '#4a3826', 'center', true);
    window.SCENES.forEach(function (s, i) {
      var y = p.y + 104 + i * 66, locked = i > unlocked;
      rrect(p.x + 50, y, 520, 54, 10, locked ? '#efe6d2' : '#fffdf6', '#c9b083');
      text((locked ? '🔒 ' : '✉ ') + s.title, p.x + 76, y + 28, 19,
           locked ? '#b3a184' : '#5b4632', 'left', true);
      if (results[i]) text('★'.repeat(results[i].stars), p.x + 544, y + 28, 20, '#f2b134', 'right');
      if (!locked) buttons.push({ x: p.x + 50, y: y, w: 520, h: 54, action: 'scene:' + i });
    });
    drawButton(W / 2 - 90, p.y + 376, 180, 'Back (Esc)', 'back');
  }
  function drawHelp() {
    var p = panel(620, 440);
    text('How to play', W / 2, p.y + 50, 32, '#4a3826', 'center', true);
    var lines = [
      'Each postcard is painted twice. Eight details differ',
      'between the original (left) and its twin (right).',
      '',
      'Mouse click      mark a difference on either painting',
      'Arrow keys       move the crosshair (mirrored on both)',
      'Enter / Space    mark at the crosshair',
      'H                hint — pulsing ring (3 per card, −50)',
      'P                pause        R   restart this card',
      '1–4              jump to an unlocked postcard',
      'Esc              postcard select / back',
      '',
      '100 points per find, combo bonus for chained finds,',
      'a wrong click costs +5 seconds. Finish all four cards',
      'for the full-tour results.'
    ];
    lines.forEach(function (ln, i) {
      text(ln, p.x + 70, p.y + 96 + i * 23, 16.5, '#5b4632');
    });
    drawButton(W / 2 - 90, p.y + 386, 180, 'Back (Esc)', 'back', true);
  }
  function drawPaused() {
    var p = panel(420, 240);
    text('Paused', W / 2, p.y + 66, 34, '#4a3826', 'center', true);
    text('The postcards will wait.', W / 2, p.y + 110, 17, '#97805f', 'center');
    drawButton(W / 2 - 90, p.y + 146, 180, 'Resume (P)', 'resume', true);
  }

  /* ---------------- input ---------------- */
  function toCanvas(e) {
    var r = canvas.getBoundingClientRect();
    return {
      x: (e.clientX - r.left) * W / r.width,
      y: (e.clientY - r.top) * H / r.height
    };
  }
  function act(action) {
    window.Sfx.click();
    if (action === 'hint') useHint();
    else if (action === 'restart') { totalScore -= (results[sceneIdx] ? results[sceneIdx].score : 0); results[sceneIdx] = null; startScene(sceneIdx); }
    else if (action === 'next') startScene(Math.min(3, sceneIdx + 1));
    else if (action === 'again') { results = [null, null, null, null]; totalScore = 0; startScene(0); }
    else if (action === 'select') state = 'select';
    else if (action === 'help') state = 'help';
    else if (action === 'back' || action === 'resume') {
      if (state === 'paused') startedAt = performance.now();
      state = 'play';
    } else if (action.indexOf('scene:') === 0) {
      startScene(parseInt(action.slice(6), 10));
    }
  }
  canvas.addEventListener('pointerdown', function (e) {
    canvas.focus();
    var p = toCanvas(e);
    for (var i = buttons.length - 1; i >= 0; i--) {
      var b = buttons[i];
      if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) {
        act(b.action); return;
      }
    }
    if (state !== 'play') return;
    [LEFT, RIGHT].forEach(function (o) {
      var px = p.x - o.x, py = p.y - o.y;
      if (px >= 0 && px <= PIC_W && py >= 0 && py <= PIC_H) markAt(px, py);
    });
  });
  canvas.addEventListener('pointermove', function (e) {
    var p = toCanvas(e);
    [LEFT, RIGHT].forEach(function (o) {
      var px = p.x - o.x, py = p.y - o.y;
      if (px >= 0 && px <= PIC_W && py >= 0 && py <= PIC_H) {
        cross.x = px; cross.y = py; cross.show = true;
      }
    });
  });

  document.addEventListener('keydown', function (e) {
    var k = e.key;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].indexOf(k) >= 0) e.preventDefault();
    if (k.indexOf('Arrow') === 0 && state === 'play') {
      var step = e.shiftKey ? 26 : 10;
      if (k === 'ArrowLeft') cross.x -= step;
      if (k === 'ArrowRight') cross.x += step;
      if (k === 'ArrowUp') cross.y -= step;
      if (k === 'ArrowDown') cross.y += step;
      cross.x = Math.max(0, Math.min(PIC_W, cross.x));
      cross.y = Math.max(0, Math.min(PIC_H, cross.y));
      cross.show = true;
    } else if ((k === 'Enter' || k === ' ') && state === 'play') {
      markAt(cross.x, cross.y);
    } else if (k === 'Enter' && state === 'clear') act('next');
    else if (k === 'h' || k === 'H') useHint();
    else if (k === 'r' || k === 'R') act('restart');
    else if (k === 'p' || k === 'P') {
      if (state === 'play') { elapsedBefore = elapsed(); state = 'paused'; }
      else if (state === 'paused') act('resume');
    } else if (k === '?') state = state === 'help' ? 'play' : 'help';
    else if (k === 'Escape') {
      state = (state === 'play') ? 'select' : 'play';
      if (state === 'play') startedAt = performance.now();
    } else if (/^[1-4]$/.test(k)) {
      var idx = parseInt(k, 10) - 1;
      if (idx <= unlocked) startScene(idx);
    }
  });

  window.__postcard = {
    state: function () {
      return { scene: sceneIdx, remaining: remaining(), score: score, state: state };
    },
    mark: markAt
  };

  (function loop() { draw(); requestAnimationFrame(loop); })();
})();
