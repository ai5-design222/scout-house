(() => {
  if (document.getElementById('sh-assist-root')) return;

  const local = location.hostname === '127.0.0.1' || location.hostname === 'localhost';
  const apiBase = local ? '' : 'http://127.0.0.1:8767';
  const root = document.createElement('div');
  root.id = 'sh-assist-root';
  root.innerHTML = `
    <button class="sh-assist-launch" type="button" aria-expanded="false" aria-controls="sh-assist-panel">
      <span class="sh-assist-mark" aria-hidden="true">✦</span><span class="sh-assist-launch-label">Ask Scout</span><span class="sh-assist-live" aria-hidden="true"></span>
    </button>
    <section class="sh-assist-panel" id="sh-assist-panel" role="dialog" aria-labelledby="sh-assist-title" aria-hidden="true">
      <header class="sh-assist-head">
        <span class="sh-assist-head-mark" aria-hidden="true">✦</span>
        <div class="sh-assist-head-copy"><strong id="sh-assist-title">Ask Scout</strong><span><i class="sh-assist-status-dot" aria-hidden="true"></i><span class="sh-assist-status">Checking your Scout House connection…</span></span></div>
        <button class="sh-assist-iconbtn sh-assist-settings-toggle" type="button" aria-label="Open agent settings" title="Agent settings">⚙</button>
        <button class="sh-assist-iconbtn sh-assist-close" type="button" aria-label="Close assistant">×</button>
      </header>
      <div class="sh-assist-settings" aria-label="Agent settings">
        <p class="sh-assist-settings-title">Connect your services</p>
        <form class="sh-assist-settings-grid">
          <label class="sh-full">eBay app ID (optional)<input name="ebayClientId" autocomplete="off" placeholder="Only needed to import listings into Scout"></label>
          <label class="sh-full">eBay app secret (optional)<input name="ebayClientSecret" type="password" autocomplete="new-password" placeholder="Only needed to import listings into Scout"></label>
          <label class="sh-full">AI API key<input name="aiApiKey" type="password" autocomplete="new-password" placeholder="Enables general chat and AI ranking"></label>
          <label class="sh-full">AI model<input name="aiModel" autocomplete="off" value="gpt-5-mini"></label>
          <div class="sh-full"><button class="sh-assist-save" type="submit">Save for this session</button><div class="sh-assist-settings-status" aria-live="polite"></div></div>
        </form>
        <p class="sh-assist-note">You can search eBay without app keys; searches open eBay in a new tab. Add eBay keys only to import listing cards into Scout. General AI chat needs an AI API key. Keys stay in this computer’s running server memory and clear when it stops. AI provider usage may have separate charges.</p>
      </div>
      <div class="sh-assist-feed" aria-live="polite" aria-relevant="additions text">
        <div class="sh-assist-msg">Hi, I’m your Scout House helper. Ask a general question with your AI key, or ask for an item and I’ll open a live eBay UK search. eBay app keys are only needed to import listing cards into Scout.</div>
        <div class="sh-assist-suggestions">
          <button type="button" data-prompt="Find me winter coats under £30">Winter coats under £30</button>
          <button type="button" data-prompt="Find Nike trainers under £25">Trainers under £25</button>
          <button type="button" data-prompt="How should I price a vintage jacket?">Pricing advice</button>
        </div>
      </div>
      <div class="sh-assist-compose">
        <form class="sh-assist-form"><textarea aria-label="Message Scout House assistant" maxlength="1200" placeholder="Ask anything, or tell Scout what to find…" rows="1"></textarea><button class="sh-assist-send" type="submit" aria-label="Send message">↑</button></form>
        <div class="sh-assist-compose-note">eBay searches work without app keys · general AI chat needs an AI API key</div>
      </div>
    </section>`;
  document.body.appendChild(root);

  const $ = (selector) => root.querySelector(selector);
  const launcher = $('.sh-assist-launch');
  const panel = $('.sh-assist-panel');
  const feed = $('.sh-assist-feed');
  const textarea = $('.sh-assist-form textarea');
  const sendButton = $('.sh-assist-send');
  const statusText = $('.sh-assist-status');
  const statusDot = $('.sh-assist-status-dot');
  const settings = $('.sh-assist-settings');
  const settingsForm = $('.sh-assist-settings-grid');
  const api = (path) => apiBase + path;
  const conversation = [];
  let busy = false;

  function openPanel(open = true) {
    panel.classList.toggle('is-open', open);
    panel.setAttribute('aria-hidden', String(!open));
    launcher.setAttribute('aria-expanded', String(open));
    if (open) setTimeout(() => textarea.focus(), 80);
  }

  function status(message, kind = '') {
    statusText.textContent = message;
    statusDot.className = 'sh-assist-status-dot' + (kind ? ' ' + kind : '');
  }

  function addMessage(text, kind = '') {
    const message = document.createElement('div');
    message.className = 'sh-assist-msg' + (kind ? ' ' + kind : '');
    message.textContent = text;
    feed.appendChild(message);
    feed.scrollTop = feed.scrollHeight;
    return message;
  }

  function renderItems(items) {
    const wrap = document.createElement('div');
    wrap.className = 'sh-assist-results';
    const usable = (items || []).slice(0, 6).filter((item) => /^https:\/\/www\.ebay\./i.test(String(item.url || '')));
    if (!usable.length) {
      const empty = document.createElement('div');
      empty.className = 'sh-assist-result-empty';
      empty.textContent = 'No matching active listings came back. Try shorter search words or a higher budget.';
      wrap.appendChild(empty);
    } else {
      for (const item of usable) {
        const link = document.createElement('a');
        link.className = 'sh-assist-result';
        link.href = item.url;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        if (item.image && /^https:\/\//i.test(item.image)) {
          const image = document.createElement('img');
          image.src = item.image;
          image.alt = '';
          image.loading = 'lazy';
          link.appendChild(image);
        } else {
          const blank = document.createElement('span');
          blank.className = 'sh-assist-result-empty';
          blank.textContent = 'Item';
          link.appendChild(blank);
        }
        const copy = document.createElement('span');
        copy.className = 'sh-assist-result-copy';
        const title = document.createElement('strong');
        title.textContent = item.title || 'Untitled listing';
        const detail = document.createElement('span');
        detail.textContent = [item.condition || 'Condition not supplied', item.shipping ? 'Postage £' + item.shipping : 'Postage varies'].join(' · ');
        copy.append(title, detail);
        link.appendChild(copy);
        const price = document.createElement('span');
        price.className = 'sh-assist-result-price';
        const value = item.price && item.price.value;
        price.textContent = value ? new Intl.NumberFormat('en-GB', { style: 'currency', currency: item.price.currency || 'GBP' }).format(Number(value)) : 'Price n/a';
        link.appendChild(price);
        wrap.appendChild(link);
      }
    }
    feed.appendChild(wrap);
    feed.scrollTop = feed.scrollHeight;
  }

  function renderSearchLink(url) {
    if (!/^https:\/\/www\.ebay\.co\.uk\/sch\/i\.html\?/i.test(String(url || ''))) return;
    const link = document.createElement('a');
    link.className = 'sh-assist-search-link';
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = 'Open eBay UK results ↗';
    feed.appendChild(link);
    feed.scrollTop = feed.scrollHeight;
  }

  async function readJson(url, options) {
    const response = await fetch(url, options);
    const data = await response.json().catch(() => ({ error: 'Scout House returned an unreadable response.' }));
    if (!response.ok) throw new Error(data.error || 'The agent could not finish that request.');
    return data;
  }

  async function refreshStatus() {
    if (!local) {
      status('Private AI and live search run in the local app', 'warn');
      feed.innerHTML = `<div class="sh-assist-public"><div class="sh-assist-public-icon">✦</div><strong>Use your private Scout House agent</strong><p>The GitHub website is a static page, so it can’t safely hold your AI or eBay keys. Open the local app to chat, search live eBay listings and keep your keys on this computer.</p><a class="sh-assist-local-link" href="http://127.0.0.1:8767/Live_Listing_Agent.html">Open local Scout House ↗</a></div>`;
      $('.sh-assist-settings-toggle').hidden = true;
      $('.sh-assist-compose-note').textContent = 'Type your request here to open it in the local agent on this computer.';
      return;
    }
    try {
      const data = await readJson(api('/api/status'));
      const parts = ['AI ' + (data.aiReady ? 'connected' : 'key needed'), data.ebayReady ? 'eBay in-app listings connected' : 'eBay search links ready'];
      status(parts.join(' · '), data.aiReady ? 'ready' : 'warn');
      if (!data.ebayReady || !data.aiReady) {
        $('.sh-assist-settings-toggle').setAttribute('title', 'AI key enables chat; eBay keys are optional for in-app listing cards');
      }
    } catch {
      status('Start the local Scout House server to connect', 'warn');
    }
  }

  async function submitMessage(value) {
    const message = String(value || '').trim();
    if (!message || busy) return;
    if (!local) {
      location.href = 'http://127.0.0.1:8767/Live_Listing_Agent.html?ask=' + encodeURIComponent(message);
      return;
    }
    busy = true;
    sendButton.disabled = true;
    $('.sh-assist-suggestions')?.remove();
    addMessage(message, 'user');
    textarea.value = '';
    const waiting = addMessage('Scout is working on that…', 'waiting');
    try {
      const data = await readJson(api('/api/agent/ask'), {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message, history: conversation.slice(-10) })
      });
      waiting.remove();
      addMessage(data.answer || 'I could not form a response just now. Please try again.');
      conversation.push({ role: 'user', content: message }, { role: 'assistant', content: data.answer || '' });
      if (data.mode === 'search') {
        status('Live eBay UK · ' + (data.total || 0) + ' matching listings', 'ready');
        renderItems(data.items);
        const source = document.createElement('div');
        source.className = 'sh-assist-compose-note';
        source.textContent = 'Active asking prices only · search: ' + (data.query || message) + (data.checkedAt ? ' · ' + data.checkedAt : '');
        feed.appendChild(source);
        feed.scrollTop = feed.scrollHeight;
      } else if (data.mode === 'search-link') {
        status('eBay search ready · no app key needed', 'ready');
        renderSearchLink(data.searchUrl);
      }
    } catch (error) {
      waiting.remove();
      addMessage(error.message + (error.message.includes('eBay') ? ' Add your app keys under ⚙ Agent settings.' : ''), 'error');
      if (error.message.toLowerCase().includes('eBay'.toLowerCase())) status('eBay setup is needed for live sourcing', 'warn');
    } finally {
      busy = false;
      sendButton.disabled = false;
      textarea.focus();
    }
  }

  launcher.addEventListener('click', () => openPanel(!panel.classList.contains('is-open')));
  $('.sh-assist-close').addEventListener('click', () => openPanel(false));
  $('.sh-assist-settings-toggle').addEventListener('click', () => settings.classList.toggle('is-open'));
  $('.sh-assist-form').addEventListener('submit', (event) => { event.preventDefault(); submitMessage(textarea.value); });
  textarea.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); submitMessage(textarea.value); }
  });
  root.addEventListener('click', (event) => {
    const prompt = event.target.closest('[data-prompt]');
    if (prompt) submitMessage(prompt.dataset.prompt);
  });
  settingsForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const fields = new FormData(settingsForm);
    const id = String(fields.get('ebayClientId') || '').trim();
    const secret = String(fields.get('ebayClientSecret') || '').trim();
    if (Boolean(id) !== Boolean(secret)) {
      $('.sh-assist-settings-status').textContent = 'Enter both eBay app fields, or leave both empty.';
      return;
    }
    const payload = { aiModel: String(fields.get('aiModel') || 'gpt-5-mini').trim() };
    if (id && secret) { payload.ebayClientId = id; payload.ebayClientSecret = secret; }
    const aiKey = String(fields.get('aiApiKey') || '').trim();
    if (aiKey) payload.aiApiKey = aiKey;
    $('.sh-assist-settings-status').textContent = 'Saving to your local Scout House session…';
    try {
      const result = await readJson(api('/api/config'), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      $('.sh-assist-settings-status').textContent = result.message;
      settingsForm.elements.aiApiKey.value = '';
      settingsForm.elements.ebayClientSecret.value = '';
      await refreshStatus();
    } catch (error) {
      $('.sh-assist-settings-status').textContent = error.message;
    }
  });

  refreshStatus();
  const pending = new URLSearchParams(location.search).get('ask');
  if (local && pending) {
    openPanel(true);
    setTimeout(() => submitMessage(pending), 100);
    const url = new URL(location.href);
    url.searchParams.delete('ask');
    history.replaceState(null, '', url);
  }
})();
