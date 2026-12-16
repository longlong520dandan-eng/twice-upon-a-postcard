// Twice Upon a Postcard — scene catalogue.
// Each postcard is painted twice (original + twin) by art.js. Every entry
// in `diffs` is one deliberate difference between the two paintings, given
// in picture coordinates (the picture is 580x435). `r` is the click radius.
(function () {
  'use strict';

  window.SCENES = [
    {
      id: 'alpine',
      title: 'Postcard I — The Alpine Cable Car',
      place: 'Morning above the pine line',
      par: 150,
      diffs: [
        { x: 492, y: 62,  r: 34, label: 'the sun changed colour' },
        { x: 196, y: 78,  r: 34, label: 'a bird left the flock' },
        { x: 318, y: 168, r: 40, label: 'the cable car was repainted' },
        { x: 96,  y: 238, r: 30, label: 'the station flag vanished' },
        { x: 118, y: 318, r: 30, label: 'the station window went dark' },
        { x: 478, y: 322, r: 34, label: 'a pine tree is missing' },
        { x: 168, y: 372, r: 34, label: 'the snowman lost his hat' },
        { x: 398, y: 382, r: 34, label: 'the skier changed scarves' }
      ]
    },
    {
      id: 'oasis',
      title: 'Postcard II — The Sahara Oasis',
      place: 'Last light over the dunes',
      par: 150,
      diffs: [
        { x: 92,  y: 70,  r: 36, label: 'the sun sank lower' },
        { x: 430, y: 96,  r: 34, label: 'a palm lost its dates' },
        { x: 150, y: 150, r: 34, label: 'the banner changed colour' },
        { x: 292, y: 262, r: 42, label: 'the camel got a new saddle' },
        { x: 118, y: 300, r: 36, label: 'the tent lost a stripe' },
        { x: 470, y: 318, r: 32, label: 'a water jar is missing' },
        { x: 330, y: 372, r: 34, label: 'a lily opened on the pond' },
        { x: 508, y: 392, r: 32, label: 'the little cactus flowered' }
      ]
    },
    {
      id: 'reef',
      title: 'Postcard III — The Coral Reef',
      place: 'Ten metres down, no postage due',
      par: 165,
      diffs: [
        { x: 486, y: 86,  r: 36, label: 'a jellyfish drifted in' },
        { x: 140, y: 110, r: 36, label: 'one fish changed colour' },
        { x: 318, y: 168, r: 42, label: 'the turtle gained a spot' },
        { x: 84,  y: 238, r: 34, label: 'the bubbles thinned out' },
        { x: 452, y: 268, r: 36, label: 'a coral branch broke off' },
        { x: 196, y: 330, r: 38, label: 'the treasure chest opened' },
        { x: 382, y: 378, r: 34, label: 'the starfish wandered off' },
        { x: 96,  y: 386, r: 34, label: 'the anchor lost its rope' }
      ]
    },
    {
      id: 'aurora',
      title: 'Postcard IV — The Aurora Camp',
      place: 'A clear night at the edge of the map',
      par: 165,
      diffs: [
        { x: 500, y: 64,  r: 34, label: 'the moon waned' },
        { x: 210, y: 84,  r: 40, label: 'the aurora gained a ribbon' },
        { x: 96,  y: 140, r: 30, label: 'the brightest star went out' },
        { x: 150, y: 312, r: 38, label: 'the igloo door moved' },
        { x: 322, y: 330, r: 38, label: 'the campfire died down' },
        { x: 452, y: 300, r: 36, label: 'a lantern went unlit' },
        { x: 420, y: 386, r: 38, label: 'the sled was repainted' },
        { x: 238, y: 392, r: 34, label: 'an arctic fox sat down' }
      ]
    }
  ];
})();
