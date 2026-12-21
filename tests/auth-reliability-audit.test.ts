import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createHmac } from 'node:crypto';

// Stub Next.js server-only marker and UI-only modules so real route handlers
// and accountRequest can be exercised directly in Vitest's node environment.
vi.mock('server-only', () => ({}));
vi.mock('next/navigation', () => ({ usePathname: () => '/app/today' }));
vi.mock('@/components/ui/BrandLoader', () => ({ BrandLoader: () => null }));
vi.mock('@/components/account/AccountForm', () => ({ AccountForm: () => null }));
vi.mock('@/components/account/RecoveryExport', () => ({ RecoveryExport: () => null }));

const mockCreateServerSideClient = vi.fn();
vi.mock('@/lib/supabase/server', () => ({
  createServerSideClient: () => mockCreateServerSideClient(),
}));

import { GET as getAccount } from '@/app/api/account/route';
import { POST as postAccountAction } from '@/app/api/account/[action]/route';
import {
  accountsConfigured,
  callAccountGateway,
  currentAccount,
  validAccountOrigin,
} from '@/lib/account/server';
import { accountRequest } from '@/components/account/AccountProvider';
import {
  exportRecoveryBackup,
  readRecoveryIdentity,
  RECOVERY_SESSION_KEY,
} from '@/lib/db/backup-tools';

const ENV_KEYS = [
  'NEXT_PUBLIC_SUPABASE_URL',
  'NEXT_PUBLIC_SUPABASE_ANON_KEY',
  'GRADIENT_ACCOUNT_GATEWAY_KEY',
  'GRADIENT_ACCOUNT_ENDPOINT',
] as const;

const TEST_ORIGIN = 'http://localhost:3100';
const TEST_GATEWAY_KEY = 'test-gateway-key-not-a-real-secret';
const TEST_ENDPOINT = 'https://accounts-gateway.example.test/gradient-accounts';

const sampleRow = {
  user_id: 'user-123',
  username: 'alice_01',
  has_password: true,
  semester: '2-2',
  daily_minutes: 90,
};

const sampleProfile = {
  user_id: 'local_user',
  alias: 'alice_01',
  academic_semester: '2-2',
  target_role: 'Backend Engineer',
  preferred_daily_minutes: 90,
  preferred_mode: 'normal',
  theme: 'light',
  onboarding_status: 'completed',
  active_day_index: 2,
};

function configureEnv() {
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'https://project.example.test');
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY', 'test-anon-key');
  vi.stubEnv('GRADIENT_ACCOUNT_GATEWAY_KEY', TEST_GATEWAY_KEY);
  vi.stubEnv('GRADIENT_ACCOUNT_ENDPOINT', TEST_ENDPOINT);
}

function clearEnv() {
  for (const key of ENV_KEYS) {
    vi.stubEnv(key, '');
  }
}

function makeSupabaseClient(overrides: {
  getUser?: () => Promise<unknown>;
  getSession?: () => Promise<unknown>;
  setSession?: (session: unknown) => Promise<unknown>;
  signOut?: (opts?: unknown) => Promise<unknown>;
  single?: () => Promise<unknown>;
} = {}) {
  return {
    auth: {
      getUser: overrides.getUser ?? vi.fn(async () => ({ data: { user: { id: 'user-123' } }, error: null })),
      getSession:
        overrides.getSession ??
        vi.fn(async () => ({ data: { session: { access_token: 'test-access-token' } }, error: null })),
      setSession: overrides.setSession ?? vi.fn(async () => ({ error: null })),
      signOut: overrides.signOut ?? vi.fn(async () => ({ error: null })),
    },
    from: vi.fn(() => ({
      select: vi.fn(() => ({
        eq: vi.fn(() => ({
          single: overrides.single ?? vi.fn(async () => ({ data: sampleRow, error: null })),
        })),
      })),
    })),
  };
}

function makeRequest(
  action: string,
  options: {
    origin?: string | null;
    secFetchSite?: string;
    body?: string;
    headers?: Record<string, string>;
  } = {},
) {
  const headers = new Headers(options.headers);
  if (options.origin !== null) {
    headers.set('origin', options.origin ?? TEST_ORIGIN);
  }
  if (options.secFetchSite) {
    headers.set('sec-fetch-site', options.secFetchSite);
  }
  if (!headers.has('content-type')) {
    headers.set('content-type', 'application/json');
  }
  return new Request(`${TEST_ORIGIN}/api/account/${action}`, {
    method: 'POST',
    headers,
    body: options.body ?? '{}',
  });
}

