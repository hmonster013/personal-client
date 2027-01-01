const lake = document.querySelector('.lake');
const night = lake.querySelector('.night');
const motion = matchMedia('(prefers-reduced-motion: no-preference)');

// Work in the paintings' native coordinates. Only the moving strips need a canvas.
function strip(layer, image, top, bottom = image.naturalHeight) {
  const canvas = document.createElement('canvas');
  canvas.width = image.naturalWidth;
  canvas.height = bottom - top;
  canvas.style.bottom = (1 - bottom / image.naturalHeight) * 100 + '%';
  layer.append(canvas);
  return canvas.getContext('2d');
}

// Reuse one soft point of light for windows, bridge lamps and their reflections.
function lightTexture() {
  const texture = document.createElement('canvas');
  texture.width = texture.height = 128;
  const light = texture.getContext('2d');
  if (!light) return null;
  const glow = light.createRadialGradient(64, 64, 0, 64, 64, 64);
  glow.addColorStop(0, '#fffbdc');
  glow.addColorStop(.14, '#ffe697cf');
  glow.addColorStop(.32, '#ffb44570');
  glow.addColorStop(.6, '#ff923522');
  glow.addColorStop(1, '#ff8a2100');
  light.fillStyle = glow;
  light.fillRect(0, 0, 128, 128);
  return texture;
}

const light = lightTexture();
const nightImage = night.querySelector('img');

// These coordinates follow the individual archways in the two original paintings.
function illuminate() {
  if (!light || !nightImage.naturalWidth) return;
  night.querySelectorAll('.lamps, .starlight').forEach(element => element.remove());
  const mobile = nightImage.naturalWidth === 1036;
  const stars = mobile
    ? [[105, 37], [20, 428], [50, 268], [938, 444], [881, 660], [83, 737]]
    : [[244, 37], [1980, 133], [361, 347], [2181, 432], [118, 609], [2049, 641]];
  stars.forEach(([x, y], index) => {
    const star = document.createElement('span');
    star.className = 'starlight';
    star.style.left = x / nightImage.naturalWidth * 100 + '%';
    star.style.top = y / nightImage.naturalHeight * 100 + '%';
    star.style.animationDelay = -index * 1.25 + 's';
    night.append(star);
  });

  const lamps = strip(night, nightImage, 940, mobile ? 1176 : 1140);
  if (!lamps) return;
  lamps.canvas.className = 'lamps';
  lamps.translate(0, -940);
  const arches = mobile ? [
    [1053, 586, 625], [1096, 548, 579, 610, 635, 654], [1141, 540, 576, 612, 641, 663]
  ] : [
    [987, 1311, 1361], [1042, 1261, 1301, 1341, 1374, 1398], [1101, 1251, 1297, 1344, 1382, 1411]
  ];
  const radius = mobile ? 26 : 34;
  for (const [y, ...windows] of arches) {
    for (const x of windows) {
      lamps.drawImage(light, x - radius, y - radius, radius * 2, radius * 2);
    }
  }

  // Trail the arch of the bridge, leaving the tree in front of its far end unlit.
  const center = mobile ? 786 : 1830;
  const spacing = mobile ? 14 : 26.5;
  const start = mobile ? -5 : -10;
  const end = mobile ? 8 : 10;
  lamps.fillStyle = '#fff4bf';
  for (let i = start; i <= end; i++) {
    if (mobile && i > 2 && i < 7) continue;
    const x = center + i * spacing;
    const y = mobile ? 1127 + .46 * i * i : 1094 + .24 * i * i;
    lamps.drawImage(light, x - 19, y - 19, 38, 38);
    lamps.fillRect(x - 1.5, y - 2.5, 3, 5);
  }
}

nightImage.addEventListener('load', illuminate);
if (nightImage.complete) illuminate();

// Narrow glints stretch across the ripples as each wave catches the light.
function glints(water, time, mobile, afterDark) {
  const { height } = water.canvas;
  const center = mobile ? 311 : 824;
  water.save();
  for (let i = 0; i < 30; i++) {
    const depth = (i + .5) / 30;
    const phase = time * (1.45 + .24 * (i % 5)) + i * 2.4;
    const x = center + Math.sin(i * 5.2) * (48 + 58 * depth) + 10 * Math.sin(phase);
    const y = depth * height + 2 * Math.cos(phase);
    const length = 21 + 32 * depth;
    water.globalAlpha = .94 * (.5 + .5 * Math.cos(phase)) ** 3;
    water.drawImage(light, x - length, y - 5, length * 2, 10);
    water.drawImage(light, x - 9, y - 9, 18, 18);
  }
  if (afterDark) {
    const tower = mobile ? 591 : 1310;
    const bridge = mobile ? 793 : 1830;
    for (let i = 0; i < 13; i++) {
      const phase = time * 2 + i * 2.3;
      const y = 11 + (i * 23) % 41 + 2 * Math.sin(phase);
      water.globalAlpha = .22 + .2 * Math.cos(phase);
      water.drawImage(light, tower - 24 + 65 * Math.sin(i * 4), y * 1.6, 48, 8);
      water.drawImage(light, bridge - 23 + (i - 6) * (mobile ? 13 : 39), y, 46, 8);
    }
  }
  water.restore();
}

