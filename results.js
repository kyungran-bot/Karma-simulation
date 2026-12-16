// Text equivalent of the outlined lettering in each result illustration.
const nextLives = {
  "01": {title: "한밤의 달팽이", story: "그날 밤엔 배가 고파서 잠드는 걸 조금 미뤘지. 밤에 다녀간 길이 아침까지 반짝이는 걸 보니, 넌 달팽이가 되었나 보다."},
  "02": {title: "창문에 비친 달", story: "그날 넌 종이 위의 음식을 눈으로 한참 맛보았지. 이번엔 누군가가 창문에 비친 너를 보며 달구경을 하나 보다."},
  "03": {title: "개울 한가운데의 돌", story: "자리를 비워주려고 한쪽에 가만히 서 있었지. 지금도 네 곁을 누군가는 돌아가고, 누군가는 네 그늘에서 쉬어 가는구나."},
  "04": {title: "바닥을 건너는 네모난 햇빛", story: "앉을까 말까 생각하는 사이에도 버스는 다음 정류장에 닿았지. 네가 바닥 한 칸을 건너는 동안에도 저 의자의 주인이 바뀌었구나."},
  "05": {title: "빈 병 속 개미", story: "그날 넌 꼭 해야 한다고 믿은 말을 꺼냈지. 빈 병을 지난 바람도 소리는 하나인데, 그 소리에 창문을 여는 이도 닫는 이도 있구나."},
  "06": {title: "모래 속의 가자미", story: "친구에게서 한 걸음 물러난 뒤에도 그 일이 가끔 궁금했을까. 모래 속에 몸을 다 감추고도 두 눈은 가만히 내놓고 있네."},
  "07": {title: "수면 위의 소금쟁이", story: "아무 일도 없던 듯 지내고 싶었지. 물 위에 가만히 선 너도 물밑에서 올려다보면 발 닿은 데가 하나하나 보이는구나."},
  "08": {title: "연분홍 유리구슬", story: "면접 보러 가는 길만큼은 친구 눈에 자기가 예뻐 보였으면 했구나. 네 곁을 지나는 빛에 분홍빛이 조금 묻어나는 걸 보니."},
  "09": {title: "양말 속 모래 한 알", story: "그날 네 말에 친구가 현관에서 잠깐 멈췄겠구나. 다시 생각할 틈이었을까, 나가는 내내 마음에 걸렸을까. 모래 한 알만 한 말이었는데도."},
  "10": {title: "두 잎 사이의 자벌레", story: "네 생각을 들려주기 전에 친구 마음이 어느 쪽인지 살짝 짚어봤지. 건너편 잎에 앞발 하나를 가만히 대보는 버릇이 그때 생겼나 보다."},
  "11": {title: "빨랫줄의 물방울", story: "그날 넌 무게를 나눠 들고 싶었구나. 두 물방울이 하나가 되니, 떨어지는 때까지 함께 정해져 버렸네."},
  "12": {title: "밤길의 고라니", story: "괜찮다는 말을 듣고 다시 네 길을 갔지. 발은 벌써 멀리 왔는데 귀 한쪽은 아직 그 계단을 향해 있구나."},
  "13": {title: "담벼락의 담쟁이덩굴", story: "손이 필요하면 닿을 만큼만 가까이 있고 싶었구나. 네 잎은 가만히 있는데, 그 그림자는 달팽이 등에 벌써 닿았네."},
  "14": {title: "사진의 접힌 모서리", story: "그 순간 네 눈에 가장 또렷했던 건 한 사람의 얼굴이었구나. 오래된 사진을 펴보니 네가 감싸고 있던 작은 귀퉁이에 그날의 색이 남았네."},
  "15": {title: "무리 가장자리의 정어리", story: "그날 넌 더 많은 이가 살아갈 쪽으로 몸을 틀었지. 무리를 따라 헤엄치면서도, 물빛이 어두워질 때면 아까 곁에 있던 한 마리가 떠오르나 보다."},
  "16": {title: "기울어진 접시 위의 구슬", story: "어느 쪽으로도 손을 움직일 수 없었던 모양이구나. 아무도 밀지 않았는데 구슬이 굴러간 걸 보니, 그사이에도 접시는 기울어 있었나 보다."},
  "17": {title: "목련의 겨울눈", story: "털옷 같은 껍질 안에 흰 꽃잎이 여러 겹 접혀 있다. 밤이 지나는 동안 맨 바깥 한 장이 조금 느슨해진다. 먹고 싶은 마음을 내일까지 고이 접어두었구나. 네 안에 흰 꽃잎이 저렇게 여러 겹 접혀 있는 걸 보니."},
  "18": {title: "전깃줄 위의 제비", story: "네가 내려앉자 전깃줄이 조금 처진다. 한참 건너편에 매달려 있던 빗방울 하나가 미끄러진다. 넌 잠깐 쉬려고 앉았을 뿐인데, 저 멀리 빗방울 하나가 떨어졌네. 그날 버스에서도 네가 앉은 줄 모르는 누군가의 발걸음이 조금 편해졌을지 모르지."}
};