function makeMemoryStorage(
  initial: Record<string, string>,
  options: {
    throwOnSet?: Error;
    throwOnGet?: Error;
    throwOnKey?: Error;
  } = {},
): Storage & { writes: number; removes: number; snapshot: () => Record<string, string> } {
  const data: Record<string, string> = { ...initial };
  let writes = 0;
  let removes = 0;
  return {
    get length() {
      return Object.keys(data).length;
    },
    key(index: number) {
      if (options.throwOnKey) throw options.throwOnKey;
      return Object.keys(data)[index] ?? null;
    },
    getItem(key: string) {
      if (options.throwOnGet) throw options.throwOnGet;
      return Object.prototype.hasOwnProperty.call(data, key) ? data[key] : null;
    },
    setItem(key: string, value: string) {
      writes += 1;
      if (options.throwOnSet) throw options.throwOnSet;
      data[key] = value;
    },
    removeItem(key: string) {
      removes += 1;
      delete data[key];
    },
    clear() {
      for (const k of Object.keys(data)) delete data[k];
    },
    get writes() {
      return writes;
    },
    get removes() {
      return removes;
    },
    snapshot() {
      return { ...data };
    },
  };
}

beforeEach(() => {
  clearEnv();
  mockCreateServerSideClient.mockReset();
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe('GET /api/account and currentAccount()', () => {
  it('returns configured=false and null account when Supabase/gateway env vars are absent', async () => {
    expect(accountsConfigured()).toBe(false);
    const res = await getAccount();
    expect(res.status).toBe(200);
    expect(res.headers.get('cache-control')).toBe('no-store');
    expect(await res.json()).toEqual({ configured: false, account: null });
    expect(mockCreateServerSideClient).not.toHaveBeenCalled();
  });

  it('requires all four env vars to treat accounts as configured', async () => {
    for (const missing of ENV_KEYS) {
      configureEnv();
      vi.stubEnv(missing, '');
      expect(accountsConfigured()).toBe(false);
      expect(await currentAccount()).toBeNull();
    }
  });

  it.each([
    ['AuthSessionMissingError', { name: 'AuthSessionMissingError', status: 400 }],
    ['expired/invalid JWT 401', { name: 'AuthApiError', status: 401 }],
    ['forbidden 403', { name: 'AuthApiError', status: 403 }],
  ])('treats %s as signed out (200 account=null, not 503)', async (_label, authError) => {
    configureEnv();
    mockCreateServerSideClient.mockResolvedValue(
      makeSupabaseClient({
        getUser: vi.fn(async () => ({ data: { user: null }, error: authError })),
      }),
    );

    const res = await getAccount();
    expect(res.status).toBe(200);
    expect(res.headers.get('cache-control')).toBe('no-store');
    expect(await res.json()).toEqual({ configured: true, account: null });
  });

  it.each([
    ['AuthRetryableFetchError', { name: 'AuthRetryableFetchError', status: 0 }],
    ['undefined status', { name: 'AuthError', status: undefined }],
    ['server 500', { name: 'AuthApiError', status: 500 }],
    ['server 503', { name: 'AuthApiError', status: 503 }],
    ['rate limit 429', { name: 'AuthApiError', status: 429 }],
  ])('treats %s as transient failure (503, never null)', async (_label, authError) => {
    configureEnv();
    mockCreateServerSideClient.mockResolvedValue(
      makeSupabaseClient({
        getUser: vi.fn(async () => ({ data: { user: null }, error: authError })),
      }),
    );

    const res = await getAccount();
    expect(res.status).toBe(503);
    expect(res.headers.get('cache-control')).toBe('no-store');
    expect(await res.json()).toEqual({
      error: 'Your account could not be loaded. Please try again.',
    });
  });

  it('characterizes status=0 with non-retryable name returning null (edge case)', async () => {
    configureEnv();
    mockCreateServerSideClient.mockResolvedValue(
      makeSupabaseClient({
        getUser: vi.fn(async () => ({
          data: { user: null },
          error: { name: 'AuthUnknownError', status: 0 },
        })),
      }),
    );
    expect(await currentAccount()).toBeNull();
  });

  it('fails closed with 503 if gradient_accounts row query errors for an authenticated user', async () => {
    configureEnv();
    mockCreateServerSideClient.mockResolvedValue(
      makeSupabaseClient({
        single: vi.fn(async () => ({ data: null, error: { code: 'PGRST116', message: 'not found' } })),
      }),
    );
    const res = await getAccount();
    expect(res.status).toBe(503);
  });

  it('returns the mapped StudyAccount when session and profile row are valid', async () => {
    configureEnv();
    mockCreateServerSideClient.mockResolvedValue(makeSupabaseClient());
    const res = await getAccount();
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({
      configured: true,
      account: {
        id: 'user-123',
        username: 'alice_01',
        hasPassword: true,
        semester: '2-2',
        minutes: 90,
      },
    });
  });
});

describe('POST /api/account/[action], validAccountOrigin, and callAccountGateway', () => {
  it('rejects missing Origin, mismatched Origin, and Sec-Fetch-Site: cross-site with 403', async () => {
    configureEnv();
    for (const req of [
      makeRequest('signin', { origin: null }),
      makeRequest('signin', { origin: 'https://attacker.example' }),
      makeRequest('signin', { origin: TEST_ORIGIN, secFetchSite: 'cross-site' }),
    ]) {
      expect(validAccountOrigin(req)).toBe(false);
      const res = await postAccountAction(req, { params: Promise.resolve({ action: 'signin' }) });
      expect(res.status).toBe(403);
      expect(await res.json()).toEqual({ error: 'Please submit this form from Gradient.' });
    }
  });

  it('returns 404 for unknown action even in unconfigured guest mode', async () => {
    const res = await postAccountAction(makeRequest('unknown'), {
      params: Promise.resolve({ action: 'unknown' }),
    });
    expect(res.status).toBe(404);
    expect(await res.json()).toEqual({ error: 'Not found.' });
  });

  it('returns 404 for unknown action when configured', async () => {
    configureEnv();
    const res = await postAccountAction(makeRequest('unknown'), {
      params: Promise.resolve({ action: 'unknown' }),
    });
    expect(res.status).toBe(404);
  });

  it('returns 413 for oversized payloads (>4096 UTF-8 bytes)', async () => {
    configureEnv();
    mockCreateServerSideClient.mockResolvedValue(makeSupabaseClient());
    const asciiRes = await postAccountAction(
      makeRequest('signin', { body: 'x'.repeat(4097) }),
      { params: Promise.resolve({ action: 'signin' }) },
    );
    expect(asciiRes.status).toBe(413);

    const utf8Res = await postAccountAction(
      makeRequest('signin', { body: JSON.stringify({ username: 'alice_01', password: 'é'.repeat(2050) }) }),
      { params: Promise.resolve({ action: 'signin' }) },
    );
    expect(utf8Res.status).toBe(413);
  });

  it('returns 400 for malformed JSON, null, array, or primitive payloads', async () => {
    configureEnv();
    mockCreateServerSideClient.mockResolvedValue(makeSupabaseClient());

    for (const [action, body] of [
      ['signin', '{not-json'],
      ['password', 'null'],
      ['password', '[]'],
      ['signin', '"hello"'],
    ] as const) {
      const res = await postAccountAction(
        makeRequest(action, { body }),
        { params: Promise.resolve({ action }) },
      );
      expect(res.status).toBe(400);
      expect(await res.json()).toEqual({ error: 'Invalid request payload.' });
    }
  });

  it.each([
    ['AuthRetryableFetchError', { name: 'AuthRetryableFetchError', status: 503 }],
    ['undefined status', { name: 'AuthError', status: undefined }],
    ['server 500', { name: 'AuthApiError', status: 500 }],
    ['rate limit 429', { name: 'AuthApiError', status: 429 }],
  ])('returns 503 for transient getUser() failure (%s) on password update', async (_label, authError) => {
    configureEnv();
    mockCreateServerSideClient.mockResolvedValue(
      makeSupabaseClient({
        getUser: vi.fn(async () => ({
          data: { user: null },
          error: authError,
        })),
      }),
    );

    const res = await postAccountAction(
      makeRequest('password', { body: JSON.stringify({ password: 'strong-passphrase-123' }) }),
      { params: Promise.resolve({ action: 'password' }) },
    );
    expect(res.status).toBe(503);
    expect(await res.json()).toEqual({
      error: 'Could not reach the account service. Please try again.',
    });
  });

  it('returns 401 for non-transient auth failure on password update', async () => {
    configureEnv();
    mockCreateServerSideClient.mockResolvedValue(
      makeSupabaseClient({
        getUser: vi.fn(async () => ({
          data: { user: null },
          error: { name: 'AuthApiError', status: 401 },
        })),
      }),
    );

    const res = await postAccountAction(
      makeRequest('password', { body: JSON.stringify({ password: 'strong-passphrase-123' }) }),
      { params: Promise.resolve({ action: 'password' }) },
    );
    expect(res.status).toBe(401);
    expect(await res.json()).toEqual({ error: 'Please sign in again.' });
  });

  it('handles signout locally and propagates signout error as 503', async () => {
    configureEnv();
    const okSignOut = vi.fn(async () => ({ error: null }));
    mockCreateServerSideClient.mockResolvedValueOnce(makeSupabaseClient({ signOut: okSignOut }));
    const okRes = await postAccountAction(makeRequest('signout'), {
      params: Promise.resolve({ action: 'signout' }),
    });
    expect(okSignOut).toHaveBeenCalledWith({ scope: 'local' });
    expect(okRes.status).toBe(200);
    expect(await okRes.json()).toEqual({ success: true });

    mockCreateServerSideClient.mockResolvedValueOnce(
      makeSupabaseClient({ signOut: vi.fn(async () => ({ error: new Error('boom') })) }),
    );
    const failRes = await postAccountAction(makeRequest('signout'), {
      params: Promise.resolve({ action: 'signout' }),
    });
    expect(failRes.status).toBe(503);
  });

  it('strips gateway session tokens from browser response and calls setSession', async () => {
    configureEnv();
    const setSession = vi.fn(async () => ({ error: null }));
    mockCreateServerSideClient.mockResolvedValue(makeSupabaseClient({ setSession }));
    const mockFetch = vi.fn(async () =>
      new Response(
        JSON.stringify({
          account: {
            id: 'user-123',
            username: 'alice_01',
            hasPassword: true,
            semester: '2-2',
            minutes: 90,
          },
          session: {
            access_token: 'secret-access-token',
            refresh_token: 'secret-refresh-token',
          },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ),
    );
    vi.stubGlobal('fetch', mockFetch);

    const res = await postAccountAction(
      makeRequest('signin', {
        body: JSON.stringify({ username: 'Alice_01', password: 'valid-password-123' }),
        headers: { 'x-real-ip': '203.0.113.7' },
      }),
      { params: Promise.resolve({ action: 'signin' }) },
    );

    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body).toEqual({
      account: {
        id: 'user-123',
        username: 'alice_01',
        hasPassword: true,
        semester: '2-2',
        minutes: 90,
      },
    });
    expect(JSON.stringify(body)).not.toContain('secret-access-token');
    expect(JSON.stringify(body)).not.toContain('secret-refresh-token');
    expect(setSession).toHaveBeenCalledWith({
      access_token: 'secret-access-token',
      refresh_token: 'secret-refresh-token',
    });

    const [, init] = mockFetch.mock.calls[0] as unknown as [string, RequestInit];
    const headers = init.headers as Record<string, string>;
    expect(headers['x-gradient-gateway-key']).toBe(TEST_GATEWAY_KEY);
    expect(headers['x-gradient-client-key']).toBe(
      createHmac('sha256', TEST_GATEWAY_KEY).update('203.0.113.7').digest('hex'),
    );
    expect(init.cache).toBe('no-store');
    expect(init.signal).toBeInstanceOf(AbortSignal);
  });

  it('forwards 429/401 gateway statuses and returns 503 on non-JSON or aborted gateway calls', async () => {
    configureEnv();
    mockCreateServerSideClient.mockResolvedValue(makeSupabaseClient());

    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response(JSON.stringify({ error: 'Too many attempts.' }), { status: 429 })),
    );
    const limited = await postAccountAction(
      makeRequest('signin', { body: JSON.stringify({ username: 'alice_01', password: 'pw' }) }),
      { params: Promise.resolve({ action: 'signin' }) },
    );
    expect(limited.status).toBe(429);
    expect(await limited.json()).toEqual({ error: 'Too many attempts.' });

    vi.stubGlobal('fetch', vi.fn(async () => new Response('<html>Bad Gateway</html>', { status: 502 })));
    const html502 = await postAccountAction(
      makeRequest('signin', { body: JSON.stringify({ username: 'alice_01', password: 'pw' }) }),
      { params: Promise.resolve({ action: 'signin' }) },
    );
    expect(html502.status).toBe(503);

    vi.stubGlobal('fetch', vi.fn(async () => { throw new DOMException('Timed out', 'TimeoutError'); }));
    const timeoutRes = await postAccountAction(
      makeRequest('signin', { body: JSON.stringify({ username: 'alice_01', password: 'pw' }) }),
      { params: Promise.resolve({ action: 'signin' }) },
    );
    expect(timeoutRes.status).toBe(503);
  });

  it('uses first x-forwarded-for IP when x-real-ip is absent and falls back to local', async () => {
    configureEnv();
    const mockFetch = vi.fn(async () => new Response('{}', { status: 200 }));
    vi.stubGlobal('fetch', mockFetch);

    await callAccountGateway(
      makeRequest('signin', { headers: { 'x-forwarded-for': ' 198.51.100.4 , 10.0.0.1' } }),
      { action: 'signin' },
    );
    const firstHeaders = (mockFetch.mock.calls[0] as unknown as [string, RequestInit])[1]
      .headers as Record<string, string>;
    expect(firstHeaders['x-gradient-client-key']).toBe(
      createHmac('sha256', TEST_GATEWAY_KEY).update('198.51.100.4').digest('hex'),
    );

    await callAccountGateway(makeRequest('signin'), { action: 'signin' });
    const secondHeaders = (mockFetch.mock.calls[1] as unknown as [string, RequestInit])[1]
      .headers as Record<string, string>;
    expect(secondHeaders['x-gradient-client-key']).toBe(
      createHmac('sha256', TEST_GATEWAY_KEY).update('local').digest('hex'),
    );
  });
});

describe('accountRequest() timeout and malformed response handling', () => {
  it('aborts after 30s and surfaces the timeout message', async () => {
    vi.useFakeTimers();
    vi.stubGlobal('window', { setTimeout, clearTimeout });
    vi.stubGlobal(
      'fetch',
      vi.fn(
        (_url: string, init?: RequestInit) =>
          new Promise((_resolve, reject) => {
            init?.signal?.addEventListener('abort', () => {
              reject(new DOMException('The operation was aborted.', 'AbortError'));
            });
          }),
      ),
    );

    const pending = accountRequest('signin', { username: 'alice_01', password: 'pw' });
    const assertion = expect(pending).rejects.toThrow(
      'The account service took too long to respond. Please try again.',
    );
    await vi.advanceTimersByTimeAsync(30000);
    await assertion;
  });

  it('handles non-JSON error responses cleanly', async () => {
    vi.stubGlobal('window', { setTimeout, clearTimeout });
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response('upstream error', { status: 502 })),
    );
    await expect(accountRequest('signin', {})).rejects.toThrow(
      'Could not reach the account service. Please try again.',
    );
  });
});

