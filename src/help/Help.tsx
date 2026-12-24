import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { topics, type HelpTopicId, type HelpTopic } from './topics';

const HelpContext = createContext<(id: HelpTopicId) => void>(() => {});
export function HelpButton({ topic }: { topic: HelpTopicId }) {
  const open = useContext(HelpContext);
  return <button type="button" className="help-button" aria-label={`Help: ${topics[topic].title}`} onClick={() => open(topic)}>?</button>;
}
export function TopicContent({ topic }: { topic: HelpTopicId }) {
  const content: HelpTopic = topics[topic];
  return <div className="help-content">
    <p>{content.intro}</p>
    {content.image && <img className="help-cartoon" src={`${import.meta.env.BASE_URL}help/cartoons/${content.image}.svg`} alt={`${content.title} — illustrated example`} />}
    <ol>{content.steps.map(step => <li key={step}>{step}</li>)}</ol>
    {content.screenshot && <figure><img className="help-screenshot" src={`${import.meta.env.BASE_URL}help/screenshots/${content.screenshot}.png`} alt={`Actual ${content.screenshot} screen with fictional trip data`} loading="lazy" /><figcaption>Actual app · fictional data</figcaption></figure>}
  </div>;
}
function HelpDialog({ topic, onClose }: { topic: HelpTopicId; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const node = dialog.current!;
    if (node.showModal) node.showModal(); else node.setAttribute('open', '');
    node.querySelector('button')?.focus();
    return () => { node.close?.(); previous?.focus(); };
  }, []);
  return createPortal(<dialog ref={dialog} className="help-dialog" aria-labelledby="context-help-title" onCancel={e => { e.preventDefault(); onClose(); }}>
    <div className="help-dialog__header"><h2 id="context-help-title">{topics[topic].title}</h2><button type="button" className="btn" onClick={onClose}>Close help</button></div>
    <TopicContent topic={topic} />
  </dialog>, document.body);
}
export function HelpProvider({ children }: { children: ReactNode }) {
  const [topic, setTopic] = useState<HelpTopicId | null>(null);
  return <HelpContext.Provider value={setTopic}>{children}{topic && <HelpDialog topic={topic} onClose={() => setTopic(null)} />}</HelpContext.Provider>;
}
