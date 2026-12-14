import { version as VERSION } from '../../package.json';

const developer = 'Rakib Hasan Piyas';
const profile = 'https://github.com/rhpiyas';
const repo = profile + '/chobi-craft';
const report = repo + '/issues/new?body=' + encodeURIComponent(
  'Level and control mode (camera, mouse or touch)\n\nDevice and browser\n\nSteps to reproduce\n\nExpected result\n\nActual result\n'
);

// Only static, developer-authored content is rendered in the dialog.
function link(url, text) {
  return `<a href="${url}" target="_blank" rel="noopener noreferrer">${text} ↗</a>`;
}

const pages = {
  play: ['How to Play', 'M8 5v14l12-7z', `
    <div class="guide-demo" aria-hidden="true"><span></span></div>
    <h3>1. Pick a puzzle</h3><p>Choose <b>Go to Arena</b> and enable your camera. If you decline or the camera is unavailable, choose <b>Play with Mouse / Touch</b>. Open an unlocked level and press Play.</p>
    <h3>2. Point, pinch and move</h3><p>Keep one hand in view. Point at a piece with your index finger. Touch your thumb to your fingertip and keep them together as you move to the matching space.</p>
    <h3>3. Open to place</h3><p>Hold still over the target and open your fingers. With a mouse or touch, drag and release instead. Use Hint to highlight a matching pair.</p>
    <p>Finish to unlock the next puzzle. Faster times earn more stars, up to three per level.</p>`],
  faq: ['FAQ', 'M9 9a3 3 0 1 1 4 2.8q-1 .4-1 2.2M12 17h.01M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0', `
    <details open><summary>Can I play without a camera?</summary><p>Yes. Decline the camera request, then choose <b>Play with Mouse / Touch</b>. If tracking pauses mid-game, you can switch there too.</p></details>
    <details><summary>Why does my piece slip?</summary><p>Light your hand from the front. Keep your wrist and fingertips in the frame. Pinch until you reach the target, then open your fingers clearly.</p></details>
    <details><summary>What if the camera disconnects?</summary><p>Reconnect it and choose <b>Retry Camera</b>. Pieces already placed stay locked. If the camera is busy, close other apps using it first.</p></details>
    <details><summary>Where did my stars go?</summary><p>Use the same browser, device and site address. Private browsing or clearing site data can remove progress. Scores do not sync between devices.</p></details>`],
  news: ["What's New", 'M12 2l3 6.5 7 1-5 5 1 7-6-3.5-6 3.5 1-7-5-5 7-1z', `
    <h3>v${VERSION} · Player guide</h3><p>Open Help from the title screen for gesture tips. The menu now includes camera privacy, contact links and a bug report form on GitHub.</p>
    <h3>Earlier improvements</h3><p>Quick hand movements get a faster cursor response. Opening your fingers over a matching slot keeps the piece in place. You can also retry a disconnected camera without restarting the puzzle.</p>`],
  about: ['About the Developer', 'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21a8 7 0 0 1 16 0', `
    <h3>${developer}</h3><p>Chobi-Craft is my personal project. You can pick up a puzzle piece on the screen just by pinching the air.</p>
    <p>Across 30 puzzles, you can explore Green Meadow, Mystic Forest and Crystal Kingdom with one hand, a mouse or a touchscreen.</p>
    <p>Made with <span aria-label="love" role="img">❤️</span> in Bangladesh 🇧🇩</p>
    ${link(profile, 'My GitHub profile')}`],
  contact: ['Contact', 'M3 5h18v14H3zM3 6l9 7 9-7', `
    <h3>Get in touch with ${developer}</h3><p>Have an idea for a new puzzle or feedback on the controls? Check existing suggestions or open an issue on GitHub.</p>
    <p>${link(repo + '/issues', 'Browse feedback')} · ${link(repo + '/issues/new', 'Send feedback')}</p>
    <p>Posts are public and require a GitHub account. Leave out personal information and camera footage.</p>${link(profile, 'Developer profile')}`],
  bug: ['Report a Bug', 'M6 9h12v6a6 6 0 1 1-12 0zM9 9V7a3 3 0 0 1 6 0v2M8 3l2 2m6-2-2 2M3 8l3 3m15-3-3 3M2 14h4m12 0h4M3 20l4-3m14 3-4-3M12 12v8', `
    <h3>What went wrong?</h3><p>Include the level, browser, device and controls you used. Describe the last few steps, what you expected and what happened instead.</p>
    <p>The link opens a prefilled form on GitHub. You decide when to submit it. Reports are public, so please omit private details and camera images.</p>
    ${link(report, 'Open bug report')}`],
  privacy: ['Privacy Policy', 'M12 2l8 3v6q0 7-8 11-8-4-8-11V5zM8 11l3 3 5-5', `
    <small>Updated 15 December 2026</small>
    <h3>Camera and hand tracking</h3><p>If you enable the camera, MediaPipe processes live frames in your browser to locate your hand. Chobi-Craft does not record or upload video or hand positions. It does not request microphone access.</p>
    <p>Return to the map to stop the camera, or revoke access in your browser’s site settings. You can play with mouse or touch after declining camera access.</p>
    <h3>Saved on this device</h3><p>The game uses local storage for progress, best scores and times, stars, tutorial status and audio preferences. On the map, open Settings and confirm Reset Progress to start over. Clearing site data also removes your save.</p>
    <h3>Hosting and feedback</h3><p>GitHub Pages logs visitor IP addresses for security. GitHub handles information you submit through its links, including public issues. See the ${link('https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement','GitHub Privacy Statement')}.</p>
    <p>For general privacy questions, ${link(repo + '/issues/new','contact the developer')} without sharing personal information.</p>`],
  terms: ['Terms & Conditions', 'M5 2h10l4 4v16H5zM14 2v6h5M9 12h6M9 16h6', `
    <small>Updated 15 December 2026</small>
    <h3>Playing Chobi-Craft</h3><p>You may play this personal project for free. Only use a camera you have permission to use. Keep feedback respectful and do not post other people’s private information.</p>
    <h3>Artwork and software</h3><p>© 2026 ${developer}. All rights reserved in original game content. Please ask before republishing artwork or audio. Third-party components remain subject to their own licenses.</p>
    <h3>Availability and saves</h3><p>The game may change or be unavailable during updates. Camera tracking depends on your device and lighting. Saves are local and cannot be restored by the developer if deleted.</p>
    <p>${link(repo + '/issues/new','Ask about these terms')}</p>`],
  credits: ['Credits', 'M8 3h8v6a4 4 0 0 1-8 0zM8 5H3q0 7 6 7m7-7h5q0 7-6 7M12 13v7M7 21h10', `
    <h3>Designed &amp; Developed by</h3><p>${developer} · Bangladesh</p>
    <h3>Art and sound</h3><p>Original puzzle illustrations, map scenery, emblem and synthesized sounds created for Chobi-Craft.</p>
    <h3>Technology</h3><p>JavaScript, Canvas, Web Audio and Vite. Hand tracking uses ${link('https://github.com/google-ai-edge/mediapipe','MediaPipe')} under the Apache 2.0 license.</p>
    ${link(repo, 'View project on GitHub')}`],
};