function ripple(water, image, shore, time) {
  const { width, height } = water.canvas;
  water.clearRect(0, 0, width, height);
  for (let y = 0; y < height; y += 2) {
    // The waves spread out towards the viewer and barely move at the shore.
    const depth = y / height;
    const phase = 0.23 * y / (1 + depth * 0.7);
    const drift = Math.sin(phase - time * 1.8) + 0.45 * Math.sin(0.39 * y + time * 2.3);
    const dx = (1 + 7 * depth) * drift;
    const dy = depth * 1.6 * Math.sin(phase * 1.6 - time * 2.2);
    water.drawImage(image, 0, shore + y + dy, width, 2, dx, y, width, 2);
  }
}

// Offsets within the flock and relative wingspans, in the style of the painted birds.
const flock = [
  [-98, -12, 0.52], [-69, 22, 0.74], [-20, 57, 0.58],
  [53, 0, 1], [113, -39, 0.68]
];

function fly(sky, image, mobile, time) {
  const { width, height } = sky.canvas;
  sky.clearRect(0, 0, width, height);
  // Sample beside the painted flock to match the sky's changing light.
  if (mobile) {
    sky.drawImage(image, 605, 790, 62, 117, 666, 40, 62, 117);
    sky.drawImage(image, 798, 762, 66, 72, 723, 12, 66, 72);
  } else {
    sky.drawImage(image, 1820, 668, 248, 150, 1568, 18, 248, 150);
  }

  const progress = (0.30 + time / (mobile ? 20 : 28)) % 1;
  sky.fillStyle = '#49372d';
  flock.forEach(([offset, altitude, scale], i) => {
    const x = width * (1 - progress) + offset * (mobile ? 0.48 : 1) + 6 * Math.sin(time + i);
    const y = (mobile ? 83 : 118) + altitude + 13 * Math.sin(time * 0.48 + i * 0.65);
    const glide = 0.5 + 0.5 * Math.sin(time * 1.45 + i);
    const flap = glide * Math.sin(time * (6.2 + i * 0.4) + i * 2);
    const tip = -10 + 13 * flap;
    const tilt = Math.sin(time * 0.94 + i) * 4;
    const bend = -8 + 4 * flap;

    sky.save();
    sky.globalAlpha = Math.max(0, Math.min(1, (Math.min(x, width - x) / width - 0.1) * 12));
    sky.translate(x, y);
    sky.scale(scale, scale);
    sky.beginPath();
    sky.moveTo(-21, tip + tilt);
    sky.quadraticCurveTo(-9, bend, 0, 0);
    sky.quadraticCurveTo(9, bend, 21, tip - tilt);
    sky.quadraticCurveTo(5, bend + 4, 0, 10);
    sky.quadraticCurveTo(-5, bend + 4, -21, tip + tilt);
    sky.fill();
    sky.restore();
  });
}

function animatePainting(layer) {
  const image = layer.querySelector('img');
  let water, sky, shore, mobile;

  // Discard strips from the previous crop even while this painting is hidden.
  image.addEventListener('load', () => {
    if (!water || image.naturalWidth === water.canvas.width) return;
    water.canvas.remove();
    sky?.canvas.remove();
    water = sky = undefined;
  });

  return time => {
    if (water === null || !image.complete || !image.naturalWidth) return;
    if (!water) {
      mobile = image.naturalWidth === 1036;
      shore = mobile ? 1176 : 1140;
      water = strip(layer, image, shore);
      if (water) water.canvas.className = 'water';
      if (layer === lake) sky = strip(layer, image, mobile ? 750 : 650, 920);
    }
    if (water) ripple(water, image, shore, time);
    if (water && light) glints(water, time, mobile, layer === night);
    if (sky) fly(sky, image, mobile, time);
  };
}

const drawDay = animatePainting(lake);
const drawNight = animatePainting(night);
const nightStyle = getComputedStyle(night);
let visible = false;
let frame, lastFrame;
let seconds = 0;

function tick(now) {
  frame = requestAnimationFrame(tick);
  // Cap the subtle motion at about 30 fps, including on high-refresh displays.
  if (now - lastFrame < 32) return;
  seconds += (now - lastFrame) / 1000;
  lastFrame = now;

  // Update both reflections only where their movement is visible in the crossfade.
  const darkness = Number(nightStyle.opacity);
  if (darkness < .84) drawDay(seconds);
  if (darkness > .42) drawNight(seconds);
}

function setPlayback() {
  cancelAnimationFrame(frame);
  const playing = visible && !document.hidden && motion.matches;
  lake.classList.toggle('playing', playing);
  if (!playing) return;
  lastFrame = performance.now();
  frame = requestAnimationFrame(tick);
}

new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  setPlayback();
}).observe(lake);
motion.addEventListener('change', setPlayback);
document.addEventListener('visibilitychange', setPlayback);
