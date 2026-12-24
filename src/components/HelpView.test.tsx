import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { HelpView } from './HelpView';
import { phoneTopics, officeTopics, topics } from '../help/topics';

describe('HelpView', () => {
  it('provides a collapsed screen/topic index for phone and office', () => {
    render(<HelpView />);
    for(const id of [...phoneTopics,...officeTopics]) expect(screen.getByText(topics[id].title,{exact:true})).toBeInTheDocument();
    for(const item of document.querySelectorAll('details')) expect(item.open).toBe(false);
  });
  it('retains installation instructions and waits for offline readiness', () => {
    render(<HelpView />);
    fireEvent.click(screen.getByText(topics.install.title));
    expect(screen.getByText(/iPhone \(Safari\)/)).toBeVisible();
    expect(screen.getByText(/Android \(Chrome\)/)).toBeVisible();
    expect(screen.getByText(/wait for Ready to work offline/)).toBeVisible();
  });
  it('retains update, archive, backup exclusion, restore and privacy guidance', () => {
    render(<HelpView />);
    expect(screen.getByText(/Save unfinished entries or edits before Reload/)).toBeInTheDocument();
    expect(screen.getByText(/backup intentionally excludes all receipt photos and PDFs/)).toBeInTheDocument();
    expect(screen.getByText(/Restore from backup shows which trips will replace/)).toBeInTheDocument();
    expect(screen.getByText(/does not connect to DTS, submit or approve vouchers, track your location/)).toBeInTheDocument();
  });
  it('uses actual screen screenshots and local SVG references', () => {
    render(<HelpView />);
    expect(screen.getByAltText('Actual entry screen with fictional trip data')).toHaveAttribute('src',expect.stringContaining('help/screenshots/entry.png'));
    expect(screen.getByAltText('Recording an expense — illustrated example')).toHaveAttribute('src',expect.stringContaining('help/cartoons/entry.svg'));
  });
});
