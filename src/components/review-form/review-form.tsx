import {
  ChangeEvent,
  FormEvent,
  Fragment,
  useState,
} from 'react';

import { useAppDispatch, useAppSelector } from '../../hooks';
import { postReview } from '../../store/action';
import { selectIsReviewSending } from '../../store/selectors';

const MIN_COMMENT_LENGTH = 50;
const MAX_COMMENT_LENGTH = 300;

const RATING_STARS = [
  { value: 5, id: '5-stars', title: 'perfect' },
  { value: 4, id: '4-stars', title: 'good' },
  { value: 3, id: '3-stars', title: 'not bad' },
  { value: 2, id: '2-stars', title: 'badly' },
  { value: 1, id: '1-stars', title: 'terribly' },
];

type ReviewFormState = {
  rating: number;
  review: string;
};

type ReviewFormProps = {
  offerId: string;
};

function ReviewForm({ offerId }: ReviewFormProps) {
  const dispatch = useAppDispatch();
  const isReviewSending = useAppSelector(selectIsReviewSending);

  const [formData, setFormData] = useState<ReviewFormState>({
    rating: 0,
    review: '',
  });
  const [submitError, setSubmitError] = useState<string | null>(null);

  const handleRatingChange = (evt: ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      rating: Number(evt.target.value),
    });
  };

  const handleReviewChange = (evt: ChangeEvent<HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      review: evt.target.value,
    });
  };

  const isSubmitDisabled =
    formData.rating === 0 ||
    formData.review.trim().length < MIN_COMMENT_LENGTH ||
    formData.review.trim().length > MAX_COMMENT_LENGTH ||
    isReviewSending;

  const handleSubmit = async (evt: FormEvent<HTMLFormElement>) => {
    evt.preventDefault();

    if (isSubmitDisabled) {
      return;
    }

    setSubmitError(null);

    try {
      await dispatch(
        postReview({
          offerId,
          review: {
            comment: formData.review,
            rating: formData.rating,
          },
        }),
      ).unwrap();

      setFormData({
        rating: 0,
        review: '',
      });
    } catch {
      setSubmitError(
        'Could not send the review. Please try again.',
      );
    }
  };

  return (
    <form
      className="reviews__form form"
      onSubmit={(evt) => {
        void handleSubmit(evt);
      }}
    >
      <label className="reviews__label form__label" htmlFor="review">
        Your review
      </label>

      <div className="reviews__rating-form form__rating">
        {RATING_STARS.map(({ value, id, title }) => (
          <Fragment key={id}>
            <input
              className="form__rating-input visually-hidden"
              name="rating"
              value={value}
              id={id}
              type="radio"
              checked={formData.rating === value}
              onChange={handleRatingChange}
              disabled={isReviewSending}
            />

            <label
              htmlFor={id}
              className="reviews__rating-label form__rating-label"
              title={title}
            >
              <svg className="form__star-image" width="37" height="33">
                <use xlinkHref="#icon-star" />
              </svg>
            </label>
          </Fragment>
        ))}
      </div>

      <textarea
        className="reviews__textarea form__textarea"
        id="review"
        name="review"
        placeholder="Tell how was your stay, what you like and what can be improved"
        value={formData.review}
        onChange={handleReviewChange}
        disabled={isReviewSending}
      />

      <div className="reviews__button-wrapper">
        <p className="reviews__help">
          To submit review please make sure to set{' '}
          <span className="reviews__star">rating</span> and describe your stay
          with{' '}
          <b className="reviews__text-amount">
            {MIN_COMMENT_LENGTH} to {MAX_COMMENT_LENGTH} characters
          </b>
          .
        </p>

        <button
          className="reviews__submit form__submit button"
          type="submit"
          disabled={isSubmitDisabled}
        >
          {isReviewSending ? 'Submitting...' : 'Submit'}
        </button>
      </div>

      {submitError && (
        <p className="reviews__error" role="alert">
          {submitError}
        </p>
      )}
    </form>
  );
}

export default ReviewForm;
