import ReviewItem from '../review-item/review-item';
import { Review } from '../../types/review';

type ReviewListProps = {
  reviews: Review[];
};

const MAX_REVIEWS = 10;

function ReviewList({ reviews }: ReviewListProps) {
  const visibleReviews = [...reviews]
    .sort((reviewA, reviewB) => reviewB.date.localeCompare(reviewA.date))
    .slice(0, MAX_REVIEWS);
  const keyCounts = new Map<string, number>();

  return (
    <>
      <h2 className="reviews__title">
        Reviews &middot; <span className="reviews__amount">{reviews.length}</span>
      </h2>
      <ul className="reviews__list">
        {visibleReviews.map((review) => {
          const occurrence = keyCounts.get(review.id) ?? 0;
          keyCounts.set(review.id, occurrence + 1);

          return (
            <ReviewItem
              key={`${review.id}-${occurrence}`}
              review={review}
            />
          );
        })}
      </ul>
    </>
  );
}

export default ReviewList;
