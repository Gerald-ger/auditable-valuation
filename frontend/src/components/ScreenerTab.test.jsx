/**
 * @vitest-environment jsdom
 *
 * The Screener's index presets (phase 4.1, 2026-12-12).
 *
 * Pinned: a preset fills the box and does not start a run, since a 95-name run
 * takes over a minute on a cold cache; it says where its list came from and
 * when; and the moment the box is edited, that provenance line goes, because
 * it would otherwise describe a list that is no longer the one in the box.
 */
import { act } from 'react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import ScreenerTab from './ScreenerTab';
import UNIVERSES from '../universes.json';
import { render, click, flush } from '../test-utils';

const { post } = vi.hoisted(() => ({ post: vi.fn(() => Promise.resolve({})) }));
vi.mock('../api', () => ({ post }));

beforeEach(() => {
  post.mockReset();
  post.mockResolvedValue({ groups: [], failed: [], ranked: 0, excluded_low_coverage: 0 });
});

const presetButton = (container, label) => [...container.querySelectorAll('.screener-presets button')]
  .find((b) => b.textContent.startsWith(label));

describe('index presets', () => {
  it('offers each list with its size', () => {
    const { container, unmount } = render(<ScreenerTab />);
    const labels = [...container.querySelectorAll('.screener-presets button')].map((b) => b.textContent);
    expect(labels).toEqual(Object.values(UNIVERSES).map((u) => `${u.label} · ${u.members.length}`));
    unmount();
  });

  it('fills the box with the list and says where it came from, without running', () => {
    const { container, unmount } = render(<ScreenerTab />);
    click(presetButton(container, 'Dow Jones 30'));

    const box = container.querySelector('textarea');
    const tickers = box.value.split(', ');
    expect(tickers).toEqual(UNIVERSES.dow30.members);

    const provenance = container.querySelector('.screener-provenance');
    expect(provenance.textContent).toContain(`as of ${UNIVERSES.dow30.as_of}`);
    expect(provenance.querySelector('a').getAttribute('href')).toBe(UNIVERSES.dow30.source_url);
    expect(post).not.toHaveBeenCalled();
    unmount();
  });

  it('drops the provenance line once the list is edited', () => {
    const { container, unmount } = render(<ScreenerTab />);
    click(presetButton(container, 'Hang Seng Index'));
    expect(container.querySelector('.screener-provenance')).not.toBeNull();

    const box = container.querySelector('textarea');
    const setValue = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set;
    act(() => {
      setValue.call(box, '0700.HK');
      box.dispatchEvent(new Event('input', { bubbles: true }));
    });
    expect(container.querySelector('.screener-provenance')).toBeNull();
    unmount();
  });

  it('sends the whole list in one run', async () => {
    const { container, unmount } = render(<ScreenerTab />);
    click(presetButton(container, 'Hang Seng Index'));
    click([...container.querySelectorAll('button.primary')].find((b) => b.textContent === 'Score all'));
    await flush();
    expect(post).toHaveBeenCalledTimes(1);
    expect(post.mock.calls[0][1].tickers).toEqual(UNIVERSES.hsi.members);
    unmount();
  });
});
