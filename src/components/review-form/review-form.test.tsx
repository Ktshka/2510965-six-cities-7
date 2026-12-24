import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import ReviewForm from './review-form';

const mocks = vi.hoisted(() => ({
  dispatch: vi.fn(),
  postReview: vi.fn(),
  postReviewThunk: vi.fn(),
  unwrap: vi.fn(),
  isReviewSending: false,
}));

vi.mock('../../hooks', () => ({
  useAppDispatch: () => mocks.dispatch,
  useAppSelector: () => mocks.isReviewSending,
}));

vi.mock('../../store/action', () => ({
  postReview: mocks.postReview,
}));

describe('Component: ReviewForm', () => {
  const offerId = 'offer-1';
  const reviewText = 'A'.repeat(50);

  const renderReviewForm = () => render(<ReviewForm offerId={offerId} />);

  const fillReview = (text: string) => {
    fireEvent.change(screen.getByLabelText('Your review'), {
      target: { value: text },
    });
  };

  const selectRating = (rating: number) => {
    fireEvent.click(document.getElementById(`${rating}-stars`) as HTMLInputElement);
  };

  beforeEach(() => {
    vi.clearAllMocks();

    mocks.isReviewSending = false;
    mocks.postReview.mockReturnValue(mocks.postReviewThunk);
    mocks.dispatch.mockReturnValue({ unwrap: mocks.unwrap });
    mocks.unwrap.mockResolvedValue(undefined);
  });

  it('renders the review form', () => {
    renderReviewForm();

    expect(screen.getByText('Your review')).toBeInTheDocument();
    expect(screen.getByLabelText('Your review')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Submit' })).toBeInTheDocument();
  });

  it('renders all five rating options', () => {
    renderReviewForm();

    expect(document.getElementById('5-stars')).toBeInTheDocument();
    expect(document.getElementById('4-stars')).toBeInTheDocument();
    expect(document.getElementById('3-stars')).toBeInTheDocument();
    expect(document.getElementById('2-stars')).toBeInTheDocument();
    expect(document.getElementById('1-stars')).toBeInTheDocument();
  });

  it('disables the submit button initially', () => {
    renderReviewForm();

    expect(screen.getByRole('button', { name: 'Submit' })).toBeDisabled();
  });

  it('keeps the submit button disabled when only a rating is selected', () => {
    renderReviewForm();

    selectRating(5);

    expect(screen.getByRole('button', { name: 'Submit' })).toBeDisabled();
  });

  it('keeps the submit button disabled when only review text is entered', () => {
    renderReviewForm();

    fillReview(reviewText);

    expect(screen.getByRole('button', { name: 'Submit' })).toBeDisabled();
  });

  it('keeps the submit button disabled when the review is shorter than 50 characters', () => {
    renderReviewForm();

    selectRating(5);
    fillReview('A'.repeat(49));

    expect(screen.getByRole('button', { name: 'Submit' })).toBeDisabled();
  });

  it('does not count surrounding whitespace towards the minimum review length', () => {
    renderReviewForm();

    selectRating(5);
    fillReview(`${' '.repeat(5)}${'A'.repeat(45)}`);

    expect(screen.getByRole('button', { name: 'Submit' })).toBeDisabled();
  });

  it('enables the submit button when a rating and a review of at least 50 characters are provided', () => {
    renderReviewForm();

    selectRating(5);
    fillReview(reviewText);

    expect(screen.getByRole('button', { name: 'Submit' })).toBeEnabled();
  });

  it('keeps the submit button disabled when the review is longer than 300 characters', () => {
    renderReviewForm();

    selectRating(5);
    fillReview('A'.repeat(301));

    expect(screen.getByRole('button', { name: 'Submit' })).toBeDisabled();
  });

  it('disables the form controls while a review is being sent', () => {
    mocks.isReviewSending = true;

    renderReviewForm();

    expect(screen.getByLabelText('Your review')).toBeDisabled();
    expect(document.getElementById('5-stars')).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Submitting...' })).toBeDisabled();
  });

  it('submits the review with the selected rating and offer ID', async () => {
    renderReviewForm();

    selectRating(5);
    fillReview(reviewText);

    fireEvent.click(screen.getByRole('button', { name: 'Submit' }));

    await waitFor(() => {
      expect(mocks.postReview).toHaveBeenCalledWith({
        offerId,
        review: {
          comment: reviewText,
          rating: 5,
        },
      });
    });

    expect(mocks.dispatch).toHaveBeenCalledWith(mocks.postReviewThunk);
    expect(mocks.unwrap).toHaveBeenCalled();
  });

  it('clears the form after successful submission', async () => {
    renderReviewForm();

    selectRating(4);
    fillReview(reviewText);

    fireEvent.click(screen.getByRole('button', { name: 'Submit' }));

    await waitFor(() => {
      expect(screen.getByLabelText('Your review')).toHaveValue('');
      expect(document.getElementById('4-stars')).not.toBeChecked();
    });
  });

  it('keeps the entered data when submission fails', async () => {
    mocks.unwrap.mockRejectedValueOnce(new Error('Request failed'));

    renderReviewForm();

    selectRating(3);
    fillReview(reviewText);

    fireEvent.click(screen.getByRole('button', { name: 'Submit' }));

    await waitFor(() => {
      expect(mocks.unwrap).toHaveBeenCalled();
    });

    expect(screen.getByLabelText('Your review')).toHaveValue(reviewText);
    expect(document.getElementById('3-stars')).toBeChecked();
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Could not send the review',
    );
  });
});
