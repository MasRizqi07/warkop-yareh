import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import MarketingLayout from './layout';

vi.mock('@/components/layout/footer', () => ({
  Footer: () => <footer>Footer</footer>,
}));

describe('MarketingLayout', () => {
  afterEach(cleanup);

  it('exposes the skip target, marketing content and footer', () => {
    render(
      <MarketingLayout>
        <p>Marketing content</p>
      </MarketingLayout>
    );

    expect(screen.getByText('Marketing content')).toBeDefined();
    expect(screen.getByRole('main').id).toBe('main-content');
    expect(screen.getByText('Footer')).toBeDefined();
  });
});
