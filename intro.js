const stage = document.querySelector('#stage');
let gameView = document.querySelector('#game-view');
// Pages can serve the previous HTML alongside newly deployed scripts.
if (!gameView) {
  gameView = document.createElement('div');
  gameView.id = 'game-view';
  stage.before(gameView);
  gameView.append(stage, document.querySelector('#title-drops'));
  for (const file of ['style.css', 'about.css']) {
    const sheet = document.querySelector('link[href^="' + file + '"]');
    if (sheet) sheet.href = file + '?v=landscape-1';
  }
}
const title = document.querySelector('#title');
const story = document.querySelector('#story');
const start = document.querySelector('#start');
const failScreen = document.querySelector('#fail-screen');
const failHeading = document.querySelector('#fail-heading');
const TIME_UP = -2;
// A cached document may be missing the new timer and failure controls.
// Request the current markup once, keeping result and guide links intact.
if (!failScreen) {
  const fresh = new URL(location.href);
  if (!fresh.searchParams.has('round')) {
    fresh.searchParams.set('round', '50');
    location.replace(fresh.href);
  }
}
const infoPages = ['about', 'how-to-play'].map(name => ({
  hash: '#' + name,
  button: document.querySelector('#' + name),
  screen: document.querySelector('#' + name + '-screen'),
  heading: document.querySelector('#' + name + '-heading')
}));
let activeInfo = null;
const scrollNext = document.querySelector('#scroll-next');
const previous = document.querySelector('#previous');
const picture = document.querySelector('#art');
const lines = document.querySelector('#lines');
const dialogueHoldMs = 2500;
const monkReturnMs = 8510;
let current = -1;
let typingFrame = 0;
let dialogueTimer;
let returnArtTimer;
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

let audio;
let impactBuffer;
let playingImpact;
const musicButton = document.querySelector('#choice-music');
const choiceBox = document.querySelector('#choice-box');
const choiceVolume = 0.34;
const ambientVolume = choiceVolume / 2;
let loadingMusic = false;
let musicGain;
let musicMuted = false;

function enableAudio() {
  const Context = window.AudioContext || window.webkitAudioContext;
  if (!Context) return;
  if (!audio) {
    try { audio = new Context(); } catch { return; }
    audio.onstatechange = updateMusicButton;
    const rate = audio.sampleRate;
    impactBuffer = audio.createBuffer(1, Math.ceil(rate * 0.7), rate);
    const samples = impactBuffer.getChannelData(0);
    let rumble = 0;
    let phase = 0;
    for (let i = 0; i < samples.length; i++) {
      const t = i / rate;
      const noise = Math.random() * 2 - 1;
      rumble += 0.09 * (noise - rumble);
      phase += 2 * Math.PI * (53 + 98 * Math.exp(-23 * t)) / rate;
      const hit = 0.34 * noise * Math.exp(-32 * t);
      const thump = 0.45 * Math.sin(phase) * Math.exp(-8 * t);
      const tail = 0.55 * rumble * Math.exp(-6 * t);
      samples[i] = (hit + thump + tail) * Math.min(1, t / 0.002, (0.7 - t) / 0.015);
    }
  }
  if (audio.state !== 'running' && !document.hidden) audio.resume().catch(() => {});
  if (!musicMuted && !musicGain && !loadingMusic) prepareMusic();
  updateMusicButton();
}

function playImpact() {
  if (!impactBuffer || audio.state !== 'running') return;
  playingImpact = audio.createBufferSource();
  playingImpact.buffer = impactBuffer;
  playingImpact.connect(audio.destination);
  playingImpact.start();
}

// 8-Bit Curious Theme by emanresU (CC0)
// https://opengameart.org/content/8-bit-curious-theme
async function prepareMusic() {
  loadingMusic = true;
  try {
    const response = await fetch('assets/curious-theme.mp3');
    if (!response.ok) return;
    const buffer = await audio.decodeAudioData(await response.arrayBuffer());
    // Keep one loop running through menus, questions, endings and replays.
    const source = audio.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    const gain = audio.createGain();
    gain.gain.value = 0;
    source.connect(gain);
    gain.connect(audio.destination);
    source.start();
    musicGain = gain;
    updateMusicVolume();
  } catch {
    // Leave the game usable offline. The next interaction can retry the track.
  } finally {
    loadingMusic = false;
    updateMusicButton();
  }
}

