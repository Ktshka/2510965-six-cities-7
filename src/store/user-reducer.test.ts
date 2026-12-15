
import { describe, expect, it } from 'vitest';

import { AuthorizationStatus } from '../const';
import type { AuthInfo } from '../types/auth-info';

import {
  checkAuth,
  login,
  logout,
} from './action';
import { userReducer } from './user-reducer';

const mockUser: AuthInfo = {
  email: 'test@example.com',
  token: 'test-token',
};

const mockLoginData = {
  email: 'test@example.com',
  password: 'password123',
};

describe('User reducer', () => {
  it('returns the initial state', () => {
    expect(userReducer(undefined, { type: 'UNKNOWN_ACTION' })).toEqual({
      authorizationStatus: AuthorizationStatus.Unknown,
      user: null,
    });
  });

  it('sets authorization status and user when checkAuth succeeds', () => {
    const state = userReducer(
      undefined,
      checkAuth.fulfilled(mockUser, 'request-id', undefined),
    );

    expect(state.authorizationStatus).toBe(AuthorizationStatus.Auth);
    expect(state.user).toEqual(mockUser);
  });

  it('sets unauthorized status when checkAuth fails', () => {
    const state = userReducer(
      undefined,
      checkAuth.rejected(
        new Error('Request failed'),
        'request-id',
        undefined,
      ),
    );

    expect(state.authorizationStatus).toBe(AuthorizationStatus.NoAuth);
    expect(state.user).toBeNull();
  });

  it('sets authorization status and user when login succeeds', () => {
    const state = userReducer(
      undefined,
      login.fulfilled(mockUser, 'request-id', mockLoginData),
    );

    expect(state.authorizationStatus).toBe(AuthorizationStatus.Auth);
    expect(state.user).toEqual(mockUser);
  });

  it('sets unauthorized status when login fails', () => {
    const state = userReducer(
      undefined,
      login.rejected(
        new Error('Request failed'),
        'request-id',
        mockLoginData,
      ),
    );

    expect(state.authorizationStatus).toBe(AuthorizationStatus.NoAuth);
    expect(state.user).toBeNull();
  });

  it('logs out the user', () => {
    const state = userReducer(
      {
        authorizationStatus: AuthorizationStatus.Auth,
        user: mockUser,
      },
      logout(),
    );

    expect(state.authorizationStatus).toBe(AuthorizationStatus.NoAuth);
    expect(state.user).toBeNull();
  });
});
