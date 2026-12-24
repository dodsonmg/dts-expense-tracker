import { phoneTopics, officeTopics, topics } from '../help/topics';
import { TopicContent } from '../help/Help';

export function HelpView() {
  return <div className="stack">
    <section className="card"><h2>Phone to office</h2><p>Prepare, collect and organize on your phone. Export the voucher ZIP, then enter and verify the voucher alongside DTS on your office computer. Changes in the worksheet do not synchronize back to your phone.</p><p><a href={import.meta.env.BASE_URL + 'demo/'} target="_blank" rel="noopener">Overview and fictional office example</a></p></section>
    <h2>Phone help</h2>
    {phoneTopics.map(topic => <details key={topic} className="card" id={`help-${topic}`} open={window.location.hash === `#help-${topic}` || undefined}><summary>{topics[topic].title}</summary><TopicContent topic={topic} /></details>)}
    <h2>Office worksheet help</h2>
    {officeTopics.map(topic => <details key={topic} className="card" id={`help-${topic}`} open={window.location.hash === `#help-${topic}` || undefined}><summary>{topics[topic].title}</summary><TopicContent topic={topic} /></details>)}
  </div>;
}