function updateMusicButton() {
  const playing = !!(musicGain || loadingMusic) && !musicMuted && audio?.state === 'running';
  musicButton.hidden = !audio;
  musicButton.dataset.playing = String(playing);
  musicButton.title = playing ? '배경음악 끄기' : '배경음악 켜기';
  musicButton.setAttribute('aria-label', musicButton.title);
}

function updateMusicVolume() {
  if (!musicGain) return;
  const level = scenes[current]?.options ? choiceVolume : ambientVolume;
  const volume = musicMuted || document.hidden ? 0 : level;
  // Ease between scenes, but respond quickly to mute and tab changes.
  musicGain.gain.setTargetAtTime(volume, audio.currentTime, volume ? 0.18 : 0.025);
}

function syncMusic() {
  const host = scenes[current]?.options ? choiceBox : gameView;
  if (musicButton.parentNode === host) return;
  host.append(musicButton);
  updateMusicVolume();
}

musicButton.addEventListener('click', () => {
  musicMuted = musicButton.dataset.playing === 'true';
  if (!musicMuted) enableAudio();
  updateMusicVolume();
  updateMusicButton();
});
// Browsers that block autoplay can resume on the first click, tap or key.
function unlockAudio(event) {
  if (event.repeat || musicButton.contains(event.target)) return;
  if (audio?.state !== 'running' || (!musicGain && !musicMuted && !loadingMusic)) enableAudio();
}
document.addEventListener('click', unlockAudio, true);
document.addEventListener('keydown', unlockAudio, true);
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) {
    updateSituationTime();
    enableAudio();
  }
  updateMusicVolume();
});

function typeDialogue(parts, dialogue, onComplete) {
  const entries = dialogue.map((line, index) => {
    const element = parts[index];
    // Reserve the finished width so centered lines stay put while typing.
    element.style.width = element.offsetWidth + 'px';
    return {element, characters: Array.from(line.text), impactPending: line.sound === 'impact'};
  }).slice(1);
  if (reducedMotion.matches) {
    if (entries.some(entry => entry.impactPending)) playImpact();
    onComplete?.();
    return;
  }
  entries.forEach(({element}) => { element.textContent = ''; });
  const started = performance.now();
  function tick(now) {
    let visible = 1 + Math.floor((now - started) / 42);
    let complete = true;
    for (const entry of entries) {
      const {element, characters} = entry;
      const count = Math.max(0, visible);
      element.textContent = characters.slice(0, count).join('');
      if (count > 0 && entry.impactPending) {
        entry.impactPending = false;
        playImpact();
      }
      if (count < characters.length) complete = false;
      visible -= characters.length;
    }
    if (complete) onComplete?.();
    else typingFrame = requestAnimationFrame(tick);
  }
  typingFrame = requestAnimationFrame(tick);
}

function fit() {
  // The result sheet already has a portrait layout. Only rotate the game itself.
  const turn = result.hidden && innerWidth < innerHeight &&
    (innerWidth <= 768 || matchMedia('(any-pointer: coarse)').matches);
  const width = turn ? innerHeight : innerWidth;
  const height = turn ? innerWidth : innerHeight;
  gameView.classList.toggle('turned', turn);
  gameView.style.width = width + 'px';
  gameView.style.height = height + 'px';
  stage.style.setProperty('--scale', Math.min(width / 1920, height / 1080));
  stage.style.setProperty('--portrait-scale', Math.min(innerWidth / 960, innerHeight / 1880));
}
function sceneArt(scene) {
  if (scene.art === 'monk-guide.gif') return 'monk-guide.gif?v=3';
  return reducedMotion.matches && scene.still ? scene.still : scene.art;
}
function hideInfo() {
  if (!activeInfo) return;
  activeInfo.screen.hidden = true;
  activeInfo.screen.classList.remove('is-ready');
  activeInfo = null;
}

