const header = document.querySelector('.site-header');
const menu = document.querySelector('#menu');
const navigation = document.querySelector('#navigation');
const themeButton = document.querySelector('#theme');
const systemDark = window.matchMedia('(prefers-color-scheme: dark)');
const themeKey = 'wenrui-theme';

function isDark() {
  const preference = document.documentElement.dataset.theme;
  return preference ? preference === 'dark' : systemDark.matches;
}

function updateThemeButton() {
  const dark = isDark();
  themeButton.querySelector('i').className = dark ? 'bi bi-sun' : 'bi bi-moon-stars';
  themeButton.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
}

try {
  const saved = localStorage.getItem(themeKey);
  if (saved === 'dark' || saved === 'light') document.documentElement.dataset.theme = saved;
} catch {
  // Local files and privacy settings can disable storage.
}
updateThemeButton();
themeButton.hidden = false;
systemDark.addEventListener('change', updateThemeButton);
themeButton.addEventListener('click', () => {
  const theme = isDark() ? 'light' : 'dark';
  document.documentElement.dataset.theme = theme;
  updateThemeButton();
  try {
    localStorage.setItem(themeKey, theme);
  } catch {
    // The current page can still use the selected theme.
  }
});

function setMenu(open) {
  navigation.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
  menu.querySelector('i').className = open ? 'bi bi-x-lg' : 'bi bi-list';
}

header.classList.add('has-menu');
menu.addEventListener('click', event => {
  const open = !navigation.classList.contains('open');
  setMenu(open);
  if (open && event.detail === 0) navigation.querySelector('a').focus();
});
document.addEventListener('click', event => {
  if (!menu.contains(event.target) && navigation.classList.contains('open')) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && navigation.classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});
header.addEventListener('focusout', event => {
  if (!header.contains(event.relatedTarget)) setMenu(false);
});
window.matchMedia('(max-width: 50rem)').addEventListener('change', () => setMenu(false));

const sections = Array.from(navigation.querySelectorAll('a'), link => ({
  link,
  section: document.querySelector(link.hash)
}));

function highlightSection() {
  const atBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
  const threshold = header.offsetHeight + 60;
  const active = atBottom ? sections.at(-1) : sections.findLast(item =>
    item.section.getBoundingClientRect().top <= threshold
  );
  if (!active || active.link.hasAttribute('aria-current')) return;
  navigation.querySelector('[aria-current]')?.removeAttribute('aria-current');
  active.link.setAttribute('aria-current', 'location');
}

window.addEventListener('scroll', highlightSection, { passive: true });
window.addEventListener('resize', highlightSection);
window.addEventListener('pageshow', highlightSection);
highlightSection();

for (const citation of document.querySelectorAll('.resources details')) {
  const source = citation.querySelector('pre');
  const copyButton = document.createElement('button');
  copyButton.type = 'button';
  copyButton.className = 'copy';
  copyButton.textContent = 'Copy BibTeX';
  copyButton.setAttribute('aria-live', 'polite');
  citation.append(copyButton);
  let reset;
  copyButton.addEventListener('click', async () => {
    clearTimeout(reset);
    try {
      await navigator.clipboard.writeText(source.textContent);
      copyButton.textContent = 'Copied';
    } catch {
      const selection = window.getSelection();
      selection.selectAllChildren(source);
      copyButton.textContent = 'Selected — copy with your keyboard';
    }
    reset = setTimeout(() => { copyButton.textContent = 'Copy BibTeX'; }, 2500);
  });
}
