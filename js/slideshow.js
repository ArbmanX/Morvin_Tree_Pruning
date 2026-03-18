/**
 * Ken Burns keyframe slideshow system.
 * Shared between desktop hero and mobile header fallback.
 */

/* Keyframe image paths (22 extracted video stills) */
const KF_PATHS = Array.from({ length: 22 }, (_, i) =>
  'video/extracted/keyframe-' + String(i + 1).padStart(3, '0') + '.jpg'
);

/* Ken Burns animation class names */
const KB_CLASSES = [
  'kb-zoom-in-tl',  'kb-zoom-in-tr',  'kb-zoom-in-bl',
  'kb-zoom-out-tl', 'kb-zoom-out-tr', 'kb-zoom-out-bl',
];

/** Fisher-Yates shuffle (returns the same array, mutated). */
function shuffleArray(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/** Pick a random Ken Burns class, avoiding the one just used. */
function pickKenBurns(exclude) {
  const choices = KB_CLASSES.filter(c => c !== exclude);
  return choices[Math.floor(Math.random() * choices.length)];
}

/**
 * Start a crossfading Ken Burns slideshow in a container with two <img> slots.
 *
 * @param {HTMLElement} containerEl  – wrapper div (set to display:block)
 * @param {HTMLImageElement} imgA   – first image slot
 * @param {HTMLImageElement} imgB   – second image slot
 * @param {number} [interval=4000] – ms between transitions
 * @returns {number} setInterval ID (for cleanup)
 */
function makeSlideshow(containerEl, imgA, imgB, interval = 4000) {
  containerEl.style.display = 'block';

  const queue = shuffleArray(KF_PATHS.slice());
  let activeSlot = 'A';
  let lastKB = pickKenBurns('');

  // First frame
  imgA.src = queue.shift();
  imgA.className = lastKB;
  imgA.style.opacity = '1';

  return setInterval(() => {
    if (queue.length === 0) {
      queue.push(...KF_PATHS);
      shuffleArray(queue);
    }
    const nextSrc = queue.shift();
    const nextKB = pickKenBurns(lastKB);
    lastKB = nextKB;

    const incoming = activeSlot === 'A' ? imgB : imgA;
    const outgoing = activeSlot === 'A' ? imgA : imgB;
    activeSlot = activeSlot === 'A' ? 'B' : 'A';

    incoming.className = '';
    incoming.src = nextSrc;
    void incoming.offsetWidth; // force reflow for animation restart
    incoming.className = nextKB;
    incoming.style.opacity = '1';
    outgoing.style.opacity = '0';
  }, interval);
}
