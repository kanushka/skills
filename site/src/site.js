document.addEventListener('click', async (event) => {
  const button = event.target.closest('.cmd-copy');
  if (!button) return;
  try {
    await navigator.clipboard.writeText(button.dataset.copy);
    button.textContent = 'Copied';
    button.dataset.state = 'copied';
  } catch {
    button.textContent = 'Select and copy';
  }
  setTimeout(() => {
    button.textContent = 'Copy';
    delete button.dataset.state;
  }, 1600);
});

for (const block of document.querySelectorAll('[data-collapsible]')) {
  if (block.scrollHeight < 640) continue;
  block.classList.add('is-collapsed');
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'more';
  toggle.textContent = 'Show all of SKILL.md';
  toggle.setAttribute('aria-expanded', 'false');
  toggle.addEventListener('click', () => {
    const collapsed = block.classList.toggle('is-collapsed');
    toggle.textContent = collapsed ? 'Show all of SKILL.md' : 'Show less';
    toggle.setAttribute('aria-expanded', String(!collapsed));
  });
  block.after(toggle);
}
