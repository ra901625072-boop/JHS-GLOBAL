import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, act, fireEvent } from '@testing-library/react';
import { MemoryRouter, Routes, Route, Link, Outlet, useSearchParams } from 'react-router-dom';
import RouteTransition from '../../components/layout/RouteTransition';
import { motionTokens } from '../../styles/motion';

const SearchMirror = () => {
  const [params, setParams] = useSearchParams();
  return (
    <div>
      <span>filter:{params.get('cat') || 'all'}</span>
      <button type="button" onClick={() => setParams({ cat: 'spices' })}>
        Filter Spices
      </button>
    </div>
  );
};

const TestShell = () => (
  <div>
    <nav>
      <Link to="/">Go Home</Link>
      <Link to="/about-us">Go About</Link>
      <Link to="/quality">Go Quality</Link>
    </nav>
    <main>
      <RouteTransition>
        <Outlet />
      </RouteTransition>
    </main>
  </div>
);

const renderWithRouter = (initialEntries = ['/']) =>
  render(
    <MemoryRouter initialEntries={initialEntries}>
      <Routes>
        <Route path="/" element={<TestShell />}>
          <Route index element={<div>Home Page Content</div>} />
          <Route path="about-us" element={<div>About Page Content</div>} />
          <Route path="quality" element={<SearchMirror />} />
        </Route>
      </Routes>
    </MemoryRouter>
  );

describe('UI Component: RouteTransition', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    let frameId = 0;
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) => {
      frameId += 1;
      return window.setTimeout(() => cb(performance.now()), 16);
    });
    vi.spyOn(window, 'cancelAnimationFrame').mockImplementation((id) => {
      window.clearTimeout(id);
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it('renders initial route visibly at opacity 1', () => {
    renderWithRouter(['/']);
    const wrapper = screen.getByText('Home Page Content').parentElement;
    expect(wrapper).toHaveStyle({ opacity: '1' });
  });

  it('completes exit -> pre-enter -> entering -> idle on client-side route navigation', () => {
    renderWithRouter(['/']);

    fireEvent.click(screen.getByRole('link', { name: 'Go About' }));

    // During exit, outgoing content stays mounted at opacity 0
    expect(screen.getByText('Home Page Content').parentElement).toHaveStyle({ opacity: '0' });

    // Advance past exit timer -> swaps to new route in pre-enter (opacity 0)
    act(() => {
      vi.advanceTimersByTime(motionTokens.duration.pageExit);
    });
    expect(screen.getByText('About Page Content')).toBeInTheDocument();

    // Advance past double-rAF -> enters (opacity 1) and then settles to idle
    act(() => {
      vi.advanceTimersByTime(motionTokens.duration.page + 120);
    });
    const wrapper = screen.getByText('About Page Content').parentElement;
    expect(wrapper).toHaveStyle({ opacity: '1', transform: 'none' });
  });

  it('completes transition under prefers-reduced-motion without getting stuck at opacity 0', () => {
    const originalMatchMedia = window.matchMedia;
    window.matchMedia = vi.fn().mockImplementation((query) => ({
      matches: query === '(prefers-reduced-motion: reduce)',
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));

    try {
      renderWithRouter(['/']);
      fireEvent.click(screen.getByRole('link', { name: 'Go About' }));

      expect(screen.getByText('About Page Content')).toBeInTheDocument();

      act(() => {
        vi.advanceTimersByTime(motionTokens.duration.reduced + 120);
      });

      const wrapper = screen.getByText('About Page Content').parentElement;
      expect(wrapper).toHaveStyle({ opacity: '1', transform: 'none' });
    } finally {
      window.matchMedia = originalMatchMedia;
    }
  });

  it('restores opacity 1 when navigating back to the displayed route mid-exit', () => {
    renderWithRouter(['/']);

    fireEvent.click(screen.getByRole('link', { name: 'Go About' }));
    expect(screen.getByText('Home Page Content').parentElement).toHaveStyle({ opacity: '0' });

    // Navigate back before exitTimer finishes
    act(() => {
      vi.advanceTimersByTime(50);
    });
    fireEvent.click(screen.getByRole('link', { name: 'Go Home' }));

    expect(screen.getByText('Home Page Content').parentElement).toHaveStyle({ opacity: '1' });
  });

  it('updates same-route search params without triggering a route exit', () => {
    renderWithRouter(['/quality']);
    expect(screen.getByText('filter:all')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Filter Spices' }));
    expect(screen.getByText('filter:spices')).toBeInTheDocument();
    expect(screen.getByText('filter:spices').closest('.w-full')).toHaveStyle({ opacity: '1' });
  });
});
