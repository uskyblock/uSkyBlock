// Commands and code blocks copy on click, and say so in green for a moment.

// A code block's button is made here, so a page without the script shows none. It sits in the block's corner, outside
// the scrolling <pre>, so it stays in place when the code scrolls sideways.
for (const pre of document.querySelectorAll('.prose pre, .reference pre')) {
  const block = document.createElement('div');
  block.className = 'code-block';
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'copy-code';
  button.setAttribute('aria-label', 'Copy code');
  button.dataset.copy = pre.textContent.trimEnd();
  pre.replaceWith(block);
  block.append(pre, button);
}

document.addEventListener('click', async (e) => {
  const button = e.target.closest('button[data-copy]');
  if (!button) return;
  try {
    await navigator.clipboard.writeText(button.dataset.copy);
    button.classList.add('copied');
    setTimeout(() => button.classList.remove('copied'), 1200);
  } catch {
    /* Copying is a convenience; without clipboard access the text stays readable. */
  }
});
