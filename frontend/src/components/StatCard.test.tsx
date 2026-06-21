import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { StatCard } from './StatCard';

describe('StatCard', () => {
  it('renders title and value', () => {
    const { getByText } = render(<StatCard title="کل پرونده‌ها" value={42} icon="📁" />);
    expect(getByText('کل پرونده‌ها')).toBeInTheDocument();
    expect(getByText('۴۲')).toBeInTheDocument();
  });
});
