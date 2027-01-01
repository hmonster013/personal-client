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
  // Borrow a nearby patch of sky to cover the stationary flock while it flies.
  if (mobile) sky.drawImage(image, 510, 760, 130, 150, 663, 10, 130, 150);
  else sky.drawImage(image, 1820, 668, 248, 150, 1568, 18, 248, 150);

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

  return time => {
    if (water === null || !image.complete || !image.naturalWidth) return;
    // Allocate only visible strips and re-align them when the picture source changes.
    if (image.naturalWidth !== water?.canvas.width) {
      water?.canvas.remove();
      sky?.canvas.remove();
      mobile = image.naturalWidth === 1036;
      shore = mobile ? 1176 : 1140;
      water = strip(layer, image, shore);
      if (layer === lake) sky = strip(layer, image, mobile ? 750 : 650, 920);
    }
    if (water) ripple(water, image, shore, time);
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

  // The two reflections only run together during the crossfade.
  const darkness = Number(nightStyle.opacity);
  if (darkness < 1) drawDay(seconds);
  if (darkness > 0) drawNight(seconds);
}

function setPlayback() {
  cancelAnimationFrame(frame);
  if (!visible || document.hidden || !motion.matches) return;
  lastFrame = performance.now();
  frame = requestAnimationFrame(tick);
}

new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  setPlayback();
}).observe(lake);
motion.addEventListener('change', setPlayback);
document.addEventListener('visibilitychange', setPlayback);
