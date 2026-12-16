// Only a Supabase publishable key belongs in this public file.
const karmaRecords = (() => {
  const projectURL = 'https://awilolxmxfnxkhzgevan.supabase.co';
  const publishableKey = 'sb_publishable_AthCDBPR0Ezdz9iKlsSwog_pPhlXfhP';
  const memoryKeys = new Map();
  const completed = new WeakMap();

  // No login or device fingerprint. Each outcome gets a different random ID.
  function participantFor(result) {
    const key = 'Karma-simulation:participant:v1:' + result;
    if (memoryKeys.has(key)) return memoryKeys.get(key);
    let value;
    try { value = localStorage.getItem(key); } catch {}
    if (!/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(value)) {
      value = crypto.randomUUID();
      try { localStorage.setItem(key, value); } catch {}
    }
    memoryKeys.set(key, value);
    return value;
  }

  async function submit(result, choices) {
    const body = JSON.stringify({
      p_play_id: crypto.randomUUID(),
      p_participant: participantFor(result),
      p_result: result,
      p_choices: choices
    });
    // Reuse the play ID if a committed request loses its response.
    for (let attempt = 0; attempt < 2; attempt++) {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 4500);
      try {
        const response = await fetch(projectURL + '/rest/v1/rpc/record_karma_play', {
          method: 'POST', credentials: 'omit', referrerPolicy: 'no-referrer',
          headers: {apikey: publishableKey, 'Content-Type': 'application/json'},
          body, signal: controller.signal, keepalive: true
        });
        if (response.ok) {
          const count = await response.json();
          return Number.isSafeInteger(count) && count >= 0 ? count : null;
        }
        if (response.status < 500) return null;
      } catch {
        // If the count is unavailable the original monk dialogue still works.
      } finally {
        clearTimeout(timeout);
      }
    }
    return null;
  }

  async function finish(result, answers) {
    if (!projectURL || !publishableKey.startsWith('sb_publishable_')) return null;
    const sequence = Array.from({length:6}, (_, i) => answers.get('situation-' + (i + 1)));
    if (sequence.some(item => !item || !['a','b','c',null].includes(item.choice))) return null;
    const finalAnswer = sequence[5];
    if (!completed.has(finalAnswer)) {
      const choices = sequence.map(item => item.choice ?? '-').join('');
      completed.set(finalAnswer, submit(result, choices).catch(() => null));
    }
    return completed.get(finalAnswer);
  }

  return {finish};
})();
