/**
 * Phone mode: activated by ?phone=1 URL parameter.
 * Provides a toggle button that overlays a text input and quick-access keys
 * optimized for mobile phone usage.
 */

export function isPhoneMode(): boolean {
  const params = new URLSearchParams(window.location.search);
  return params.get('phone') === '1';
}

function createPhoneModeUI(): void {
  const container = document.createElement('div');
  container.id = 'phone-mode';
  container.innerHTML = `
    <button id="phone-toggle" aria-label="Toggle phone input">
      <i class="fas fa-keyboard"></i>
    </button>
    <div id="phone-panel">
      <div id="phone-input-row">
        <textarea id="phone-input" rows="2" placeholder="Type command..." autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false"></textarea>
        <button id="phone-send">Send</button>
      </div>
      <div id="phone-keys">
        <button data-key="esc">ESC</button>
        <button data-key="ctrl-c">CTRL-C</button>
        <button data-key="up">Up</button>
        <button data-key="down">Down</button>
        <button data-key="tab">Tab</button>
      </div>
    </div>
  `;
  document.body.appendChild(container);
}

function sendInput(text: string): void {
  window.wetty_term?.input(text, true);
}

function sendKey(key: string): void {
  const keyMap: Record<string, string> = {
    'esc': '\x1B',
    'ctrl-c': '\x03',
    'up': '\x1B[A',
    'down': '\x1B[B',
    'tab': '\x09',
  };
  const seq = keyMap[key];
  if (seq) {
    window.wetty_term?.input(seq, false);
  }
}

function handleViewportResize(): void {
  const vv = window.visualViewport;
  if (!vv) return;

  const terminalEl = document.getElementById('terminal');
  const panel = document.getElementById('phone-panel');
  if (!terminalEl) return;

  // Position the panel at the bottom of the *visual* viewport,
  // not the layout viewport (which extends behind the keyboard).
  if (panel) {
    const panelBottom = vv.offsetTop + vv.height;
    panel.style.bottom = 'auto';
    panel.style.top = `${panelBottom - panel.offsetHeight}px`;
  }

  const panelHeight = panel?.classList.contains('open')
    ? panel.offsetHeight
    : 0;

  // Set terminal height to visual viewport minus the phone panel
  terminalEl.style.height = `${vv.height - panelHeight}px`;

  // Prevent the page from scrolling when the keyboard pushes content up
  window.scrollTo(0, 0);
  document.documentElement.scrollTop = 0;

  // Re-fit the terminal to the new dimensions
  window.wetty_term?.resizeTerm();
}

function bindEvents(): void {
  const toggle = document.getElementById('phone-toggle')!;
  const panel = document.getElementById('phone-panel')!;
  const input = document.getElementById('phone-input') as HTMLTextAreaElement;
  const sendBtn = document.getElementById('phone-send')!;

  toggle.addEventListener('click', () => {
    const isOpen = panel.classList.toggle('open');
    if (isOpen) {
      input.focus();
    } else {
      window.wetty_term?.focus();
    }
    // Recalculate layout after toggling panel
    handleViewportResize();
  });

  const submitInput = (): void => {
    const text = input.value;
    if (text) {
      sendInput(text);
      window.wetty_term?.input('\r', false);
      input.value = '';
    }
    window.wetty_term?.focus();
  };

  sendBtn.addEventListener('click', submitInput);

  input.addEventListener('keydown', (e: KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      const text = input.value;
      if (text) {
        // Send the text followed by Enter
        sendInput(text + '\r');
        input.value = '';
      }
    }
  });

  const keys = document.getElementById('phone-keys')!;
  keys.addEventListener('click', (e: Event) => {
    const target = (e.target as HTMLElement).closest('button[data-key]') as HTMLElement | null;
    if (target) {
      sendKey(target.dataset.key!);
    }
  });

  // Listen for visual viewport changes (keyboard open/close)
  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', handleViewportResize);
    window.visualViewport.addEventListener('scroll', () => {
      // Prevent any viewport offset when keyboard pushes content
      window.scrollTo(0, 0);
    });
  }
}

export function initPhoneMode(): void {
  if (!isPhoneMode()) return;
  document.body.classList.add('phone-mode');
  createPhoneModeUI();
  bindEvents();
  // Hide the existing functions panel in phone mode since we have our own keys
  const existingFunctions = document.getElementById('functions');
  if (existingFunctions) existingFunctions.style.display = 'none';
}
