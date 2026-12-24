
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';

import type { Review } from '../../types/review';
import ReviewList from './review-list';

const mockReviews: Review[] = [
  {
    id: 'review-1',
    offerId: 'offer-1',
    user: {
      name: 'Alex',
      avatarUrl: '/img/avatar-1.jpg',
    },
    rating: 5,
    comment: 'Great apartment!',
    date: '2026-12-15T10:00:00.000Z',
  },
  {
    id: 'review-2',
    offerId: 'offer-1',
    user: {
      name: 'Sam',
      avatarUrl: '/img/avatar-2.jpg',
    },
    rating: 4,
    comment: 'Very comfortable!',
    date: '2026-12-14T10:00:00.000Z',
  },
];

describe('ReviewList component', () => {
  it('renders reviews and their total amount', () => {
    render(<ReviewList reviews={mockReviews} />);

    expect(screen.getByText('Reviews ·')).toBeInTheDocument();
    expect(screen.getByText('2')).toBeInTheDocument();

    expect(screen.getByText('Alex')).toBeInTheDocument();
    expect(screen.getByText('Sam')).toBeInTheDocument();

    expect(screen.getByText('Great apartment!')).toBeInTheDocument();
    expect(screen.getByText('Very comfortable!')).toBeInTheDocument();
  });

  it('renders an empty list when there are no reviews', () => {
    render(<ReviewList reviews={[]} />);

    expect(screen.getByText('0')).toBeInTheDocument();
    expect(screen.getByRole('list')).toBeEmptyDOMElement();
  });

  it('sorts reviews from newest to oldest and shows at most ten', () => {
    const reviews: Review[] = Array.from({ length: 12 }, (_, index) => {
      const number = index + 1;

      return {
        ...mockReviews[0],
        id: `review-${number}`,
        comment: `Comment #${number}`,
        date: `2024-${String(number).padStart(2, '0')}-01T10:00:00.000Z`,
      };
    });

    render(<ReviewList reviews={reviews} />);

    expect(screen.getByText('12')).toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(10);
    expect(screen.getAllByRole('listitem')[0]).toHaveTextContent(
      'Comment #12',
    );
    expect(screen.getAllByRole('listitem')[9]).toHaveTextContent(
      'Comment #3',
    );
  });
});
