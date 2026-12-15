
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';

import type { Review } from '../../types/review';
import ReviewItem from './review-item';

const mockReview: Review = {
  id: 'review-1',
  offerId: 'offer-1',
  user: {
    name: 'Alex',
    avatarUrl: '/img/avatar.jpg',
  },
  rating: 5,
  comment: 'Great apartment!',
  date: '2026-12-15T10:00:00.000Z',
};

describe('ReviewItem component', () => {
  it('renders review information', () => {
    render(
      <ul>
        <ReviewItem review={mockReview} />
      </ul>,
    );

    expect(screen.getByText('Alex')).toBeInTheDocument();
    expect(screen.getByText('Great apartment!')).toBeInTheDocument();

    expect(
      screen.getByRole('img', { name: 'Reviews avatar' }),
    ).toHaveAttribute('src', '/img/avatar.jpg');

    expect(screen.getByText('Rating')).toBeInTheDocument();

    expect(screen.getByText('December 2026')).toBeInTheDocument();
  });
});
