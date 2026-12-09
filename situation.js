const situationPanel = document.querySelector('#situation-panel');
const situationText = document.querySelector('#situation-text');
const choices = document.querySelector('#choices');
const counter = document.querySelector('#countdown');
const situationStatus = document.querySelector('#situation-status');
const situationAnswers = new Map();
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

function settleSituation(choice, elapsed) {
  const { scene } = activeSituation;
  clearTimeout(situationTimer);
  activeSituation = null;
  situationAnswers.set(scene.id, {choice, elapsedMs: Math.round(elapsed)});
  if (choice) {
    showScene(current + 1);
    return;
  }
  for (const button of choices.children) button.disabled = true;
  situationStatus.textContent = '선택 시간이 끝났습니다.';
  const retry = document.createElement('button');
  retry.type = 'button';
  retry.textContent = '다시 선택하기';
  retry.onclick = () => showScene(current);
  situationStatus.append(' ', retry);
  retry.focus({preventScroll:true});
}

function updateSituationTime() {
  if (!activeSituation) return;
  const elapsed = performance.now() - activeSituation.start;
  const remaining = Math.max(0, Math.ceil((50000 - elapsed) / 1000));
  counter.textContent = String(remaining);
  if (elapsed >= 7000) choices.querySelector('[data-choice="c"]').hidden = false;
  if (!remaining) {
    settleSituation(null, 50000);
    return;
  }
  situationTimer = setTimeout(updateSituationTime, (Math.floor(elapsed / 1000) + 1) * 1000 - elapsed);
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
  situationText.replaceChildren(...scene.prompt.map(text => {
    const line = document.createElement('span');
    line.textContent = text;
    return line;
  }));
  situationStatus.replaceChildren();
  choices.replaceChildren(...Object.entries(scene.options).map(([key, text]) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.choice = key;
    button.setAttribute('aria-pressed','false');
    button.hidden = key === 'c';
    button.textContent = text;
    button.onclick = () => {
      if (!activeSituation) return;
      const elapsed = performance.now() - activeSituation.start;
      if (elapsed >= 50000) { updateSituationTime(); return; }
      if (key === 'c' && elapsed < 7000) return;
      counter.textContent = String(Math.ceil((50000 - elapsed) / 1000));
      settleSituation(key, elapsed);
    };
    return button;
  }));
  situationAnswers.delete(scene.id);
  activeSituation = {scene, start: performance.now()};
  updateSituationTime();
  situationText.focus({preventScroll:true});
}
