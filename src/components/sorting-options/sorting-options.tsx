import { memo, useState } from 'react';

import { SortType } from '../../const';

type SortingOptionsProps = {
  activeSortType: SortType;
  onSortTypeChange: (sortType: SortType) => void;
};

const SORT_OPTIONS = [
  SortType.Popular,
  SortType.PriceLowToHigh,
  SortType.PriceHighToLow,
  SortType.TopRated,
];

function SortingOptions({
  activeSortType,
  onSortTypeChange,
}: SortingOptionsProps) {
  const [isOpened, setIsOpened] = useState(false);

  const handleOptionClick = (sortType: SortType) => {
    onSortTypeChange(sortType);
    setIsOpened(false);
  };

  return (
    <form className="places__sorting" action="#" method="get">
      <span className="places__sorting-caption">Sort by</span>

      <span
        className="places__sorting-type"
        tabIndex={0}
        role="button"
        aria-expanded={isOpened}
        onClick={() => setIsOpened((prev) => !prev)}
        onKeyDown={(evt) => {
          if (evt.key === 'Enter' || evt.key === ' ') {
            evt.preventDefault();
            setIsOpened((prev) => !prev);
          }
        }}
      >
        {activeSortType}

        <svg className="places__sorting-arrow" width="7" height="4">
          <use xlinkHref="#icon-arrow-select" />
        </svg>
      </span>

      <ul
        className={`places__options places__options--custom${
          isOpened ? ' places__options--opened' : ''
        }`}
      >
        {SORT_OPTIONS.map((sortType) => (
          <li
            key={sortType}
            className={`places__option${
              sortType === activeSortType ? ' places__option--active' : ''
            }`}
            tabIndex={0}
            onClick={() => handleOptionClick(sortType)}
            onKeyDown={(evt) => {
              if (evt.key === 'Enter' || evt.key === ' ') {
                evt.preventDefault();
                handleOptionClick(sortType);
              }
            }}
          >
            {sortType}
          </li>
        ))}
      </ul>
    </form>
  );
}

export default memo(SortingOptions);