async function showInfo(page) {
  if (activeInfo === page) return;
  hideInfo();
  if (!story.hidden || !result.hidden || !failScreen.hidden) showScene(-1);
  activeInfo = page;
  drops.replaceChildren();
  title.hidden = true;
  page.screen.hidden = false;
  await Promise.allSettled(Array.from(page.screen.querySelectorAll('img'), img => img.decode()));
  if (activeInfo !== page) return;
  page.screen.classList.add('is-ready');
  page.heading.focus({preventScroll:true});
}

function leaveInfo(play) {
  const opener = activeInfo.button;
  history.replaceState(null, '', location.pathname + location.search);
  showScene(play ? 0 : -1);
  if (!play) opener.focus({preventScroll:true});
}

function showScene(index, automatic = false, sharedResult = null) {
  hideInfo();
  clearTimeout(dialogueTimer);
  const scene = scenes[index];
  // Keep the monk's entrance playing across automatic dialogue changes.
  if (!automatic || scene?.art !== 'beads-panel.gif') {
    clearTimeout(returnArtTimer);
    returnArtTimer = null;
  }
  closeSituation();
  cancelAnimationFrame(typingFrame);
  if (playingImpact) {
    playingImpact.stop();
    playingImpact.disconnect();
    playingImpact = null;
  }
  failScreen.hidden = true;
  current = index;
  syncMusic();
  if (index === scenes.length) {
    roundDeadline = null;
    // Opening a shared URL never counts as completing a game.
    showResult(sharedResult || fastestResult(), sharedResult === null);
    fit();
    return;
  }
  if (!result.hidden) {
    closeResult();
    fit();
  }
  if (!scene) {
    resetRound();
    story.hidden = true;
    if (index === TIME_UP) {
      history.replaceState(null, '', '#fail');
      title.hidden = true;
      failScreen.hidden = false;
      failHeading.focus({preventScroll:true});
      return;
    }
    current = -1;
    title.hidden = false;
    start.focus({preventScroll:true});
    return;
  }
  drops.replaceChildren();
  title.hidden = true;
  story.hidden = false;
  if (!returnArtTimer) {
    const path = 'assets/' + sceneArt(scene) + (scene.playOnce ? '#entry-' + performance.now() : '');
    if (picture.getAttribute('src') !== path) picture.src = path;
  }
  if (scene.id === 'monk-return') {
    prepareResult(fastestResult());
    returnArtTimer = setTimeout(() => {
      returnArtTimer = null;
      if (scenes[current] !== scene) picture.src = 'assets/' + sceneArt(scenes[current]);
    }, monkReturnMs);
  }
  if (scene.options) { openSituation(scene); return; }
  if (roundDeadline !== null) {
    updateSituationTime();
    if (current === TIME_UP) return;
  }
  lines.replaceChildren(...scene.lines.map(line => {
    const part = document.createElement('span');
    part.textContent = line.text;
    part.style.left = line.x + 'px';
    part.style.top = line.y + 'px';
    if (line.center) part.style.transform = 'translateX(-50%)';
    if (line.dim) part.style.opacity = '0.6';
    return part;
  }));
  typeDialogue([...lines.children], scene.lines, () => {
    dialogueTimer = setTimeout(() => showScene(current + 1, true), dialogueHoldMs);
  });
  const action = current === scenes.length - 1 ? '다음 생 결과 보기' : scenes[current + 1]?.options ? '첫 번째 상황으로' : '다음 대사';
  story.setAttribute('aria-label', scene.lines.map(line => line.text).join(' ') + ' · ' + action);
  scrollNext.setAttribute('aria-label', action);
  // Preserve focus on the handle used to step back; start each new sequence on Next.
  if (!story.contains(document.activeElement)) scrollNext.focus({preventScroll:true});
}
function advance() {
  if (current === TIME_UP || activeSituation) return;
  showScene(current + 1);
}
previous.addEventListener('click', () => {
  if (story.hidden) return;
  showScene(current - 1);
});
document.querySelector('#fail-retry')?.addEventListener('click', () => leaveResult(firstSituation));
document.querySelector('#fail-home')?.addEventListener('click', () => leaveResult(-1));
window.addEventListener('pageshow', updateSituationTime);
fit();
window.addEventListener('resize', fit);
start.addEventListener('click', advance);
for (const page of infoPages) {
  page.button.addEventListener('click', () => {
    history.pushState(null, '', page.hash);
    showInfo(page);
  });
  document.querySelector(page.hash + '-home').addEventListener('click', () => leaveInfo(false));
  document.querySelector(page.hash + '-start').addEventListener('click', () => leaveInfo(true));
}
document.addEventListener('keydown', event => {
  if (activeInfo && event.key === 'Escape') leaveInfo(false);
});
scrollNext.addEventListener('click', advance);
for (const art of new Set(scenes.filter(scene => !scene.playOnce).map(sceneArt))) {
  new Image().src = 'assets/' + art;
}
// Prepare both frames and the timer font before the first timed choice.
new Image().src = 'assets/intro-scroll-frame.webp';
new Image().src = 'assets/situation-scroll.webp';
document.fonts?.load('22px PressStart').catch(() => {});