describe('Recovery export under storage errors and journal states', () => {
  it('validates recovery identity strictly', () => {
    expect(readRecoveryIdentity(makeMemoryStorage({}))).toBeNull();
    expect(
      readRecoveryIdentity(
        makeMemoryStorage({ [RECOVERY_SESSION_KEY]: JSON.stringify({ id: '../evil', username: 'x' }) }),
      ),
    ).toBeNull();
    expect(
      readRecoveryIdentity(
        makeMemoryStorage({ [RECOVERY_SESSION_KEY]: JSON.stringify({ id: null, username: 'guest_01' }) }),
      ),
    ).toEqual({ id: null, username: 'guest_01' });
  });

  it('exports notes/evidence read-only under QuotaExceededError and excludes credentials and unrelated keys', () => {
    const scope = 'gradient_workspace_acc1_';
    const prefix = 'foundation_career_os_local_user_';
    const dayRecord = {
      user_id: 'local_user',
      learning_day_id: 'P0-D1',
      state: 'completed',
      time_spent_minutes: 45,
      notes: 'Pointers point to addresses.',
    };
    const taskRecord = {
      'P0-D1-T1': {
        user_id: 'local_user',
        day_task_id: 'P0-D1-T1',
        status: 'completed',
        evidence_text: 'Compiled with g++ -std=c++20',
      },
    };
    const storage = makeMemoryStorage(
      {
        [`${scope}${prefix}profile`]: JSON.stringify(sampleProfile),
        [`${scope}${prefix}day_P0-D1`]: JSON.stringify(dayRecord),
        [`${scope}${prefix}tasks_P0-D1`]: JSON.stringify(taskRecord),
        [`${scope}foundation_proj_cli`]: JSON.stringify({
          milestones: { m1: true },
          repoUrl: 'https://github.com/example/cli',
          notes: 'Project note preserved',
        }),
        [`${scope}sb-project-auth-token`]: '{"access_token":"MUST_NOT_EXPORT"}',
        [`${scope}api_key`]: 'MUST_NOT_EXPORT_KEY',
        [`${scope}gradient_backup_checkpoint`]: '1',
        [`${scope}gradient_notes_revision`]: 'rev-1',
        [RECOVERY_SESSION_KEY]: JSON.stringify({ id: 'acc1', username: 'alice_01' }),
        'gradient_workspace_acc2_foundation_career_os_local_user_profile': JSON.stringify({
          ...sampleProfile,
          alias: 'OTHER_ACCOUNT',
        }),
      },
      { throwOnSet: new DOMException('Quota exceeded', 'QuotaExceededError') },
    );

    const before = storage.snapshot();
    const raw = exportRecoveryBackup(storage, { id: 'acc1', username: 'alice_01' });
    expect(storage.writes).toBe(0);
    expect(storage.removes).toBe(0);
    expect(storage.snapshot()).toEqual(before);

    expect(raw).not.toContain('MUST_NOT_EXPORT');
    expect(raw).not.toContain('OTHER_ACCOUNT');
    expect(raw).not.toContain('gradient_backup_checkpoint');
    expect(raw).not.toContain('gradient_notes_revision');
    expect(raw).not.toContain('gradient_verified_workspace');

    const bundle = JSON.parse(raw);
    expect(bundle.local_records[`${prefix}day_P0-D1`]).toContain('Pointers point to addresses.');
    expect(bundle.local_records[`${prefix}tasks_P0-D1`]).toContain('Compiled with g++ -std=c++20');
    expect(bundle.local_records['foundation_proj_cli']).toContain('Project note preserved');
  });

  it('propagates SecurityError when localStorage reads are blocked', () => {
    const blocked = makeMemoryStorage(
      {},
      { throwOnGet: new DOMException('Access denied', 'SecurityError') },
    );
    expect(() => exportRecoveryBackup(blocked, { id: 'acc1', username: 'alice_01' })).toThrow(
      'Access denied',
    );
  });

  it('exports coherent pending completion_journal both standalone and inside restore_journal', () => {
    const scope = 'gradient_workspace_acc1_';
    const prefix = 'foundation_career_os_local_user_';
    const intendedProfile = { ...sampleProfile, active_day_index: 3 };
    const intendedReviews = [
      {
        id: 'rev-1',
        user_id: 'local_user',
        module_id: 'P0-D2',
        concept_prompt: 'What is RAII?',
        concept_answer: 'Bind resource lifetime to object scope.',
        last_day_index: 2,
        next_due_day_index: 3,
        interval_step: 0,
        latest_confidence: 'stable',
      },
    ];
    const intendedDay = {
      user_id: 'local_user',
      learning_day_id: 'P0-D2',
      state: 'completed',
      time_spent_minutes: 60,
      notes: 'RAII note from pending completion journal',
    };
    const journal = JSON.stringify({
      version: 1,
      dayId: 'P0-D2',
      records: {
        [`${scope}${prefix}profile`]: JSON.stringify(intendedProfile),
        [`${scope}${prefix}reviews`]: JSON.stringify(intendedReviews),
        [`${scope}${prefix}day_P0-D2`]: JSON.stringify(intendedDay),
      },
    });

    // Standalone completion_journal
    const standalone = makeMemoryStorage(
      {
        [`${scope}${prefix}profile`]: JSON.stringify({ ...sampleProfile, active_day_index: 2 }),
        [`${scope}${prefix}completion_journal`]: journal,
      },
      { throwOnSet: new DOMException('Quota exceeded', 'QuotaExceededError') },
    );
    const out1 = JSON.parse(exportRecoveryBackup(standalone, { id: 'acc1', username: 'alice_01' }));
    expect(standalone.writes).toBe(0);
    expect(out1.profile.active_day_index).toBe(3);
    expect(out1.local_records[`${prefix}day_P0-D2`]).toContain('RAII note from pending completion journal');
    expect(out1.local_records[`${prefix}reviews`]).toContain('What is RAII?');
    expect(out1.local_records[`${prefix}completion_journal`]).toBeUndefined();

    // Nested inside restore_journal (failed restore over a pending completion)
    const nested = makeMemoryStorage(
      {
        [`${scope}${prefix}profile`]: JSON.stringify({ ...sampleProfile, alias: 'CORRUPTED_PARTIAL' }),
        [`${scope}gradient_restore_journal`]: JSON.stringify({
          version: 1,
          before: {
            [`${scope}${prefix}profile`]: JSON.stringify({ ...sampleProfile, active_day_index: 2 }),
            [`${scope}${prefix}completion_journal`]: journal,
          },
        }),
      },
      { throwOnSet: new DOMException('Quota exceeded', 'QuotaExceededError') },
    );
    const out2 = JSON.parse(exportRecoveryBackup(nested, { id: 'acc1', username: 'alice_01' }));
    expect(nested.writes).toBe(0);
    expect(out2.profile.active_day_index).toBe(3);
    expect(JSON.stringify(out2)).not.toContain('CORRUPTED_PARTIAL');
    expect(out2.local_records[`${prefix}day_P0-D2`]).toContain('RAII note from pending completion journal');
  });

  it('characterizes null completion_journal throwing TypeError instead of friendly error', () => {
    const scope = 'gradient_workspace_acc1_';
    const prefix = 'foundation_career_os_local_user_';
    const storage = makeMemoryStorage({
      [`${scope}${prefix}profile`]: JSON.stringify(sampleProfile),
      [`${scope}${prefix}completion_journal`]: 'null',
    });
    expect(() => exportRecoveryBackup(storage, { id: 'acc1', username: 'alice_01' })).toThrow(
      TypeError,
    );
  });

  it('propagates structured passwordSaved and reauthRequired flags through accountRequest regardless of message text', async () => {
    vi.stubGlobal('window', globalThis);
    const { accountRequest, AccountRequestError } = await import('@/components/account/AccountProvider');

    vi.stubGlobal(
      'fetch',
      vi.fn(async () =>
        new Response(
          JSON.stringify({
            error: 'Custom localized error message without English keywords',
            passwordSaved: true,
            reauthRequired: true,
          }),
          { status: 503, headers: { 'Content-Type': 'application/json' } },
        ),
      ),
    );

    let caught: unknown = null;
    try {
      await accountRequest('password', { password: 'valid-password-123' });
    } catch (error) {
      caught = error;
    }

    expect(caught).toBeInstanceOf(AccountRequestError);
    expect(caught).toMatchObject({
      status: 503,
      passwordSaved: true,
      reauthRequired: true,
      message: 'Custom localized error message without English keywords',
    });

    vi.stubGlobal(
      'fetch',
      vi.fn(async () =>
        new Response(
          JSON.stringify({
            account: {
              id: 'user-123',
              username: 'alice_01',
              hasPassword: true,
              semester: '2-2',
              minutes: 90,
            },
            reauthRequired: true,
            message: 'Session refresh skipped.',
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
      ),
    );

    const okResult = await accountRequest('password', { password: 'valid-password-123' });
    expect(okResult.reauthRequired).toBe(true);
    expect(okResult.account.hasPassword).toBe(true);
  });
});
