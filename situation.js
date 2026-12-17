const situationPanel = document.querySelector('#situation-panel');
const situationText = document.querySelector('#situation-text');
const choices = document.querySelector('#choices');
const counter = document.querySelector('#countdown');
const progress = document.querySelector('#situation-progress');
const situationAnswers = new Map();
const firstSituation = scenes.findIndex(scene => scene.options);
const situationCount = scenes.filter(scene => scene.options).length;
const roundDuration = 50000;
const thirdChoiceDelay = 3500;
let roundDeadline = null;
let timeAtFinish = null;
let situationTimer;
let activeSituation;

function closeSituation() {
  clearTimeout(situationTimer);
  activeSituation = null;
  story.classList.remove('is-situation');
  delete story.dataset.situation;
  situationPanel.hidden = true;
  counter.hidden = true;
  lines.hidden = false;
  scrollNext.hidden = false;
  picture.alt = '';
}

function resetRound() {
  clearTimeout(situationTimer);
  roundDeadline = timeAtFinish = null;
  situationAnswers.clear();
}

// Leaving a question changes its reaction time, never the round's deadline.
function updateSituationTime() {
  clearTimeout(situationTimer);
  if (roundDeadline === null) return;
  const now = performance.now();
  const left = roundDeadline - now;
  if (left <= 0) {
    counter.textContent = '0';
    showScene(TIME_UP);
    return;
  }
  if (!activeSituation) {
    // Going back to the monk after the clock started must not buy extra time.
    situationTimer = setTimeout(updateSituationTime, Math.ceil(left));
    return;
  }
  const seconds = Math.ceil(left / 1000);
  counter.textContent = String(seconds);
  counter.classList.toggle('is-urgent', seconds <= 10);
  const untilThird = activeSituation.start + thirdChoiceDelay - now;
  if (untilThird <= 0 && activeSituation.cShownAt === null && !document.hidden) {
    // A delayed timer can reveal C late. Start its clock once, at reveal.
    choices.querySelector('[data-choice="c"]').hidden = false;
    activeSituation.cShownAt = performance.now();
  }
  // A question can open between ticks. Wake for either the next tick or C.
  const nextTick = left - (seconds - 1) * 1000;
  const delay = untilThird > 0 ? Math.min(nextTick, untilThird) : nextTick;
  situationTimer = setTimeout(updateSituationTime, Math.ceil(delay));
}

function openSituation(scene) {
  story.classList.add('is-situation');
  story.dataset.situation = scene.id;
  story.setAttribute('aria-label', scene.label);
  picture.alt = scene.alt;
  lines.hidden = true;
  scrollNext.hidden = true;
  situationPanel.hidden = false;
  counter.hidden = false;
  progress.textContent = (current - firstSituation + 1) + ' / ' + situationCount;
  situationText.replaceChildren(...scene.prompt.map(text => {
    const line = document.createElement('span');
    line.textContent = text;
    return line;
  }));
  const question = {scene, start: performance.now(), cShownAt: null};
  if (roundDeadline === null) {
    // Returning from a finished round to revise the last answer restores only unused time.
    roundDeadline = question.start + (timeAtFinish ?? roundDuration);
    timeAtFinish = null;
  }
  activeSituation = question;
  choices.replaceChildren(...Object.entries(scene.options).map(([key, text]) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.choice = key;
    button.setAttribute('aria-pressed','false');
    button.hidden = key === 'c';
    button.textContent = text;
    button.onclick = () => {
      if (activeSituation !== question) return;
      const now = performance.now();
      // A throttled timeout must not allow a late click to win.
      if (now >= roundDeadline) { updateSituationTime(); return; }
      const shownAt = key === 'c' ? question.cShownAt : question.start;
      if (shownAt === null) return;
      const elapsedMs = now - shownAt;
      situationAnswers.set(scene.id, {choice:key, elapsedMs});
      if (!scenes[current + 1]?.options) {
        // The last click finishes the round, before the closing dialogue.
        timeAtFinish = roundDeadline - now;
        roundDeadline = null;
      }
      showScene(current + 1);
    };
    return button;
  }));
  situationAnswers.delete(scene.id);
  situationText.focus({preventScroll:true});
  updateSituationTime();
}
