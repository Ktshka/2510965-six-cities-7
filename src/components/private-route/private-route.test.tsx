import { render, screen, cleanup } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { configureStore } from '@reduxjs/toolkit';
import { Provider } from 'react-redux';
import { MemoryRouter, Route, Routes } from 'react-router-dom';

import PrivateRoute from './private-route';
import { reducer } from '../../store/reducer';
import { AuthorizationStatus } from '../../const';
import { checkAuth } from '../../store/action';
import type { AuthInfo } from '../../types/auth-info';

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

const renderPrivateRoute = (status: AuthorizationStatus) => {
  const testStore = createTestStore(status);

  return render(
    <Provider store={testStore}>
      <MemoryRouter initialEntries={['/favorites']}>
        <Routes>
          <Route
            path="/favorites"
            element={
              <PrivateRoute>
                <div>Private content</div>
              </PrivateRoute>
            }
          />
          <Route
            path="/login"
            element={<div>Login page</div>}
          />
        </Routes>
      </MemoryRouter>
    </Provider>,
  );
};

afterEach(() => {
  cleanup();
});

describe('Component: PrivateRoute', () => {
  it('renders children for authorized user', () => {
    renderPrivateRoute(AuthorizationStatus.Auth);

    expect(screen.getByText('Private content')).toBeInTheDocument();
    expect(screen.queryByText('Login page')).not.toBeInTheDocument();
  });

  it('redirects unauthorized user to login page', () => {
    renderPrivateRoute(AuthorizationStatus.NoAuth);

    expect(screen.getByText('Login page')).toBeInTheDocument();
    expect(screen.queryByText('Private content')).not.toBeInTheDocument();
  });

  it('does not render content while authorization status is unknown', () => {
    renderPrivateRoute(AuthorizationStatus.Unknown);

    expect(screen.queryByText('Private content')).not.toBeInTheDocument();
    expect(screen.queryByText('Login page')).not.toBeInTheDocument();
  });
});
