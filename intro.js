const stage = document.querySelector('#stage');
const title = document.querySelector('#title');
const story = document.querySelector('#story');
const start = document.querySelector('#start');
const previous = document.querySelector('#previous');
const picture = document.querySelector('#art');
const lines = document.querySelector('#lines');
let current = -1;
let typingFrame = 0;
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

let audio;
let impactBuffer;
let playingImpact;

function enableAudio() {
  const Context = window.AudioContext || window.webkitAudioContext;
  if (!Context) return;
  if (!audio) {
    audio = new Context();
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
  if (audio.state !== 'running') audio.resume().catch(() => {});
}

function playImpact() {
  if (!impactBuffer || audio.state !== 'running') return;
  playingImpact = audio.createBufferSource();
  playingImpact.buffer = impactBuffer;
  playingImpact.connect(audio.destination);
  playingImpact.start();
}

function typeDialogue(parts, dialogue) {
  const entries = dialogue.map((line, index) => {
    const element = parts[index];
    // Reserve the finished width so centered lines stay put while typing.
    element.style.width = element.getBoundingClientRect().width / Number(stage.style.getPropertyValue('--scale')) + 'px';
    return {element, characters: Array.from(line.text), impactPending: line.sound === 'impact'};
  }).slice(1);
  if (reducedMotion.matches) {
    if (entries.some(entry => entry.impactPending)) playImpact();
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
    if (!complete) typingFrame = requestAnimationFrame(tick);
  }
  typingFrame = requestAnimationFrame(tick);
}

function fit() {
  stage.style.setProperty('--scale', Math.min(innerWidth / 1920, innerHeight / 1080));
}
function showScene(index) {
  cancelAnimationFrame(typingFrame);
  if (playingImpact) {
    playingImpact.stop();
    playingImpact.disconnect();
    playingImpact = null;
  }
  enableAudio();
  current = index;
  previous.hidden = current < 1 || current >= scenes.length;
  if (current === scenes.length) {
    current = -1;
    story.hidden = true;
    title.hidden = false;
    start.focus({preventScroll:true});
    return;
  }
  title.hidden = true;
  story.hidden = false;
  const scene = scenes[current];
  const path = 'assets/' + scene.art;
  if (picture.getAttribute('src') !== path) picture.src = path;
  picture.style.width = scene.art === 'monk-door-loop.gif' ? '617px' : '616px';
  lines.replaceChildren(...scene.lines.map(line => {
    const part = document.createElement('span');
    part.textContent = line.text;
    part.style.left = line.x + 'px';
    part.style.top = line.y + 'px';
    if (line.center) part.style.transform = 'translateX(-50%)';
    if (line.dim) part.style.opacity = '0.6';
    return part;
  }));
  typeDialogue([...lines.children], scene.lines);
  const action = current === scenes.length - 1 ? '타이틀로 돌아가기' : '다음 대사';
  story.setAttribute('aria-label', scene.lines.map(line => line.text).join(' ') + ' · ' + action);
  story.focus({preventScroll:true});
}
function advance() {
  showScene(current + 1);
}
previous.addEventListener('click', () => {
  if (current > 0) showScene(current - 1);
});
fit();
window.addEventListener('resize', fit);
start.addEventListener('click', advance);
story.addEventListener('click', advance);
story.addEventListener('keydown', event => {
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    if (!event.repeat) advance();
  }
});
for (const art of new Set(scenes.map(scene => scene.art))) {
  new Image().src = 'assets/' + art;
}
