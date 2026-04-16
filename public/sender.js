(() => {
  const statusEl = document.getElementById('status');
  const logEl = document.getElementById('log');
  const msgEl = document.getElementById('msg');
  const sendBtn = document.getElementById('send');

  let myClientId = null;

  function setStatus(text) {
    statusEl.textContent = text;
  }

  function shortId(id) {
    return typeof id === 'string' ? id.slice(0, 8) : '';
  }

  function log(line) {
    logEl.textContent += `${line}\n`;
    logEl.scrollTop = logEl.scrollHeight;
  }

  const wsUrl = `${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/ws`;
  const ws = new WebSocket(wsUrl);

  ws.addEventListener('open', () => {
    setStatus(`Connected to ${wsUrl}`);
    log(`[open] ${wsUrl}`);
  });

  ws.addEventListener('close', () => {
    setStatus('Disconnected');
    log('[close]');
  });

  ws.addEventListener('error', () => log('[error]'));

  ws.addEventListener('message', (event) => {
    try {
      const msg = JSON.parse(event.data);

      if (msg.type === 'welcome') {
        myClientId = msg.clientId;
        setStatus(`Sender: you are ${shortId(myClientId)} (open Receiver in another tab)`);
        return;
      }

      // Server broadcasts to other clients only, so normally Sender won't receive its own chats.
      if (msg.type === 'chat') {
        const time = new Date(msg.ts).toLocaleTimeString();
        log(`[${time}] ${shortId(msg.from)}: ${msg.text}`);
        return;
      }

      log(`[${msg.type}] ${msg.text ?? ''}`.trim());
    } catch {
      log(String(event.data));
    }
  });

  function send() {
    const text = msgEl.value.trim();
    if (!text) return;
    if (ws.readyState !== WebSocket.OPEN) {
      log('[not connected]');
      return;
    }

    ws.send(JSON.stringify({ type: 'chat', text }));

    const time = new Date().toLocaleTimeString();
    log(`[${time}] me: ${text}`);

    msgEl.value = '';
    msgEl.focus();
  }

  sendBtn.addEventListener('click', send);
  msgEl.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') send();
  });
})();
