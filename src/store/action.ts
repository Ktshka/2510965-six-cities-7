import { createAction, createAsyncThunk } from '@reduxjs/toolkit';
import type { AxiosInstance } from 'axios';
import type { City, Offer } from '../types/offer';
import type { AuthInfo, LoginData } from '../types/auth-info';
import { saveToken } from '../services/token';

type ThunkExtra = {
  extra: AxiosInstance;
};

export const changeCity = createAction<City>('city/change');

export const fillOffers = createAction<Offer[]>('offers/fill');

export const fetchOffers = createAsyncThunk<
  Offer[],
  undefined,
  ThunkExtra
>(
  'offers/fetch',
  async (_arg, { extra: api }) => {
    const { data } = await api.get<Offer[]>('/offers');
    return data;
  },
);

export const checkAuth = createAsyncThunk<
  AuthInfo,
  undefined,
  ThunkExtra
>(
  'user/checkAuth',
  async (_arg, { extra: api }) => {
    const { data } = await api.get<AuthInfo>('/login');
    return data;
  },
);

export const login = createAsyncThunk<
  AuthInfo,
  LoginData,
  ThunkExtra
>(
  'user/login',
  async ({ email, password }, { extra: api }) => {
    const { data } = await api.post<AuthInfo>('/login', {
      email,
      password,
    });

    saveToken(data.token);
    return data;
  },
);

export const logout = createAction('user/logout');
