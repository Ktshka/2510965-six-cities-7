import { renderHook, act } from '@testing-library/react';
import type { PropsWithChildren } from 'react';
import { Provider } from 'react-redux';
import { describe, expect, it } from 'vitest';

import { DEFAULT_CITY } from '../const';
import type { City } from '../types/offer';
import { store } from '../store';
import { changeCity } from '../store/action';

import { useAppDispatch, useAppSelector } from './index';

const wrapper = ({ children }: PropsWithChildren) => (
  <Provider store={store}>{children}</Provider>
);

const mockCity: City = {
  name: 'Paris',
  location: {
    latitude: 48.8566,
    longitude: 2.3522,
    zoom: 12,
  },
};

describe('Hooks: useAppDispatch and useAppSelector', () => {
  it('returns Redux dispatch function', () => {
    const { result } = renderHook(() => useAppDispatch(), { wrapper });

    expect(result.current).toBe(store.dispatch);
  });

  it('returns the selected value from Redux state', () => {
    const { result } = renderHook(
      () => useAppSelector((state) => state.offers.city),
      { wrapper },
    );

    expect(result.current).toEqual(DEFAULT_CITY);
  });

  it('updates selected value after dispatching an action', () => {
    const { result } = renderHook(
      () => ({
        dispatch: useAppDispatch(),
        city: useAppSelector((state) => state.offers.city),
      }),
      { wrapper },
    );

    act(() => {
      result.current.dispatch(changeCity(mockCity));
    });

    expect(result.current.city).toEqual(mockCity);

    act(() => {
      result.current.dispatch(changeCity(DEFAULT_CITY));
    });

    expect(result.current.city).toEqual(DEFAULT_CITY);
  });
});
