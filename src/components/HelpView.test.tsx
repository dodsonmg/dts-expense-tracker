import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { HelpView } from './HelpView';

describe('HelpView', () => {
  it('shows install steps for both iPhone and Android', () => {
    render(<HelpView />);
    expect(screen.getByText('iPhone (Safari)')).toBeInTheDocument();
    expect(screen.getByText(/Add to Home Screen/)).toBeInTheDocument();
    expect(screen.getByText('Android (Chrome)')).toBeInTheDocument();
    expect(screen.getByText(/Install app/)).toBeInTheDocument();
  });

  it('renders each FAQ as a collapsed details/summary', () => {
    render(<HelpView />);
    const items = document.querySelectorAll('details');
    expect(items.length).toBeGreaterThan(0);
    for (const item of items) {
      expect(item.hasAttribute('open')).toBe(false);
    }
    expect(
      screen.getByText('What does the "entered in DTS" checkbox actually do?'),
    ).toBeInTheDocument();
  });

  it('shows the workflow overview as the first FAQ item, rendered as a bulleted list', () => {
    render(<HelpView />);
    const items = document.querySelectorAll('details summary');
    expect(items[0].textContent).toBe('What’s the expected workflow?');

    const firstDetails = items[0].closest('details')!;
    const listItems = firstDetails.querySelectorAll('ul li');
    expect(listItems.length).toBeGreaterThan(1);
    // MILEAGE is itemized on Entry, not a separate tab.
    expect(firstDetails.textContent).toMatch(/MILEAGE/);
    expect(firstDetails.textContent).not.toMatch(/MILEAGE tab/i);
  });

  it('explains multiple trips', () => {
    render(<HelpView />);
    expect(screen.getByText('How do multiple trips work?')).toBeInTheDocument();
  });
  it('explains manual updates and user-controlled reload', () => {
    render(<HelpView />);
    expect(screen.getByText('How do I update the app?')).toBeInTheDocument();
    expect(screen.getByText(/Save unfinished expenses before choosing Reload/)).toBeInTheDocument();
  });
});