const result = document.querySelector('#result');
const landscape = document.querySelector('#result-landscape');
const resultArt = document.querySelector('#result-art');
const lettering = document.querySelector('#result-lettering');
const resultName = document.querySelector('#result-name');
const resultStory = document.querySelector('#result-story');
const resultMessage = document.querySelector('#result-message');
const resultLink = document.querySelector('#result-link');
const shareButton = document.querySelector('#result-share');
const shareOptions = document.querySelector('#share-options');
const shareLink = document.querySelector('#share-link');
const savePng = document.querySelector('#save-png');
const monkArea = document.querySelector('#monk-area');
const monk = document.querySelector('#result-monk');
const note = document.querySelector('#monk-note');
const monkWords = document.querySelector('#monk-words');
const greeting = [
  '자네의 다음 생은 어떤가? 마음에 드는가..?',
  '마음에 안들어도 너무 마음에 두지는 말게-',
  '다음 생을 이렇게 빨리 볼 수 있는 것 만으로도',
  '재미있지 않은가- 허허허.',
  '결과가 마음에 안든다면 다시 할 수도 있다네-'
].join('\n');
const firstArrival = [
  '이 두루마리에 이런 모습이 나타난 건',
  '자네가 처음일세.',
  '다음엔 누가 자네의 뒤를 이으려나.'
].join('\n');
const monkTranscript = document.querySelector('#monk-transcript');
function companionGreeting(count) {
  const words = ['', '한 명', '둘', '셋', '넷', '다섯', '여섯', '일곱', '여덟', '아홉', '열'];
  const amount = words[count] || count.toLocaleString('ko-KR') + '명';
  return [
    '허허, 자네와 같은 모습으로',
    '다시 태어난 이가 ' + amount + ' 더 있구먼.',
    '그들도 자네와 같은 선택을 했을까?'
  ].join('\n');
}

let preparedId;
let resultVersion = 0;
let noteFrame;
let noteTimer;
let nextLineAt;
let companions = null;
let showFirstArrival = true;
let shareTimer;

function fastestResult() {
  // Ignore skipped choices. The first scene wins exact ties.
  let bestTime = Infinity;
  let winner;
  for (const scene of scenes) {
    if (!scene.outcomes) continue;
    const answer = situationAnswers.get(scene.id);
    if (answer?.choice && answer.elapsedMs < bestTime) {
      bestTime = answer.elapsedMs;
      winner = scene.outcomes[answer.choice];
    }
  }
  // No action in any scene corresponds to holding the wheel still.
  return winner || '16';
}

function sharedResultId() {
  const id = /^#result-(\d{2})$/.exec(location.hash)?.[1];
  return nextLives[id] ? id : null;
}

function resultURL(id) {
  const url = new URL(location.href);
  url.search = '';
  url.hash = 'result-' + id;
  return url.href;
}

function prepareResult(id) {
  if (preparedId === id) return;
  preparedId = id;
  const prefix = 'assets/results/' + id;
  resultArt.src = prefix + '.svg';
  lettering.src = prefix + '-text.svg';
}

