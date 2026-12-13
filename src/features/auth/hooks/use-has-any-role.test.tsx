import { renderHook, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import type { ReactNode } from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { describe, expect, it } from 'vitest';
import { createQueryClient } from '@/shared/lib/query-client';
import { server } from '@/test/msw/server';
import { API, userDto } from '../test-fixtures';
import { useHasAnyRole } from './use-has-any-role';

function setup(roles: string[] | undefined) {
  server.use(
    http.get(`${API}/auth/me`, () =>
      HttpResponse.json({
        success: true,
        message: 'ok',
        data: {
          user: { ...userDto, ...(roles && { roles }) },
          stats: { completed_tasks: 0, total_tasks: 0, hours_worked: 0 },
        },
      }),
    ),
  );
  const client = createQueryClient();
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  return renderHook(() => useHasAnyRole(['Administrator', 'Project Manager']), { wrapper });
}

describe('useHasAnyRole', () => {
  it('is false until the user loads, then true for a matching role', async () => {
    const { result } = setup(['Project Manager']);
    expect(result.current).toBe(false);
    await waitFor(() => expect(result.current).toBe(true));
  });

  it('is false for other roles and when the API sends no roles', async () => {
    const other = setup(['Team Member']);
    const none = setup(undefined);
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(other.result.current).toBe(false);
    expect(none.result.current).toBe(false);
  });
});
