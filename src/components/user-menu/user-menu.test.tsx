import { configureStore } from '@reduxjs/toolkit';
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { AuthorizationStatus } from '../../const';
import { getToken, saveToken } from '../../services/token';
import { checkAuth } from '../../store/action';
import { reducer } from '../../store/reducer';
import type { AuthInfo } from '../../types/auth-info';

import UserMenu from './user-menu';

const mockUser: AuthInfo = {
  email: 'test@example.com',
  token: 'test-token',
};

const createApi = () => ({
  delete: vi.fn().mockResolvedValue({}),
});

const createStore = (api: ReturnType<typeof createApi>) =>
  configureStore({
    reducer,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({
        thunk: {
          extraArgument: api,
        },
      }),
  });

describe('Component: UserMenu', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  it('shows the profile link for an unauthorized user', () => {
    const api = createApi();
    const store = createStore(api);

    store.dispatch(
      checkAuth.rejected(
        new Error('Unauthorized'),
        'request-id',
        undefined,
      ),
    );

    render(
      <Provider store={store}>
        <MemoryRouter>
          <ul>
            <UserMenu />
          </ul>
        </MemoryRouter>
      </Provider>,
    );

    const profileLink = screen.getByRole('link', { name: 'Sign in' });

    expect(profileLink).toHaveAttribute('href', '/login');
    expect(profileLink).toHaveClass('header__nav-link--profile');
  });

  it('logs the user out and clears the local token', async () => {
    saveToken('test-token');

    const api = createApi();
    const store = createStore(api);
    store.dispatch(
      checkAuth.fulfilled(mockUser, 'request-id', undefined),
    );

    render(
      <Provider store={store}>
        <MemoryRouter>
          <ul>
            <UserMenu />
          </ul>
        </MemoryRouter>
      </Provider>,
    );

    expect(screen.getByText(mockUser.email)).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', { name: 'Sign out' }),
    );

    await waitFor(() => {
      expect(
        screen.getByRole('link', { name: 'Sign in' }),
      ).toBeInTheDocument();
    });

    expect(store.getState().user.authorizationStatus).toBe(
      AuthorizationStatus.NoAuth,
    );
    expect(getToken()).toBe('');
    expect(api.delete).toHaveBeenCalledWith('/logout', {
      headers: { 'X-Token': 'test-token' },
    });
  });
});