async function showResult(id, completedPlay = false) {
  closeResult();
  const version = resultVersion;
  if (completedPlay && typeof karmaRecords !== 'undefined') {
    // Loading the illustration and opening the note never wait on the network.
    karmaRecords.finish(id, situationAnswers).then(count => {
      if (version !== resultVersion || count === null) return;
      companions = count;
      if (!note.hidden) {
        // Let a greeting already being typed finish before changing the line.
        updateTranscript();
        scheduleNextLine();
      }
    }).catch(() => {});
  }
  prepareResult(id);
  resultName.textContent = nextLives[id].title;
  resultStory.textContent = nextLives[id].story;
  story.hidden = title.hidden = true;
  result.hidden = false;
  history.replaceState(null, '', '#result-' + id);
  // Start unrolling only once the artwork is available, also on a shared link.
  const images = [...landscape.querySelectorAll('img'), ...result.querySelectorAll('img')];
  await Promise.allSettled(images.map(img => img.decode()));
  if (version !== resultVersion) return;
  result.classList.toggle('use-live-text', !lettering.naturalWidth);
  result.classList.add('is-ready');
  resultName.focus({preventScroll:true});
}

function closeResult() {
  resultVersion++;
  hideNote();
  companions = null;
  showFirstArrival = true;
  closeShareOptions();
  savePng.disabled = false;
  clearTimeout(shareTimer);
  resultMessage.textContent = '';
  resultLink.hidden = true;
  result.classList.remove('is-ready');
  result.hidden = true;
}

function showNote() {
  if (!note.hidden || result.hidden) return;
  closeShareOptions();
  monk.setAttribute('aria-expanded','true');
  note.hidden = false;
  updateTranscript();
  speakNote();
}

function updateTranscript() {
  monkTranscript.textContent = companions === null ? greeting
    : companions === 0 ? firstArrival + '\n\n' + greeting : companionGreeting(companions);
}

function scheduleNextLine() {
  clearTimeout(noteTimer);
  noteTimer = setTimeout(speakNote, Math.max(0, nextLineAt - performance.now()));
}

function speakNote() {
  if (note.hidden || result.hidden) return;
  cancelAnimationFrame(noteFrame);
  let text = greeting;
  if (companions === 0) {
    if (showFirstArrival) text = firstArrival;
    showFirstArrival = !showFirstArrival;
  } else if (companions > 0) {
    text = companionGreeting(companions);
  }
  const started = performance.now();
  nextLineAt = started + (reducedMotion.matches ? 7000 : (text.length - 1) * 32 + 4500);
  if (companions === 0) scheduleNextLine();
  if (reducedMotion.matches) {
    monkWords.textContent = text;
    return;
  }
  function type(now) {
    const count = Math.max(1, 1 + Math.floor((now - started) / 32));
    monkWords.textContent = text.slice(0, count);
    if (count < text.length) noteFrame = requestAnimationFrame(type);
  }
  type(started);
}

function hideNote() {
  clearTimeout(noteTimer);
  cancelAnimationFrame(noteFrame);
  monk.setAttribute('aria-expanded','false');
  note.hidden = true;
  monkWords.textContent = '';
}

// A stationary pointer over the last choice can be above the incoming monk.
// Wait for actual movement over the figure, not a layout-induced pointerenter.
monk.addEventListener('pointermove', event => {
  if (event.pointerType === 'mouse') showNote();
});
monkArea.addEventListener('pointerleave', event => {
  if (event.pointerType === 'mouse') hideNote();
});
monk.addEventListener('focus', () => {
  if (monk.matches(':focus-visible')) showNote();
});
monkArea.addEventListener('focusout', event => {
  if (!monkArea.contains(event.relatedTarget)) hideNote();
});
monk.addEventListener('click', event => {
  if (event.pointerType === 'mouse' || note.hidden) showNote();
  else hideNote();
});
document.addEventListener('keydown', event => {
  if (result.hidden || event.key !== 'Escape') return;
  if (!shareOptions.hidden) {
    closeShareOptions();
    shareButton.focus({preventScroll:true});
  }
  if (!note.hidden) {
    if (monkArea.contains(document.activeElement)) monk.focus({preventScroll:true});
    hideNote();
  }
});

