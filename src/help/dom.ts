import { cartoons } from './cartoons';
import { officeTopics, topics, type HelpTopic, type HelpTopicId } from './topics';

// Shared self-contained worksheet help; illustrations are inline SVG, never URLs.
export function officeHelpDialog(initial: HelpTopicId): HTMLDialogElement {
  const dialog = document.createElement('dialog');
  dialog.className = 'office-help';
  dialog.setAttribute('aria-labelledby', 'office-help-title');
  const header = document.createElement('div'); header.className = 'line';
  const heading = document.createElement('h2'); heading.id = 'office-help-title';
  const close = document.createElement('button'); close.type = 'button'; close.textContent = 'Close help';
  close.onclick = () => { dialog.close(); };
  const nav = document.createElement('nav'); nav.setAttribute('aria-label','Office help topics');
  const content = document.createElement('div');
  function show(id: HelpTopicId) {
    const topic: HelpTopic = topics[id]; heading.textContent = topic.title;
    const intro = document.createElement('p'); intro.textContent = topic.intro;
    content.replaceChildren(intro);
    if (topic.image && cartoons[topic.image]) {
      const art = document.createElement('div'); art.className = 'office-help-art';
      // Trusted generated project artwork, never user text or remote HTML.
      art.innerHTML = cartoons[topic.image]; content.append(art);
    }
    const list = document.createElement('ol');
    for (const step of topic.steps) { const li = document.createElement('li'); li.textContent = step; list.append(li); }
    content.append(list);
  }
  for (const id of officeTopics) {
    const b = document.createElement('button'); b.type = 'button'; b.textContent = topics[id].title;
    b.onclick = () => show(id); nav.append(b);
  }
  header.append(heading, close); dialog.append(header,nav,content); show(initial);
  dialog.onclose = () => dialog.remove();
  return dialog;
}