function icon(path) {
  return `<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${path}"/></svg>`;
}

export function mountPlayerGuide(screen, audio) {
  screen.querySelector('.entrance-topbar').insertAdjacentHTML('afterbegin', `
    <button class="sound-toggle-btn" data-guide="menu" aria-haspopup="dialog">${icon('M3 5h18M3 12h18M3 19h18')} Menu</button>`);
  screen.insertAdjacentHTML('beforeend', `
    <footer class="guide-footer">
      <button data-guide="news" aria-label="What's New, version ${VERSION}">v${VERSION}</button>
      <nav aria-label="Game information">
        <button data-guide="about">About</button><button data-guide="contact">Contact</button>
        <button data-guide="privacy">Privacy</button><button data-guide="terms">Terms</button>
      </nav>
      <button data-guide="play" class="guide-help">${icon(pages.faq[1])} Help</button>
      <small>© 2026 ${developer}</small>
    </footer>
    <dialog class="guide-panel" aria-labelledby="guide-heading">
      <header><button data-guide="menu" aria-label="Back to menu">${icon('M20 12H4m7-7-7 7 7 7')}</button>
      <h2 id="guide-heading" tabindex="-1"></h2>
      <button aria-label="Close" data-guide="close">${icon('M5 5l14 14M5 19L19 5')}</button></header>
      <div class="guide-body"></div>
    </dialog>`);
  const panel = screen.querySelector('.guide-panel');
  const title = panel.querySelector('h2');
  const body = panel.querySelector('.guide-body');
  const back = panel.querySelector('[data-guide="menu"]');
  const menu = Object.entries(pages).map(([key, [label, path]]) =>
    `<button data-guide="${key}">${icon(path)}${label}</button>`).join('');

  function openPage(key) {
    const home = key === 'menu';
    back.disabled = home;
    title.textContent = home ? 'Game Menu' : pages[key][0];
    body.innerHTML = home ? `<div class="guide-grid">${menu}</div>` : pages[key][2];
    body.scrollTop = 0;
    if (!panel.open) panel.showModal();
    title.focus({ preventScroll: true });
  }

  function navigate(event) {
    const key = event.target.closest('[data-guide]')?.dataset.guide;
    if (event.target === panel) {
      const rect = panel.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right ||
          event.clientY < rect.top || event.clientY > rect.bottom) panel.close();
    }
    if (!key) return;
    audio.playButtonClick();
    if (key === 'close') panel.close();
    else openPage(key);
  }

  screen.addEventListener('click', navigate);
  return () => {
    screen.removeEventListener('click', navigate);
    if (panel.open) panel.close();
  };
}