document.addEventListener('pointerdown', event => {
  if (result.hidden) return;
  if (!monkArea.contains(event.target)) hideNote();
  if (!shareOptions.contains(event.target) && !shareButton.contains(event.target)) closeShareOptions();
});

function leaveResult(index) {
  situationAnswers.clear();
  history.replaceState(null, '', location.pathname + location.search);
  showScene(index);
}
document.querySelector('#result-home').addEventListener('click', () => leaveResult(-1));
document.querySelector('#result-replay').addEventListener('click', () => leaveResult(scenes.findIndex(scene => scene.options)));

function closeShareOptions() {
  shareOptions.hidden = true;
  shareButton.setAttribute('aria-expanded','false');
}

function announceResult(message) {
  clearTimeout(shareTimer);
  resultMessage.textContent = message;
  shareTimer = setTimeout(() => { resultMessage.textContent = ''; }, 2600);
}

shareButton.addEventListener('click', () => {
  if (!shareOptions.hidden) { closeShareOptions(); return; }
  hideNote();
  clearTimeout(shareTimer);
  resultMessage.textContent = '';
  resultLink.hidden = true;
  shareButton.setAttribute('aria-expanded','true');
  shareOptions.hidden = false;
});

shareLink.addEventListener('click', async () => {
  closeShareOptions();
  shareButton.focus({preventScroll:true});
  const version = resultVersion;
  const url = resultURL(preparedId);
  if (navigator.share) {
    try {
      await navigator.share({title:'업사체험', text:'나의 다음 생은 ‘' + nextLives[preparedId].title + '’', url});
      return;
    } catch (error) {
      if (error.name === 'AbortError' || version !== resultVersion) return;
    }
  }
  try {
    await navigator.clipboard.writeText(url);
    if (version !== resultVersion) return;
    announceResult('결과지 링크를 복사했어요.');
  } catch {
    if (version !== resultVersion) return;
    resultMessage.textContent = '아래 링크를 복사해 주세요.';
    resultLink.hidden = false;
    resultLink.value = url;
    resultLink.focus({preventScroll:true});
    resultLink.select();
  }
});

// Render the original 16:9 artwork even when the player is on a phone.
// Drawing the SVG layers directly keeps controls and temporary UI out of the PNG.
function renderResultSheet() {
  const canvas = document.createElement('canvas');
  canvas.width = 1920;
  canvas.height = 1080;
  const ctx = canvas.getContext('2d', {alpha:false});
  const background = landscape.querySelector('img');
  ctx.drawImage(background, 0, 0, 1920, 1080);
  // Match the independent right-hand crop in results.css.
  ctx.drawImage(background, 960, 432, 960, 648, 772.8, 432, 1372.8, 648);
  ctx.save();
  ctx.beginPath();
  ctx.rect(200, 174, 780, 906);
  ctx.clip();
  ctx.drawImage(result.querySelector('.roll-paper img'), 200, 150, 780, 850);
  ctx.drawImage(resultArt, 200, 150, 780, 850);
  ctx.restore();
  ctx.drawImage(result.querySelector('.roll-bar'), 200, 50, 785, 135);
  ctx.drawImage(result.querySelector('.result-arrows'), 1190, 200, 520, 80);
  ctx.drawImage(lettering, 1050, 180, 800, 490);
  ctx.drawImage(monk.querySelector('img'), 1010, 765, 375, 315);
  return canvas;
}

savePng.addEventListener('click', async () => {
  const version = resultVersion;
  const name = nextLives[preparedId].title;
  savePng.disabled = true;
  try {
    const canvas = renderResultSheet();
    const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
    if (version !== resultVersion) return;
    if (!blob) throw new Error('PNG encoding failed');
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = '업사체험-' + name + '.png';
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 60000);
    closeShareOptions();
    shareButton.focus({preventScroll:true});
    announceResult('PNG 다운로드를 시작했어요.');
  } catch {
    if (version === resultVersion) announceResult('이미지를 저장하지 못했어요. 다시 시도해 주세요.');
  } finally {
    if (version === resultVersion) savePng.disabled = false;
  }
});
