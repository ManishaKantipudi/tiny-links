import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App.jsx';

describe('Tiny Links', () => {
  beforeEach(() => { vi.restoreAllMocks(); });

  it('submits a URL and shows the generated link', async () => {
    const user = userEvent.setup();
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => ({ shortUrl: 'http://localhost:8080/Ab12xYz' }) }));
    render(<App />);
    await user.type(screen.getByLabelText(/destination url/i), 'https://example.com/a-long-path');
    await user.click(screen.getByRole('button', { name: /make it tiny/i }));
    expect(await screen.findByRole('link', { name: 'http://localhost:8080/Ab12xYz' })).toBeTruthy();
  });

  it('shows a helpful message when the service cannot be reached', async () => {
    const user = userEvent.setup();
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));
    render(<App />);
    await user.type(screen.getByLabelText(/destination url/i), 'https://example.com');
    await user.click(screen.getByRole('button', { name: /make it tiny/i }));
    expect(await screen.findByRole('alert')).toHaveTextContent(/service is unavailable/i);
  });
});
