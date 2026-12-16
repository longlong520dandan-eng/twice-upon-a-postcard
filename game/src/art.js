// Twice Upon a Postcard — all artwork is procedural Canvas 2D.
// drawScene(ctx, sceneId, twin): paints one 580x435 postcard at the current
// transform origin. twin=false is the original; twin=true applies exactly
// the differences catalogued in scenes.js and nothing else.
(function () {
  'use strict';

  function circle(c, x, y, r, fill) {
    c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2);
    if (fill) { c.fillStyle = fill; c.fill(); }
  }
  function ellipse(c, x, y, rx, ry, fill, rot) {
    c.beginPath(); c.ellipse(x, y, rx, ry, rot || 0, 0, Math.PI * 2);
    if (fill) { c.fillStyle = fill; c.fill(); }
  }
  function poly(c, pts, fill) {
    c.beginPath();
    c.moveTo(pts[0][0], pts[0][1]);
    for (var i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
    c.closePath();
    if (fill) { c.fillStyle = fill; c.fill(); }
  }
  function line(c, x1, y1, x2, y2, stroke, w) {
    c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2);
    c.strokeStyle = stroke; c.lineWidth = w || 2; c.lineCap = 'round'; c.stroke();
  }
  function rect(c, x, y, w, h, fill) {
    c.fillStyle = fill; c.fillRect(x, y, w, h);
  }
  function rrect(c, x, y, w, h, r, fill) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
    if (fill) { c.fillStyle = fill; c.fill(); }
  }
  function grad(c, y0, y1, stops) {
    var g = c.createLinearGradient(0, y0, 0, y1);
    stops.forEach(function (s) { g.addColorStop(s[0], s[1]); });
    return g;
  }
  function pine(c, x, y, s, dark, snow) {
    rect(c, x - 3 * s, y - 14 * s, 6 * s, 16 * s, '#5b4030');
    var tiers = [[30, 0], [24, -26], [17, -50]];
    tiers.forEach(function (t) {
      poly(c, [[x - t[0] * s, y - 8 * s + t[1] * s],
               [x + t[0] * s, y - 8 * s + t[1] * s],
               [x, y - 44 * s + t[1] * s]], dark);
      if (snow) poly(c, [[x - 8 * s, y - 34 * s + t[1] * s],
                         [x + 8 * s, y - 34 * s + t[1] * s],
                         [x, y - 44 * s + t[1] * s]], '#ffffff');
    });
  }
  function bird(c, x, y, s, col) {
    c.beginPath();
    c.arc(x - 7 * s, y, 7 * s, Math.PI * 1.15, Math.PI * 1.95);
    c.arc(x + 7 * s, y, 7 * s, Math.PI * 1.05, Math.PI * 1.85);
    c.strokeStyle = col; c.lineWidth = 2.2 * s; c.lineCap = 'round'; c.stroke();
  }

  /* ---------------- Postcard I: Alpine cable car ---------------- */
  function alpine(c, twin) {
    rect(c, 0, 0, 580, 435, grad(c, 0, 435, [[0, '#a8d4f0'], [0.55, '#dceefb'], [1, '#ffffff']]));
    // sun (difference: colour)
    circle(c, 492, 62, 40, twin ? 'rgba(255,150,80,0.35)' : 'rgba(255,220,120,0.45)');
    circle(c, 492, 62, 26, twin ? '#f07f3c' : '#ffd94d');
    // clouds
    [[110, 56], [330, 40], [430, 110]].forEach(function (p) {
      ellipse(c, p[0], p[1], 42, 14, 'rgba(255,255,255,0.9)');
      ellipse(c, p[0] + 26, p[1] + 4, 30, 11, 'rgba(255,255,255,0.9)');
    });
    // birds (difference: flock size)
    bird(c, 168, 74, 1, '#33506b'); bird(c, 196, 86, 0.85, '#33506b');
    bird(c, 224, 70, 0.95, '#33506b');
    if (!twin) bird(c, 196, 58, 0.8, '#33506b');
    // far + near mountains
    poly(c, [[-20, 300], [120, 130], [250, 300]], '#8fb3cc');
    poly(c, [[150, 300], [330, 105], [500, 300]], '#7ba3c2');
    poly(c, [[360, 300], [500, 150], [620, 300]], '#8fb3cc');
    poly(c, [[92, 168], [120, 130], [148, 168], [132, 158], [120, 172], [106, 158]], '#ffffff');
    poly(c, [[296, 148], [330, 105], [364, 148], [346, 136], [330, 154], [314, 136]], '#ffffff');
    poly(c, [[472, 184], [500, 150], [528, 184], [514, 174], [500, 188], [486, 174]], '#ffffff');
    // snowfield
    poly(c, [[0, 300], [580, 282], [580, 435], [0, 435]], '#f7fbff');
    ellipse(c, 300, 430, 340, 60, '#e8f2fb');
    // cable lines + pylons
    line(c, -10, 96, 590, 210, '#4a5a6a', 2.5);
    line(c, -10, 112, 590, 226, '#4a5a6a', 2);
    line(c, 70, 330, 70, 118, '#5a6a7a', 6);
    line(c, 44, 128, 96, 128, '#5a6a7a', 5);
    line(c, 522, 330, 522, 196, '#5a6a7a', 6);
    line(c, 496, 204, 548, 204, '#5a6a7a', 5);
    // cable car (difference: paint)
    var carCol = twin ? '#1f8a8a' : '#d64541';
    line(c, 318, 132, 318, 150, '#3c4a58', 5);
    rrect(c, 282, 150, 72, 58, 10, carCol);
    rrect(c, 290, 158, 24, 26, 4, '#cfeaf7');
    rrect(c, 322, 158, 24, 26, 4, '#cfeaf7');
    rect(c, 282, 192, 72, 6, 'rgba(0,0,0,0.18)');
    circle(c, 318, 176, 5, '#f4d8a0'); // passenger head
    // station hut
    rect(c, 62, 292, 104, 66, '#a4714f');
    poly(c, [[50, 294], [114, 252], [178, 294]], '#7a4f35');
    poly(c, [[50, 294], [114, 252], [178, 294], [160, 294], [114, 264], [68, 294]], '#ffffff');
    rect(c, 132, 316, 24, 42, '#5b3d28');
    // window (difference: lit vs dark)
    rrect(c, 84, 306, 30, 26, 3, twin ? '#33414f' : '#ffd94d');
    line(c, 99, 306, 99, 332, '#7a4f35', 3);
    line(c, 84, 319, 114, 319, '#7a4f35', 3);
    // flag (difference: present vs gone)
    line(c, 96, 252, 96, 222, '#5a6a7a', 3);
    if (!twin) poly(c, [[96, 222], [122, 230], [96, 240]], '#d64541');
    // pines (difference: one missing)
    pine(c, 222, 356, 1.05, '#2e6b4f', true);
    pine(c, 262, 374, 0.8, '#35755a', true);
    if (!twin) pine(c, 478, 356, 1.1, '#2e6b4f', true);
    pine(c, 532, 382, 0.85, '#35755a', true);
    pine(c, 36, 392, 0.9, '#2e6b4f', true);
    // snowman (difference: hat)
    circle(c, 168, 398, 24, '#ffffff');
    circle(c, 168, 366, 16, '#ffffff');
    circle(c, 162, 362, 2.2, '#26313d'); circle(c, 174, 362, 2.2, '#26313d');
    poly(c, [[168, 366], [184, 370], [168, 372]], '#f07f3c');
    circle(c, 168, 392, 2.6, '#26313d'); circle(c, 168, 404, 2.6, '#26313d');
    line(c, 148, 392, 126, 376, '#7a4f35', 4);
    line(c, 188, 392, 210, 378, '#7a4f35', 4);
    if (!twin) { rect(c, 152, 340, 32, 6, '#26313d'); rect(c, 158, 318, 20, 24, '#26313d'); }
    rect(c, 154, 378, 28, 7, '#d64541');
    // skier (difference: scarf colour)
    line(c, 384, 404, 424, 396, '#d64541', 4);
    line(c, 388, 410, 428, 402, '#d64541', 4);
    line(c, 398, 400, 392, 376, '#26313d', 6);
    line(c, 392, 376, 406, 358, '#2b6cb0', 8);
    line(c, 406, 362, 424, 374, '#2b6cb0', 5);
    line(c, 424, 374, 430, 398, '#8a97a5', 2.5);
    circle(c, 410, 350, 8, '#f4c99b');
    poly(c, [[402, 348], [418, 348], [410, 334]], '#2b6cb0');
    line(c, 404, 360, 386, 372, twin ? '#8e44ad' : '#f2b134', 6);
    // tracks
    c.beginPath(); c.moveTo(330, 420); c.quadraticCurveTo(380, 408, 392, 402);
    c.strokeStyle = 'rgba(150,180,210,0.7)'; c.lineWidth = 3; c.stroke();
  }

  /* ---------------- Postcard II: Sahara oasis ---------------- */
  function palm(c, x, y, s, dates) {
    c.beginPath(); c.moveTo(x, y);
    c.quadraticCurveTo(x + 10 * s, y - 70 * s, x + 26 * s, y - 118 * s);
    c.strokeStyle = '#8a6844'; c.lineWidth = 9 * s; c.lineCap = 'round'; c.stroke();
    var tx = x + 26 * s, ty = y - 118 * s;
    for (var i = 0; i < 7; i++) {
      var a = Math.PI * (0.08 + i * 0.14);
      c.beginPath(); c.moveTo(tx, ty);
      c.quadraticCurveTo(tx + Math.cos(a) * 52 * s, ty - Math.sin(a) * 40 * s - 12 * s,
                         tx + Math.cos(a) * 78 * s, ty - Math.sin(a) * 34 * s + 22 * s);
      c.strokeStyle = '#3d8a52'; c.lineWidth = 5 * s; c.stroke();
    }
    if (dates) {
      [[-8, 10], [4, 14], [14, 8]].forEach(function (p) {
        circle(c, tx + p[0] * s, ty + p[1] * s, 6 * s, '#e08a2e');
      });
    }
  }
  function oasis(c, twin) {
    rect(c, 0, 0, 580, 435, grad(c, 0, 435, [[0, '#f7c873'], [0.5, '#f9e0ae'], [1, '#f3d29a']]));
    // sun (difference: height)
    var sunY = twin ? 96 : 70;
    circle(c, 92, sunY, 44, 'rgba(255,170,80,0.4)');
    circle(c, 92, sunY, 30, '#ff9d45');
    bird(c, 250, 64, 1, '#8a5a30'); bird(c, 292, 82, 0.8, '#8a5a30');
    // dunes
    poly(c, [[0, 250], [180, 190], [380, 248], [580, 205], [580, 435], [0, 435]], '#eebd7d');
    poly(c, [[0, 320], [220, 262], [450, 322], [580, 292], [580, 435], [0, 435]], '#e8ab5e');
    c.beginPath(); c.moveTo(0, 320); c.quadraticCurveTo(220, 262, 450, 322);
    c.strokeStyle = 'rgba(190,120,50,0.55)'; c.lineWidth = 3; c.stroke();
    // palms (difference: dates on the right palm)
    palm(c, 404, 300, 1.05, !twin);
    palm(c, 60, 330, 0.85, true);
    palm(c, 520, 340, 0.7, true);
    // banner between poles (difference: colour)
    line(c, 118, 232, 118, 150, '#7a5230', 5);
    line(c, 188, 232, 188, 150, '#7a5230', 5);
    line(c, 118, 152, 188, 152, '#7a5230', 3);
    poly(c, [[124, 154], [182, 154], [168, 196], [153, 182], [138, 196]], twin ? '#2b6cb0' : '#c0392b');
    circle(c, 153, 168, 7, '#f9e0ae');
    // tent (difference: stripe)
    poly(c, [[52, 340], [118, 262], [184, 340]], '#b5542f');
    poly(c, [[118, 262], [184, 340], [150, 340], [118, 292]], '#a34a29');
    if (!twin) poly(c, [[86, 302], [118, 262], [150, 302], [136, 302], [118, 278], [100, 302]], '#f3d29a');
    poly(c, [[104, 340], [118, 306], [132, 340]], '#5b3220');
    line(c, 118, 262, 118, 244, '#7a5230', 4);
    poly(c, [[118, 244], [140, 250], [118, 258]], '#f2b134');
    // camel (difference: saddle)
    ellipse(c, 292, 282, 56, 30, '#c98d54');
    ellipse(c, 272, 256, 24, 18, '#c98d54');
    ellipse(c, 316, 258, 20, 15, '#c98d54');
    c.beginPath(); c.moveTo(340, 268); c.quadraticCurveTo(366, 238, 362, 214);
    c.strokeStyle = '#c98d54'; c.lineWidth = 17; c.lineCap = 'round'; c.stroke();
    ellipse(c, 368, 208, 17, 11, '#c98d54', -0.3);
    circle(c, 374, 204, 2.4, '#3a2a1a');
    line(c, 356, 196, 350, 186, '#a8743f', 4);
    [[252, 306], [276, 310], [314, 310], [336, 304]].forEach(function (p) {
      line(c, p[0], p[1], p[0] - 2, 348, '#b57e47', 9);
      line(c, p[0] - 8, 350, p[0] + 6, 350, '#8a5a30', 5);
    });
    line(c, 238, 272, 226, 306, '#a8743f', 6);
    rrect(c, 264, 238, 56, 26, 6, twin ? '#2b6cb0' : '#8e44ad');
    rect(c, 264, 252, 56, 5, '#f2b134');
    circle(c, 292, 246, 5, '#f9e0ae');
    // jars (difference: one missing)
    function jar(x, y, s, col) {
      ellipse(c, x, y, 15 * s, 19 * s, col);
      rect(c, x - 6 * s, y - 26 * s, 12 * s, 10 * s, col);
      ellipse(c, x, y - 26 * s, 8 * s, 3.5 * s, '#7a4a26');
      c.beginPath(); c.arc(x, y - 2 * s, 13 * s, 0.3, Math.PI - 0.3);
      c.strokeStyle = 'rgba(255,240,210,0.8)'; c.lineWidth = 3 * s; c.stroke();
    }
    jar(438, 330, 1, '#b5542f');
    if (!twin) jar(472, 336, 0.85, '#9c6b3f');
    jar(502, 330, 0.7, '#c46a3a');
    // pond (difference: lily)
    ellipse(c, 330, 386, 118, 30, '#4fa8a0');
    ellipse(c, 330, 382, 104, 24, '#6fc4bb');
    ellipse(c, 292, 380, 34, 7, 'rgba(255,255,255,0.5)');
    ellipse(c, 384, 392, 26, 5, 'rgba(255,255,255,0.4)');
    ellipse(c, 268, 394, 15, 6, '#3d8a52');
    if (twin) {
      ellipse(c, 332, 376, 16, 7, '#3d8a52');
      circle(c, 330, 368, 7, '#f6a8c1'); circle(c, 338, 372, 6, '#fbd0dd');
      circle(c, 334, 372, 3, '#f2b134');
    }
    // grass tufts + cactus (difference: flower)
    [[210, 392], [452, 398], [150, 402]].forEach(function (p) {
      for (var i = -1; i <= 1; i++) line(c, p[0], p[1], p[0] + i * 8, p[1] - 20, '#3d8a52', 3.5);
    });
    rrect(c, 500, 368, 16, 44, 8, '#3d8a52');
    rrect(c, 484, 380, 12, 24, 6, '#3d8a52');
    rect(c, 484, 396, 24, 8, '#3d8a52');
    if (twin) { circle(c, 508, 362, 7, '#e84393'); circle(c, 508, 362, 3, '#ffd94d'); }
  }

  /* ---------------- Postcard III: Coral reef ---------------- */
  function fish(c, x, y, s, col, flip) {
    c.save(); c.translate(x, y); c.scale(flip ? -s : s, s);
    ellipse(c, 0, 0, 20, 11, col);
    poly(c, [[-16, 0], [-30, -11], [-30, 11]], col);
    circle(c, 11, -3, 2.6, '#17323f');
    c.beginPath(); c.arc(2, 0, 9, -1.1, 1.1);
    c.strokeStyle = 'rgba(255,255,255,0.65)'; c.lineWidth = 3; c.stroke();
    c.restore();
  }
  function reef(c, twin) {
    rect(c, 0, 0, 580, 435, grad(c, 0, 435, [[0, '#2e7fa8'], [0.6, '#1d5f83'], [1, '#14425e']]));
    // light rays
    c.fillStyle = 'rgba(190,235,255,0.13)';
    [[60, 130], [200, 300], [380, 470]].forEach(function (p) {
      poly(c, [[p[0], 0], [p[0] + 46, 0], [p[1], 435], [p[1] - 70, 435]], 'rgba(190,235,255,0.13)');
    });
    ellipse(c, 290, 6, 320, 26, 'rgba(220,245,255,0.35)');
    // distant rocks + sand
    poly(c, [[0, 435], [0, 360], [120, 330], [260, 368], [420, 336], [580, 372], [580, 435]], '#c9b083');
    ellipse(c, 160, 420, 180, 34, '#dcc294');
    ellipse(c, 460, 428, 170, 30, '#d3ba8a');
    poly(c, [[0, 380], [70, 322], [140, 380]], '#3a6b7d');
    poly(c, [[470, 384], [540, 318], [580, 356], [580, 384]], '#3a6b7d');
    // jellyfish (difference: present in twin)
    if (twin) {
      c.beginPath(); c.arc(486, 78, 26, Math.PI, 0); c.closePath();
      c.fillStyle = 'rgba(246,168,193,0.85)'; c.fill();
      circle(c, 476, 66, 5, 'rgba(255,255,255,0.7)');
      for (var i = 0; i < 5; i++) {
        c.beginPath(); c.moveTo(466 + i * 10, 80);
        c.quadraticCurveTo(462 + i * 10, 102, 468 + i * 10, 122);
        c.strokeStyle = 'rgba(246,168,193,0.8)'; c.lineWidth = 3.5; c.stroke();
      }
    } else {
      fish(c, 486, 84, 0.8, '#7fd1c8', true);
    }
    // fish school (difference: one colour)
    fish(c, 108, 96, 0.9, '#f2b134', false);
    fish(c, 140, 118, 1, twin ? '#e84393' : '#f2b134', false);
    fish(c, 176, 92, 0.8, '#f6c453', false);
    fish(c, 452, 150, 0.75, '#7fd1c8', true);
    fish(c, 96, 180, 0.7, '#f28c4b', false);
    // turtle (difference: shell spot)
    ellipse(c, 318, 176, 54, 36, '#4e9a6a');
    ellipse(c, 318, 172, 44, 28, '#5fae7c');
    [[296, 158], [322, 150], [344, 166], [304, 184], [334, 188]].forEach(function (p) {
      ellipse(c, p[0], p[1], 11, 8, '#3d7d55');
    });
    if (twin) ellipse(c, 318, 170, 12, 9, '#f2b134');
    circle(c, 382, 164, 14, '#6fbf8a');
    circle(c, 387, 160, 2.6, '#17323f');
    ellipse(c, 282, 206, 20, 9, '#6fbf8a', 0.6);
    ellipse(c, 352, 208, 20, 9, '#6fbf8a', -0.6);
    ellipse(c, 272, 150, 16, 8, '#6fbf8a', -0.7);
    // bubbles (difference: count)
    var bubbles = twin ? [[84, 238, 7], [96, 212, 5], [76, 188, 4]]
                       : [[84, 252, 8], [98, 226, 6], [78, 202, 5], [92, 178, 4], [82, 156, 3]];
    bubbles.forEach(function (b) {
      c.beginPath(); c.arc(b[0], b[1], b[2], 0, Math.PI * 2);
      c.strokeStyle = 'rgba(220,245,255,0.85)'; c.lineWidth = 2; c.stroke();
      circle(c, b[0] - b[2] * 0.35, b[1] - b[2] * 0.35, b[2] * 0.25, 'rgba(255,255,255,0.9)');
    });
    // coral (difference: broken branch)
    function coral(x, y, col, branches) {
      branches.forEach(function (b) {
        line(c, x, y, x + b[0], y + b[1], col, 9);
        circle(c, x + b[0], y + b[1], 6, col);
      });
    }
    coral(452, 330, '#e86a92', twin ? [[0, -44], [-30, -30]] : [[0, -52], [-34, -34], [32, -38]]);
    coral(528, 356, '#f28c4b', [[0, -36], [-24, -22], [22, -26]]);
    coral(52, 368, '#c86dd7', [[0, -34], [24, -24]]);
    // seaweed
    [[150, 396], [420, 404], [548, 398]].forEach(function (p) {
      c.beginPath(); c.moveTo(p[0], p[1]);
      c.quadraticCurveTo(p[0] - 14, p[1] - 40, p[0] + 4, p[1] - 78);
      c.strokeStyle = '#2e8a6a'; c.lineWidth = 7; c.lineCap = 'round'; c.stroke();
    });
    // treasure chest (difference: open)
    rrect(c, 158, 330, 78, 46, 6, '#7a4a26');
    rect(c, 158, 348, 78, 6, '#5b3620');
    rect(c, 190, 330, 14, 46, '#c9a227');
    if (twin) {
      c.save(); c.translate(158, 330); c.rotate(-0.7);
      rrect(c, 0, -26, 78, 26, 10, '#8a5a30'); c.restore();
      [[176, 326], [196, 320], [216, 326], [186, 332], [206, 332]].forEach(function (p) {
        circle(c, p[0], p[1], 8, '#ffd94d');
      });
      circle(c, 197, 324, 5, '#e84393');
    } else {
      rrect(c, 158, 306, 78, 28, 12, '#8a5a30');
      rect(c, 190, 306, 14, 28, '#c9a227');
    }
    rrect(c, 188, 342, 18, 20, 3, '#e8c547');
    circle(c, 197, 350, 3.5, '#5b3620');
    // starfish (difference: present vs gone)
    if (!twin) {
      c.save(); c.translate(382, 382); c.rotate(0.4);
      for (var k = 0; k < 5; k++) {
        c.save(); c.rotate(k * Math.PI * 2 / 5);
        ellipse(c, 0, -15, 7, 16, '#f28c4b'); c.restore();
      }
      circle(c, 0, 0, 9, '#f6a55c');
      [[0, -14], [-10, 6], [10, 6]].forEach(function (p) { circle(c, p[0], p[1], 2.2, '#fff3e0'); });
      c.restore();
    } else {
      ellipse(c, 382, 390, 26, 8, 'rgba(120,95,60,0.35)');
    }
    // anchor (difference: rope)
    c.strokeStyle = '#4a5a6a'; c.lineWidth = 8; c.lineCap = 'round';
    line(c, 96, 356, 96, 408, '#4a5a6a', 8);
    line(c, 74, 368, 118, 368, '#4a5a6a', 7);
    c.beginPath(); c.arc(96, 348, 9, 0, Math.PI * 2); c.stroke();
    c.beginPath(); c.arc(96, 386, 30, Math.PI * 0.15, Math.PI * 0.85); c.stroke();
    poly(c, [[66, 398], [58, 380], [80, 384]], '#4a5a6a');
    poly(c, [[126, 398], [134, 380], [112, 384]], '#4a5a6a');
    if (!twin) {
      c.beginPath(); c.moveTo(96, 342);
      c.quadraticCurveTo(128, 316, 118, 288);
      c.strokeStyle = '#c9b083'; c.lineWidth = 5; c.stroke();
    }
    // shells
    ellipse(c, 282, 404, 14, 9, '#f6d7e0');
    ellipse(c, 486, 412, 12, 8, '#fbd0dd');
  }

  /* ---------------- Postcard IV: Aurora camp ---------------- */
  function aurora(c, twin) {
    rect(c, 0, 0, 580, 435, grad(c, 0, 435, [[0, '#101c38'], [0.55, '#1d3358'], [1, '#2c4a6e']]));
    // stars (difference: brightest star)
    var stars = [[40, 50], [120, 90], [180, 36], [260, 120], [330, 52], [400, 96],
                 [452, 40], [540, 130], [70, 170], [300, 160], [520, 190], [210, 190]];
    stars.forEach(function (p, i) {
      circle(c, p[0], p[1], i % 3 === 0 ? 2.2 : 1.4, 'rgba(255,255,255,0.85)');
    });
    if (!twin) {
      circle(c, 96, 140, 4, '#ffffff');
      line(c, 96, 126, 96, 154, 'rgba(255,255,255,0.8)', 2);
      line(c, 82, 140, 110, 140, 'rgba(255,255,255,0.8)', 2);
    }
    // aurora ribbons (difference: extra ribbon)
    function ribbon(yBase, col, amp) {
      c.beginPath();
      c.moveTo(-10, yBase + 40);
      c.bezierCurveTo(140, yBase - amp, 300, yBase + amp, 590, yBase - 30);
      c.lineTo(590, yBase + 26);
      c.bezierCurveTo(300, yBase + amp + 56, 140, yBase - amp + 56, -10, yBase + 96);
      c.closePath(); c.fillStyle = col; c.fill();
    }
    ribbon(30, 'rgba(80,230,170,0.30)', 46);
    ribbon(78, 'rgba(90,200,255,0.22)', 38);
    if (twin) ribbon(128, 'rgba(200,120,255,0.28)', 30);
    // moon (difference: phase)
    circle(c, 500, 64, 24, '#f7eed2');
    circle(c, 492, 56, 5, '#e6d9b8'); circle(c, 508, 74, 4, '#e6d9b8');
    if (twin) circle(c, 514, 56, 21, '#16264a');
    // mountains + snow
    poly(c, [[-20, 330], [110, 215], [240, 330]], '#33507a');
    poly(c, [[300, 330], [450, 205], [600, 330]], '#2c4770');
    poly(c, [[84, 246], [110, 215], [136, 246], [122, 238], [110, 250], [98, 238]], '#eaf3ff');
    poly(c, [[422, 238], [450, 205], [478, 238], [462, 229], [450, 242], [438, 229]], '#eaf3ff');
    poly(c, [[0, 322], [580, 306], [580, 435], [0, 435]], '#e9f1fb');
    ellipse(c, 290, 432, 340, 56, '#dbe8f7');
    pine(c, 52, 368, 1, '#1e4d3a', true);
    pine(c, 536, 372, 1.05, '#1e4d3a', true);
    pine(c, 492, 348, 0.75, '#256149', true);
    // igloo (difference: door position)
    ellipse(c, 150, 356, 70, 10, 'rgba(120,155,195,0.45)');
    c.beginPath(); c.arc(150, 352, 62, Math.PI, 0); c.closePath();
    c.fillStyle = '#eef5ff'; c.fill();
    c.strokeStyle = '#8fb0d4'; c.lineWidth = 3; c.stroke();
    c.strokeStyle = '#a9c4e2'; c.lineWidth = 2.5;
    [330, 306].forEach(function (y) {
      c.beginPath(); c.moveTo(150 - Math.sqrt(Math.max(0, 62 * 62 - (352 - y) * (352 - y))), y);
      c.lineTo(150 + Math.sqrt(Math.max(0, 62 * 62 - (352 - y) * (352 - y))), y); c.stroke();
    });
    line(c, 150, 290, 150, 330, '#c3d6ee', 2.5);
    line(c, 112, 300, 112, 352, '#c3d6ee', 2.5);
    line(c, 188, 300, 188, 352, '#c3d6ee', 2.5);
    var doorX = twin ? 176 : 126;
    c.beginPath(); c.arc(doorX, 352, 19, Math.PI, 0); c.closePath();
    c.fillStyle = '#274b73'; c.fill();
    ellipse(c, doorX, 354, 24, 6, '#dbe8f7');
    // campfire (difference: flames vs embers)
    line(c, 298, 356, 348, 342, '#6b4a2f', 8);
    line(c, 298, 342, 348, 356, '#7a5638', 8);
    ellipse(c, 323, 362, 40, 9, 'rgba(90,110,140,0.35)');
    if (!twin) {
      poly(c, [[323, 292], [344, 336], [302, 336]], '#f07f3c');
      poly(c, [[323, 308], [338, 338], [308, 338]], '#f6b73c');
      poly(c, [[323, 324], [332, 340], [314, 340]], '#ffe08a');
      circle(c, 323, 330, 34, 'rgba(255,170,80,0.20)');
    } else {
      ellipse(c, 323, 344, 20, 7, '#8a4a2a');
      circle(c, 314, 342, 3.5, '#ff9d45'); circle(c, 330, 340, 3, '#f07f3c');
      c.beginPath(); c.moveTo(323, 334);
      c.quadraticCurveTo(312, 312, 326, 292);
      c.quadraticCurveTo(338, 274, 330, 256);
      c.strokeStyle = 'rgba(200,215,235,0.75)'; c.lineWidth = 5; c.lineCap = 'round'; c.stroke();
    }
    // lantern post (difference: lit vs unlit)
    line(c, 452, 356, 452, 272, '#4a3a2a', 6);
    line(c, 452, 274, 478, 274, '#4a3a2a', 5);
    line(c, 472, 274, 472, 286, '#4a3a2a', 3);
    rrect(c, 458, 286, 28, 34, 5, '#2c3542');
    rrect(c, 463, 291, 18, 24, 3, twin ? '#3d4c5e' : '#ffd94d');
    if (!twin) circle(c, 472, 303, 30, 'rgba(255,210,90,0.25)');
    // sled (difference: paint)
    var sledCol = twin ? '#2b6cb0' : '#c0392b';
    rrect(c, 384, 378, 76, 12, 5, sledCol);
    rect(c, 392, 362, 8, 18, sledCol); rect(c, 444, 362, 8, 18, sledCol);
    rrect(c, 388, 352, 68, 12, 5, sledCol);
    c.beginPath(); c.moveTo(378, 402); c.lineTo(466, 402);
    c.quadraticCurveTo(484, 402, 482, 386);
    c.strokeStyle = '#8a97a5'; c.lineWidth = 5; c.lineCap = 'round'; c.stroke();
    line(c, 396, 390, 396, 402, '#8a97a5', 4);
    line(c, 448, 390, 448, 402, '#8a97a5', 4);
    rrect(c, 404, 330, 36, 24, 5, '#b5542f'); // crate on the sled
    line(c, 404, 342, 440, 342, '#8a4526', 3);
    // arctic fox (difference: present in twin)
    if (twin) {
      ellipse(c, 238, 418, 38, 8, 'rgba(120,155,195,0.5)');
      ellipse(c, 238, 398, 26, 17, '#e8eef6');
      circle(c, 264, 384, 13, '#e8eef6');
      poly(c, [[254, 376], [250, 360], [262, 370]], '#dbe5f0');
      poly(c, [[268, 374], [272, 358], [278, 372]], '#dbe5f0');
      circle(c, 269, 382, 2.4, '#26313d');
      circle(c, 276, 388, 2.6, '#26313d');
      c.beginPath(); c.moveTo(214, 402);
      c.quadraticCurveTo(192, 398, 196, 382);
      c.strokeStyle = '#dbe5f0'; c.lineWidth = 13; c.lineCap = 'round'; c.stroke();
      line(c, 248, 410, 248, 420, '#e2eaf4', 6);
      line(c, 262, 410, 262, 420, '#e2eaf4', 6);
    } else {
      ellipse(c, 238, 414, 30, 7, 'rgba(150,175,205,0.4)');
      [[222, 410], [240, 414], [256, 409]].forEach(function (p) {
        ellipse(c, p[0], p[1], 5, 3, 'rgba(130,160,195,0.55)');
      });
    }
  }

  var PAINTERS = { alpine: alpine, oasis: oasis, reef: reef, aurora: aurora };

  window.Art = {
    drawScene: function (ctx, sceneId, twin) {
      ctx.save();
      ctx.beginPath(); ctx.rect(0, 0, 580, 435); ctx.clip();
      PAINTERS[sceneId](ctx, !!twin);
      ctx.restore();
    }
  };
})();