const drops = document.querySelector('#title-drops');
let mintFront = false;
Promise.all(Array.from(title.querySelectorAll('.title-scroll img'), img => img.decode()))
  .finally(() => title.classList.add('art-ready')).catch(() => {});

document.addEventListener('click', event => {
  if (title.hidden || event.detail === 0 || musicButton.contains(event.target)) return;
  const coin = document.createElement('i');
  coin.className = 'coin-drop' + (mintFront ? ' mint-front' : '');
  mintFront = !mintFront;
  const width = gameView.clientWidth, height = gameView.clientHeight;
  const turned = gameView.classList.contains('turned');
  const tapX = turned ? event.clientY : event.clientX;
  const tapY = turned ? height - event.clientX : event.clientY;
  const size = 38 * Math.min(width / 1920, height / 1080);
  const x = Math.max(0, Math.min(width - size * 1.2, tapX - size / 2));
  const y = Math.min(height - size * 1.15, tapY - size / 2);
  coin.style.setProperty('--size', size + 'px');
  coin.style.left = x + 'px';
  coin.style.top = y + 'px';
  if (drops.childElementCount >= 36) drops.firstElementChild.remove();
  drops.append(coin);
  const distance = Math.max(0, height - y - size * 1.15);
  const fall = Math.max(130, 740 * Math.sqrt(distance / height));
  const total = fall + 420;
  const bounce = Math.min(size * .65, distance * .12);
  const frames = reducedMotion.matches ? [{ opacity:1 }, { opacity:0 }] : [
    { transform:'translateY(0)', offset:0, easing:'cubic-bezier(.55,.03,.92,.55)' },
    { transform:'translateY(' + distance + 'px)', offset:fall/total, easing:'ease-out' },
    { transform:'translateY(' + (distance-bounce) + 'px)', offset:(fall+95)/total, easing:'ease-in' },
    { transform:'translateY(' + distance + 'px)', opacity:1, offset:(fall+200)/total },
    { transform:'translateY(' + distance + 'px)', opacity:0, offset:1 }
  ];
  coin.animate(frames, {duration:reducedMotion.matches ? 220 : total, fill:'forwards'})
    .finished.then(() => coin.remove(), () => coin.remove());
}, true);

const entryArt = {'#guide':'monk-guide.gif', '#monk':'beads-panel.gif', '#door':'door-walk-panel.gif', '#staff':'staff-panel.gif', '#vortex':'vortex-panel.gif'}[location.hash];
const entryIndex = scenes.findIndex(scene => scene.art === entryArt || (scene.id && '#' + scene.id === location.hash));
const entryInfo = infoPages.find(page => page.hash === location.hash);
if (location.hash === '#fail') showScene(TIME_UP);
else if (entryInfo) showInfo(entryInfo);
else if (sharedResultId()) showScene(scenes.length, false, sharedResultId());
else if (entryIndex >= 0) showScene(entryIndex);
syncMusic();
enableAudio();
window.addEventListener('hashchange', () => {
  const id = sharedResultId();
  const page = infoPages.find(item => item.hash === location.hash);
  if (location.hash === '#fail') showScene(TIME_UP);
  else if (id) showScene(scenes.length, false, id);
  else if (page) showInfo(page);
  else if (!result.hidden || !failScreen.hidden || activeInfo) showScene(-1);
});
