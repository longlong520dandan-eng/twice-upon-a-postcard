// Twice Upon a Postcard — tiny WebAudio sound effects, no audio files.
(function () {
  'use strict';
  var ctx = null;
  function ensure() {
    if (!ctx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function tone(freq, start, dur, type, gain) {
    var ac = ensure(); if (!ac) return;
    var t = ac.currentTime + start;
    var osc = ac.createOscillator(), g = ac.createGain();
    osc.type = type || 'sine'; osc.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(gain || 0.12, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g); g.connect(ac.destination);
    osc.start(t); osc.stop(t + dur + 0.02);
  }
  window.Sfx = {
    found: function () { tone(880, 0, 0.16); tone(1318, 0.09, 0.22); },
    wrong: function () { tone(196, 0, 0.2, 'triangle', 0.1); },
    hint: function () { tone(1175, 0, 0.14); tone(1175, 0.18, 0.14); },
    clear: function () {
      [659, 880, 1109, 1318].forEach(function (f, i) { tone(f, i * 0.12, 0.3); });
    },
    click: function () { tone(660, 0, 0.07, 'triangle', 0.06); }
  };
})();
