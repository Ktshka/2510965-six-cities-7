import { render, screen, fireEvent, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { SortType } from '../../const';

import SortingOptions from './sorting-options';

describe('Component: SortingOptions', () => {
  const mockOnSortTypeChange = vi.fn();

  const renderSortingOptions = (activeSortType: SortType = SortType.Popular) =>
    render(
      <SortingOptions
        activeSortType={activeSortType}
        onSortTypeChange={mockOnSortTypeChange}
      />,
    );

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders the active sort type', () => {
    renderSortingOptions();

    expect(screen.getByRole('button')).toHaveTextContent(SortType.Popular);
  });

  it('renders all sort options', () => {
    renderSortingOptions();

    const optionsList = document.querySelector('.places__options');

    expect(optionsList).not.toBeNull();

    const options = within(optionsList as HTMLElement);

    expect(options.getByText(SortType.Popular)).toBeInTheDocument();
    expect(options.getByText(SortType.PriceLowToHigh)).toBeInTheDocument();
    expect(options.getByText(SortType.PriceHighToLow)).toBeInTheDocument();
    expect(options.getByText(SortType.TopRated)).toBeInTheDocument();
  });

  it('marks the active sort option', () => {
    renderSortingOptions(SortType.PriceLowToHigh);

    const optionsList = document.querySelector('.places__options');
    expect(optionsList).not.toBeNull();

    const activeOption = within(optionsList as HTMLElement)
      .getByText(SortType.PriceLowToHigh);

    expect(activeOption).toHaveClass('places__option--active');
  });

  it('opens and closes the options list on click', () => {
    renderSortingOptions();

    const sortingButton = screen.getByRole('button');

    expect(sortingButton).toHaveAttribute('aria-expanded', 'false');

    fireEvent.click(sortingButton);
    expect(sortingButton).toHaveAttribute('aria-expanded', 'true');

    fireEvent.click(sortingButton);
    expect(sortingButton).toHaveAttribute('aria-expanded', 'false');
  });

  it('changes sort type when an option is clicked', () => {
    renderSortingOptions();

    const optionsList = document.querySelector('.places__options');
    expect(optionsList).not.toBeNull();

    fireEvent.click(screen.getByRole('button'));
    fireEvent.click(
      within(optionsList as HTMLElement).getByText(SortType.PriceLowToHigh),
    );

    expect(mockOnSortTypeChange).toHaveBeenCalledWith(
      SortType.PriceLowToHigh,
    );
  });

  it('closes the options list after selecting a sort type', () => {
    renderSortingOptions();

    const sortingButton = screen.getByRole('button');
    const optionsList = document.querySelector('.places__options');

    expect(optionsList).not.toBeNull();

    fireEvent.click(sortingButton);
    fireEvent.click(
      within(optionsList as HTMLElement).getByText(SortType.TopRated),
    );

    expect(sortingButton).toHaveAttribute('aria-expanded', 'false');
  });

  it('opens the options list when Enter is pressed', () => {
    renderSortingOptions();

    const sortingButton = screen.getByRole('button');

    fireEvent.keyDown(sortingButton, { key: 'Enter' });

    expect(sortingButton).toHaveAttribute('aria-expanded', 'true');
  });

  it('opens the options list when Space is pressed', () => {
    renderSortingOptions();

    const sortingButton = screen.getByRole('button');

    fireEvent.keyDown(sortingButton, { key: ' ' });

    expect(sortingButton).toHaveAttribute('aria-expanded', 'true');
  });

  it('changes sort type when Enter is pressed on an option', () => {
    renderSortingOptions();

    const optionsList = document.querySelector('.places__options');
    expect(optionsList).not.toBeNull();

    fireEvent.click(screen.getByRole('button'));

    const option = within(optionsList as HTMLElement)
      .getByText(SortType.TopRated);

    fireEvent.keyDown(option, { key: 'Enter' });

    expect(mockOnSortTypeChange).toHaveBeenCalledWith(SortType.TopRated);
  });

  it('does not change sort type when an unrelated key is pressed', () => {
    renderSortingOptions();

    const sortingButton = screen.getByRole('button');

    fireEvent.keyDown(sortingButton, { key: 'Escape' });

    expect(sortingButton).toHaveAttribute('aria-expanded', 'false');
    expect(mockOnSortTypeChange).not.toHaveBeenCalled();
  });
});
