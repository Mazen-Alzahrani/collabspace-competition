import { http as mswHttp, HttpResponse } from 'msw';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { z } from 'zod';
import { configureHttp, http } from '@/shared/api/http';
import { createQueryClient } from '@/shared/lib/query-client';
import { server } from '@/test/msw/server';
import { API } from '../test-fixtures';
import { connectSessionToHttp } from './http-session';
import { authSession } from './session';

describe('connectSessionToHttp', () => {
  beforeEach(() => {
    authSession.resetForTests();
  });

  afterEach(() => {
    configureHttp({ getToken: () => null, onUnauthorized: () => undefined });
  });

  it('sends the saved token with API requests', async () => {
    let authHeader: string | null = null;
    server.use(
      mswHttp.get(`${API}/ping`, ({ request }) => {
        authHeader = request.headers.get('Authorization');
        return HttpResponse.json({ success: true, message: 'ok', data: null });
      }),
    );
    connectSessionToHttp(createQueryClient(), vi.fn<() => void>());
    authSession.save('abc', false);

    await http.get('/ping', z.null());

    expect(authHeader).toBe('Bearer abc');
  });

  it('ends the session and clears cached data on 401', async () => {
    server.use(
      mswHttp.get(`${API}/ping`, () =>
        HttpResponse.json({ message: 'Unauthenticated.' }, { status: 401 }),
      ),
    );
    const queryClient = createQueryClient();
    queryClient.setQueryData(['projects'], ['secret project']);
    const onExpired = vi.fn<() => void>();
    connectSessionToHttp(queryClient, onExpired);
    authSession.save('expired', true);

    await expect(http.get('/ping', z.null())).rejects.toMatchObject({ status: 401 });

    expect(authSession.hasToken()).toBe(false);
    expect(queryClient.getQueryData(['projects'])).toBeUndefined();
    expect(onExpired).toHaveBeenCalledOnce();
  });

  it('does nothing on 401 when nobody is signed in', async () => {
    server.use(
      mswHttp.get(`${API}/ping`, () =>
        HttpResponse.json({ message: 'Unauthenticated.' }, { status: 401 }),
      ),
    );
    const onExpired = vi.fn<() => void>();
    connectSessionToHttp(createQueryClient(), onExpired);

    await expect(http.get('/ping', z.null())).rejects.toMatchObject({ status: 401 });

    expect(onExpired).not.toHaveBeenCalled();
  });
});
