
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
});
