/* Runs in the page: what does not fit. The page scrolls sideways, or a box cuts a line of text at its side
   without an ellipsis, or a table hides a button past its edge. Any other strip that scrolls is a choice, and so is text for a screen reader only.
   A node may opt out with data-cut-expect. */
export function cutText() {
  const problems = [];
  let checked = 0;
  const wide = document.documentElement.scrollWidth - document.documentElement.clientWidth;
  if (wide > 1) problems.push(`the page scrolls sideways by ${wide}px`);
  /* A row's button past the edge of its table: nobody finds it there. */
  for (const box of document.querySelectorAll('[data-slot="table-container"]:not([data-cut-expect] *)')) {
    const edge = box.getBoundingClientRect().right;
    const lost = [...box.querySelectorAll("button, a[data-slot=button]")].find((b) => b.checkVisibility({ visibilityProperty: true }) && b.getBoundingClientRect().right > edge + 1.5);
    if (lost) problems.push(`the button "${(lost.textContent.trim() || lost.ariaLabel || "").slice(0, 40)}" lies past the edge of its table`);
  }
  const words = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (words.nextNode()) {
    const said = words.currentNode.data.trim(), el = words.currentNode.parentElement;
    if (!said || !el.checkVisibility({ opacityProperty: true, visibilityProperty: true }) || el.closest("svg, [aria-hidden='true'], [data-cut-expect]")) continue;
    const range = document.createRange();
    range.selectNodeContents(words.currentNode);
    const lines = [...range.getClientRects()].filter((r) => r.width > 1);
    if (!lines.length) continue;
    checked++;
    for (let box = el; box && box !== document.body; box = box.parentElement) {
      const cs = getComputedStyle(box), at = box.getBoundingClientRect();
      if (/auto|scroll/.test(cs.overflowX) || cs.textOverflow === "ellipsis" || cs.webkitLineClamp !== "none" || at.width <= 1) break;
      if (/hidden|clip/.test(cs.overflowX) && lines.some((r) => r.right > at.right + 1.5 || r.left < at.left - 1.5)) {
        problems.push(`"${said.slice(0, 40)}" is cut by ${box.dataset.slot ?? box.tagName.toLowerCase()}`);
        break;
      }
    }
  }
  return { problems, checked };
}
