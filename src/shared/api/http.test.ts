import { http as mswHttp, HttpResponse } from 'msw';
import { describe, expect, it, vi } from 'vitest';
import { z } from 'zod';
import { server } from '@/test/msw/server';
import { ApiError } from './api-error';
import { logger } from '@/shared/lib/logger';
import { configureHttp, http } from './http';

const API = 'http://localhost/api/v1';
const userSchema = z.object({ id: z.number(), name: z.string() });

describe('http client', () => {
  it('unwraps the { success, message, data } envelope and validates data', async () => {
    server.use(
      mswHttp.get(`${API}/me`, () =>
        HttpResponse.json({ success: true, message: 'ok', data: { id: 1, name: 'Mazen' } }),
      ),
    );
    await expect(http.get('/me', userSchema)).resolves.toEqual({ id: 1, name: 'Mazen' });
  });

  it('accepts success responses that omit the message field (GET /dashboard)', async () => {
    server.use(
      mswHttp.get(`${API}/dashboard`, () =>
        HttpResponse.json({ success: true, data: { id: 1, name: 'Mazen' } }),
      ),
    );
    await expect(http.get('/dashboard', userSchema)).resolves.toEqual({ id: 1, name: 'Mazen' });
  });

  it('sends the Bearer token when one is configured', async () => {
    let authHeader: string | null = null;
    server.use(
      mswHttp.get(`${API}/me`, ({ request }) => {
        authHeader = request.headers.get('Authorization');
        return HttpResponse.json({ success: true, message: 'ok', data: { id: 1, name: 'A' } });
      }),
    );
    configureHttp({ getToken: () => 'abc123' });
    await http.get('/me', userSchema);
    expect(authHeader).toBe('Bearer abc123');
    configureHttp({ getToken: () => null });
  });

  it('maps 422 responses to ApiError with field errors', async () => {
    server.use(
      mswHttp.post(`${API}/auth/login`, () =>
        HttpResponse.json(
          { message: 'Validation error', errors: { email: ['The email field is required.'] } },
          { status: 422 },
        ),
      ),
    );
    const error = await http
      .post('/auth/login', z.unknown(), { body: {} })
      .catch((e: unknown) => e);
    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({
      status: 422,
      message: 'Validation error',
      fieldErrors: { email: ['The email field is required.'] },
    });
  });

  it('calls onUnauthorized on 401', async () => {
    const onUnauthorized = vi.fn<() => void>();
    configureHttp({ onUnauthorized });
    server.use(
      mswHttp.get(`${API}/me`, () =>
        HttpResponse.json({ message: 'Unauthenticated.' }, { status: 401 }),
      ),
    );
    await expect(http.get('/me', userSchema)).rejects.toMatchObject({ status: 401 });
    expect(onUnauthorized).toHaveBeenCalledOnce();
    configureHttp({ onUnauthorized: () => undefined });
  });

  it('turns network failures into ApiError(status 0)', async () => {
    server.use(mswHttp.get(`${API}/me`, () => HttpResponse.error()));
    await expect(http.get('/me', userSchema)).rejects.toMatchObject({ status: 0 });
  });

  it('rejects responses that do not match the expected schema', async () => {
    const logError = vi.spyOn(logger, 'error').mockImplementation(() => undefined);
    server.use(
      mswHttp.get(`${API}/me`, () =>
        HttpResponse.json({ success: true, message: 'ok', data: { id: 'not-a-number' } }),
      ),
    );
    await expect(http.get('/me', userSchema)).rejects.toMatchObject({
      message: 'Unexpected response from server',
    });
    expect(logError).toHaveBeenCalledOnce();
  });
  describe('download', () => {
    it('returns the body as a Blob and sends the Bearer token', async () => {
      let authHeader: string | null = null;
      server.use(
        mswHttp.get(`${API}/files/7/download`, ({ request }) => {
          authHeader = request.headers.get('Authorization');
          return new HttpResponse('hello', {
            headers: { 'Content-Type': 'application/octet-stream' },
          });
        }),
      );
      configureHttp({ getToken: () => 'abc123' });
      const blob = await http.download('/files/7/download');
      configureHttp({ getToken: () => null });
      expect(authHeader).toBe('Bearer abc123');
      await expect(blob.text()).resolves.toBe('hello');
    });

    it('maps an error status to ApiError with the server message', async () => {
      server.use(
        mswHttp.get(`${API}/files/9/download`, () =>
          HttpResponse.json({ success: false, message: 'File not found.' }, { status: 404 }),
        ),
      );
      const error = await http.download('/files/9/download').catch((e: unknown) => e);
      expect(error).toBeInstanceOf(ApiError);
      expect(error).toMatchObject({ status: 404, message: 'File not found.' });
    });
  });
});
