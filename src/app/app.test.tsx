
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';

import { AuthorizationStatus } from '../const';
import { reducer } from '../store/reducer';
import { checkAuth } from '../store/action';
import type { AuthInfo } from '../types/auth-info';

import App from './app';

vi.mock('../pages/main-page/main-page', () => ({
  default: () => <div>Main page</div>,
}));

vi.mock('../pages/login-page/login-page', () => ({
  default: () => <div>Login page</div>,
}));

vi.mock('../pages/favorites-page/favorites-page', () => ({
  default: () => <div>Favorites page</div>,
}));

vi.mock('../pages/offer-page/offer-page', () => ({
  default: () => <div>Offer page</div>,
}));

vi.mock('../pages/not-found-page/not-found-page', () => ({
  default: () => <div>Not found page</div>,
}));

const mockUser: AuthInfo = {
  email: 'test@example.com',
  token: 'test-token',
};

const createTestStore = (status: AuthorizationStatus) => {
  const testStore = configureStore({ reducer });

  if (status === AuthorizationStatus.Auth) {
    testStore.dispatch(
      checkAuth.fulfilled(mockUser, 'request-id', undefined),
    );
  }

  if (status === AuthorizationStatus.NoAuth) {
    testStore.dispatch(
      checkAuth.rejected(
        new Error('Unauthorized'),
        'request-id',
        undefined,
      ),
    );
  }

  return testStore;
};

const renderApp = (
  path: string,
  status: AuthorizationStatus = AuthorizationStatus.Unknown,
) => {
  window.history.replaceState({}, '', path);

  return render(
    <Provider store={createTestStore(status)}>
      <App />
    </Provider>,
  );
};

afterEach(() => {
  cleanup();
  window.history.replaceState({}, '', '/');
});

describe('Application routing', () => {
  it('renders the main page', () => {
    renderApp('/');
    expect(screen.getByText('Main page')).toBeInTheDocument();
  });

  it('renders the login page', () => {
    renderApp('/login');
    expect(screen.getByText('Login page')).toBeInTheDocument();
  });

  it('renders the offer page', () => {
    renderApp('/offer/offer-1');
    expect(screen.getByText('Offer page')).toBeInTheDocument();
  });

  it('renders favorites for authorized user', () => {
    renderApp('/favorites', AuthorizationStatus.Auth);
    expect(screen.getByText('Favorites page')).toBeInTheDocument();
  });

  it('redirects unauthorized user to login', () => {
    renderApp('/favorites', AuthorizationStatus.NoAuth);

    expect(screen.getByText('Login page')).toBeInTheDocument();
    expect(window.location.pathname).toBe('/login');
  });

  it('renders not found page for unknown route', () => {
    renderApp('/unknown-route');
    expect(screen.getByText('Not found page')).toBeInTheDocument();
  });
});
