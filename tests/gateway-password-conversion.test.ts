import { createHash } from 'node:crypto';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));

const mockCreateServerSideClient = vi.fn();
vi.mock('@/lib/supabase/server', () => ({
  createServerSideClient: () => mockCreateServerSideClient(),
}));

import { POST as postAccountAction } from '@/app/api/account/[action]/route';

type GatewayHandler = (
  req: Request,
  deps?: {
    gatewayKeyHash?: string;
    env?: { get: (name: string) => string | undefined };
    createAdminClient?: (url: string, key: string) => unknown;
    createAnonClient?: (url: string, key: string) => unknown;
  },
) => Promise<Response>;

const TEST_ORIGIN = 'http://localhost:3100';
const TEST_GATEWAY_KEY = 'isolated-test-gateway-key';
const TEST_GATEWAY_HASH = createHash('sha256').update(TEST_GATEWAY_KEY).digest('hex');
const TEST_ENDPOINT = 'https://gateway.example.test/gradient-accounts';
const TEST_PASSWORD = 'strong-passphrase-42';

const baseRow = {
  user_id: 'user-pw-1',
  username: 'guest_converted',
  has_password: false,
  semester: '2-2',
  daily_minutes: 90,
};

const testEnv = {
  get(name: string) {
    if (name === 'SUPABASE_URL') return 'https://project.example.test';
    if (name === 'SUPABASE_SERVICE_ROLE_KEY') return 'test-service-role-key';
    if (name === 'SUPABASE_ANON_KEY') return 'test-anon-key';
    return undefined;
  },
};

async function loadGatewayHandler(): Promise<GatewayHandler> {
  const mod = await vi.importActual<{ handleGatewayRequest: GatewayHandler }>(
    '../supabase/functions/gradient-accounts/index.ts',
  );
  return mod.handleGatewayRequest;
}

function configureRouteEnv() {
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'https://project.example.test');
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY', 'test-anon-key');
  vi.stubEnv('GRADIENT_ACCOUNT_GATEWAY_KEY', TEST_GATEWAY_KEY);
  vi.stubEnv('GRADIENT_ACCOUNT_ENDPOINT', TEST_ENDPOINT);
}

function makeGatewayRequest(
  body: unknown,
  options: { method?: string; gatewayKey?: string; clientKey?: string | null; rawBody?: string } = {},
) {
  const headers = new Headers({ 'content-type': 'application/json' });
  headers.set('x-gradient-gateway-key', options.gatewayKey ?? TEST_GATEWAY_KEY);
  if (options.clientKey !== null) {
    headers.set('x-gradient-client-key', options.clientKey ?? 'client-hash-1');
  }
  const method = options.method ?? 'POST';
  return new Request(TEST_ENDPOINT, {
    method,
    headers,
    ...(method === 'GET' || method === 'HEAD' ? {} : { body: options.rawBody ?? JSON.stringify(body) }),
  });
}

function makeRouteRequest(body: unknown) {
  return new Request(`${TEST_ORIGIN}/api/account/password`, {
    method: 'POST',
    headers: {
      origin: TEST_ORIGIN,
      'content-type': 'application/json',
    },
    body: JSON.stringify(body),
  });
}

function makeGatewayClients(overrides: {
  allowed?: boolean;
  limitError?: unknown;
  getUser?: () => Promise<unknown>;
  getUserById?: (id: string) => Promise<unknown>;
  selectRow?: () => Promise<unknown>;
  updateUserById?: (id: string, attrs: { password: string }) => Promise<unknown>;
  updateRow?: () => Promise<unknown>;
  signInWithPassword?: (creds: { email: string; password: string }) => Promise<unknown>;
} = {}) {
  const getUserById =
    overrides.getUserById ??
    vi.fn(async () => ({
      data: { user: { id: baseRow.user_id, email: 'guest@accounts.gradient.invalid' } },
      error: null,
    }));
  const updateUserById =
    overrides.updateUserById ?? vi.fn(async () => ({ data: { user: { id: baseRow.user_id } }, error: null }));
  const updateRow =
    overrides.updateRow ??
    vi.fn(async () => ({ data: { ...baseRow, has_password: true }, error: null }));
  const selectRow = overrides.selectRow ?? vi.fn(async () => ({ data: baseRow, error: null }));
  const getUser =
    overrides.getUser ??
    vi.fn(async () => ({
      data: { user: { id: baseRow.user_id, email: 'guest@accounts.gradient.invalid' } },
      error: null,
    }));
  const signInWithPassword =
    overrides.signInWithPassword ??
    vi.fn(async () => ({
      data: {
        user: { id: baseRow.user_id },
        session: {
          access_token: 'new-access-token',
          refresh_token: 'new-refresh-token',
        },
      },
      error: null,
    }));

  const admin = {
    rpc: vi.fn(async () => ({
      data: overrides.allowed ?? true,
      error: overrides.limitError ?? null,
    })),
    from: vi.fn(() => ({
      select: vi.fn(() => ({
        eq: vi.fn(() => ({
          maybeSingle: selectRow,
        })),
      })),
      update: vi.fn(() => ({
        eq: vi.fn(() => ({
          select: vi.fn(() => ({
            single: updateRow,
          })),
        })),
      })),
    })),
    auth: {
      admin: {
        getUserById,
        updateUserById,
      },
    },
  };

  const anon = {
    auth: {
      getUser,
      signInWithPassword,
    },
  };

  return { admin, anon, updateUserById, updateRow, selectRow, getUser, signInWithPassword };
}

beforeEach(() => {
  mockCreateServerSideClient.mockReset();
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe('Gateway password-free conversion (D08)', () => {
  it('re-authenticates as the same user and returns updated account plus replacement session', async () => {
    const handleGatewayRequest = await loadGatewayHandler();
    const mocks = makeGatewayClients();

    const res = await handleGatewayRequest(
      makeGatewayRequest({
        action: 'password',
        password: TEST_PASSWORD,
        accessToken: 'old-access-token',
      }),
      {
        gatewayKeyHash: TEST_GATEWAY_HASH,
        env: testEnv,
        createAdminClient: () => mocks.admin,
        createAnonClient: () => mocks.anon,
      },
    );

    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({
      account: {
        id: baseRow.user_id,
        username: baseRow.username,
        hasPassword: true,
        semester: '2-2',
        minutes: 90,
      },
      session: {
        access_token: 'new-access-token',
        refresh_token: 'new-refresh-token',
      },
    });
    expect(mocks.getUser).toHaveBeenCalledWith('old-access-token');
    expect(mocks.updateUserById).toHaveBeenCalledWith(baseRow.user_id, { password: TEST_PASSWORD });
    expect(mocks.signInWithPassword).toHaveBeenCalledWith({
      email: 'guest@accounts.gradient.invalid',
      password: TEST_PASSWORD,
    });
  });

  it('rejects bad gateway key, missing client key, non-POST, oversized UTF-8 body, and non-object JSON', async () => {
    const handleGatewayRequest = await loadGatewayHandler();
    const mocks = makeGatewayClients();
    const deps = {
      gatewayKeyHash: TEST_GATEWAY_HASH,
      env: testEnv,
      createAdminClient: () => mocks.admin,
      createAnonClient: () => mocks.anon,
    };

    expect(
      (await handleGatewayRequest(makeGatewayRequest({ action: 'password' }, { gatewayKey: 'wrong' }), deps)).status,
    ).toBe(403);
    expect(
      (await handleGatewayRequest(makeGatewayRequest({ action: 'password' }, { clientKey: null }), deps)).status,
    ).toBe(403);
    expect(
      (await handleGatewayRequest(makeGatewayRequest({ action: 'password' }, { method: 'GET' }), deps)).status,
    ).toBe(405);
    expect(
      (
        await handleGatewayRequest(
          makeGatewayRequest(null, { rawBody: JSON.stringify({ pad: 'é'.repeat(2050) }) }),
          deps,
        )
      ).status,
    ).toBe(413);
    expect((await handleGatewayRequest(makeGatewayRequest(null, { rawBody: 'null' }), deps)).status).toBe(400);
    expect((await handleGatewayRequest(makeGatewayRequest(null, { rawBody: '{bad' }), deps)).status).toBe(400);
  });

  it.each([
    ['AuthRetryableFetchError', { name: 'AuthRetryableFetchError', status: 0 }],
    ['undefined status', { name: 'AuthError', status: undefined }],
    ['server 500', { name: 'AuthApiError', status: 500 }],
    ['rate limit 429', { name: 'AuthApiError', status: 429 }],
  ])('returns 503 on transient getUser error (%s)', async (_label, authError) => {
    const handleGatewayRequest = await loadGatewayHandler();
    const mocks = makeGatewayClients({
      getUser: vi.fn(async () => ({ data: { user: null }, error: authError })),
    });

    const res = await handleGatewayRequest(
      makeGatewayRequest({ action: 'password', password: TEST_PASSWORD, accessToken: 'old-token' }),
      {
        gatewayKeyHash: TEST_GATEWAY_HASH,
        env: testEnv,
        createAdminClient: () => mocks.admin,
        createAnonClient: () => mocks.anon,
      },
    );

    expect(res.status).toBe(503);
    expect(mocks.updateUserById).not.toHaveBeenCalled();
  });

  it('returns 401 for invalid auth token and 503 when authenticated user has no email', async () => {
    const handleGatewayRequest = await loadGatewayHandler();

    const invalidMocks = makeGatewayClients({
      getUser: vi.fn(async () => ({
        data: { user: null },
        error: { name: 'AuthApiError', status: 401 },
      })),
    });
    const invalidRes = await handleGatewayRequest(
      makeGatewayRequest({ action: 'password', password: TEST_PASSWORD, accessToken: 'bad-token' }),
      {
        gatewayKeyHash: TEST_GATEWAY_HASH,
        env: testEnv,
        createAdminClient: () => invalidMocks.admin,
        createAnonClient: () => invalidMocks.anon,
      },
    );
    expect(invalidRes.status).toBe(401);

    const noEmailMocks = makeGatewayClients({
      getUser: vi.fn(async () => ({
        data: { user: { id: baseRow.user_id, email: undefined } },
        error: null,
      })),
    });
    const noEmailRes = await handleGatewayRequest(
      makeGatewayRequest({ action: 'password', password: TEST_PASSWORD, accessToken: 'tok' }),
      {
        gatewayKeyHash: TEST_GATEWAY_HASH,
        env: testEnv,
        createAdminClient: () => noEmailMocks.admin,
        createAnonClient: () => noEmailMocks.anon,
      },
    );
    expect(noEmailRes.status).toBe(503);
    expect(noEmailMocks.updateUserById).not.toHaveBeenCalled();
  });

  it('returns 503 on profile lookup error and 409 when row is missing or already has a password', async () => {
    const handleGatewayRequest = await loadGatewayHandler();

    const dbErrMocks = makeGatewayClients({
      selectRow: vi.fn(async () => ({ data: null, error: { message: 'db down' } })),
    });
    expect(
      (
        await handleGatewayRequest(
          makeGatewayRequest({ action: 'password', password: TEST_PASSWORD, accessToken: 'tok' }),
          {
            gatewayKeyHash: TEST_GATEWAY_HASH,
            env: testEnv,
            createAdminClient: () => dbErrMocks.admin,
            createAnonClient: () => dbErrMocks.anon,
          },
        )
      ).status,
    ).toBe(503);

    const alreadyMocks = makeGatewayClients({
      selectRow: vi.fn(async () => ({ data: { ...baseRow, has_password: true }, error: null })),
    });
    expect(
      (
        await handleGatewayRequest(
          makeGatewayRequest({ action: 'password', password: TEST_PASSWORD, accessToken: 'tok' }),
          {
            gatewayKeyHash: TEST_GATEWAY_HASH,
            env: testEnv,
            createAdminClient: () => alreadyMocks.admin,
            createAnonClient: () => alreadyMocks.anon,
          },
        )
      ).status,
    ).toBe(409);
    expect(alreadyMocks.updateUserById).not.toHaveBeenCalled();
  });

  it('returns 503 when updateUserById fails without updating profile or re-authenticating', async () => {
    const handleGatewayRequest = await loadGatewayHandler();
    const mocks = makeGatewayClients({
      updateUserById: vi.fn(async () => ({ data: null, error: new Error('auth write failed') })),
    });

    const res = await handleGatewayRequest(
      makeGatewayRequest({ action: 'password', password: TEST_PASSWORD, accessToken: 'tok' }),
      {
        gatewayKeyHash: TEST_GATEWAY_HASH,
        env: testEnv,
        createAdminClient: () => mocks.admin,
        createAnonClient: () => mocks.anon,
      },
    );

    expect(res.status).toBe(503);
    expect(await res.json()).toEqual({ error: 'Could not add your password. Please try again.' });
    expect(mocks.updateRow).not.toHaveBeenCalled();
    expect(mocks.signInWithPassword).not.toHaveBeenCalled();
  });

  it('reports passwordSaved and reauthRequired recovery instructions when gradient_accounts update fails', async () => {
    const handleGatewayRequest = await loadGatewayHandler();
    const mocks = makeGatewayClients({
      updateRow: vi.fn(async () => ({ data: null, error: new Error('row update failed') })),
    });

    const res = await handleGatewayRequest(
      makeGatewayRequest({ action: 'password', password: TEST_PASSWORD, accessToken: 'tok' }),
      {
        gatewayKeyHash: TEST_GATEWAY_HASH,
        env: testEnv,
        createAdminClient: () => mocks.admin,
        createAnonClient: () => mocks.anon,
      },
    );

    expect(res.status).toBe(503);
    expect(await res.json()).toEqual({
      error:
        'Your password was saved, but your account settings could not be confirmed. Try signing in with your username and new password.',
      passwordSaved: true,
      reauthRequired: true,
    });
    expect(mocks.signInWithPassword).not.toHaveBeenCalled();
  });

  it.each([
    [
      'signInWithPassword error',
      { data: { user: null, session: null }, error: new Error('reauth unavailable') },
    ],
    [
      'missing session tokens',
      { data: { user: { id: baseRow.user_id }, session: { access_token: 'only-access' } }, error: null },
    ],
    [
      'mismatched user id',
      {
        data: {
          user: { id: 'different-user-id' },
          session: { access_token: 'wrong-user-access', refresh_token: 'wrong-user-refresh' },
        },
        error: null,
      },
    ],
    [
      'missing signed user',
      {
        data: {
          user: null,
          session: { access_token: 'orphan-access', refresh_token: 'orphan-refresh' },
        },
        error: null,
      },
    ],
  ])('returns 200 reauthRequired without session on %s', async (_label, signInResult) => {
    const handleGatewayRequest = await loadGatewayHandler();
    const mocks = makeGatewayClients({
      signInWithPassword: vi.fn(async () => signInResult),
    });

    const res = await handleGatewayRequest(
      makeGatewayRequest({ action: 'password', password: TEST_PASSWORD, accessToken: 'tok' }),
      {
        gatewayKeyHash: TEST_GATEWAY_HASH,
        env: testEnv,
        createAdminClient: () => mocks.admin,
        createAnonClient: () => mocks.anon,
      },
    );

    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body).toEqual({
      account: {
        id: baseRow.user_id,
        username: baseRow.username,
        hasPassword: true,
        semester: '2-2',
        minutes: 90,
      },
      reauthRequired: true,
      message:
        'Your password was saved, but your session could not be refreshed automatically. Please sign in with your username and new password.',
    });
    expect(body.session).toBeUndefined();
    expect(JSON.stringify(body)).not.toContain('wrong-user-access');
    expect(JSON.stringify(body)).not.toContain('orphan-access');
  });
});

describe('POST /api/account/password token handoff and recovery (D08)', () => {
  it.each([true,false])('renews a legacy password conversion using the verified email (success %s)', async success => {
    configureRouteEnv();
    const user = {id:baseRow.user_id,email:'guest@accounts.gradient.invalid'};
    const signInWithPassword = vi.fn(async () => success
      ? {data:{user,session:{access_token:'private-token'}},error:null}
      : {data:{session:null},error:new Error('offline')});
    mockCreateServerSideClient.mockResolvedValue({auth:{
      getUser:async () => ({data:{user},error:null}),
      getSession:async () => ({data:{session:{access_token:'old-token'}},error:null}),
      signInWithPassword,
    }});
    vi.stubGlobal('fetch',async () => Response.json({success:true}));
    const response = await postAccountAction(makeRouteRequest({password:TEST_PASSWORD}), {
      params:Promise.resolve({action:'password'}),
    });
    expect(signInWithPassword).toHaveBeenCalledWith({email:user.email,password:TEST_PASSWORD});
    const body = await response.json();
    expect(body).toMatchObject(success ? {success:true} : {passwordSaved:true,reauthRequired:true});
    expect(JSON.stringify(body)).not.toContain('private-token');
  });

  it('wires through real gateway handler, calls setSession, and strips tokens from browser JSON', async () => {
    configureRouteEnv();
    const handleGatewayRequest = await loadGatewayHandler();
    const mocks = makeGatewayClients();
    const setSession = vi.fn(async () => ({ error: null }));

    mockCreateServerSideClient.mockResolvedValue({
      auth: {
        getUser: vi.fn(async () => ({ data: { user: { id: baseRow.user_id } }, error: null })),
        getSession: vi.fn(async () => ({
          data: { session: { access_token: 'old-access-token' } },
          error: null,
        })),
        setSession,
        signOut: vi.fn(async () => ({ error: null })),
      },
    });

    vi.stubGlobal('fetch', (url: string, init: RequestInit) =>
      handleGatewayRequest(new Request(url, init), {
        gatewayKeyHash: TEST_GATEWAY_HASH,
        env: testEnv,
        createAdminClient: () => mocks.admin,
        createAnonClient: () => mocks.anon,
      }),
    );

    const res = await postAccountAction(makeRouteRequest({ password: TEST_PASSWORD }), {
      params: Promise.resolve({ action: 'password' }),
    });

    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body).toEqual({
      account: {
        id: baseRow.user_id,
        username: baseRow.username,
        hasPassword: true,
        semester: '2-2',
        minutes: 90,
      },
    });
    expect(JSON.stringify(body)).not.toContain('new-access-token');
    expect(JSON.stringify(body)).not.toContain('new-refresh-token');
    expect(setSession).toHaveBeenCalledWith({
      access_token: 'new-access-token',
      refresh_token: 'new-refresh-token',
    });
  });

  it('passes through 200 reauthRequired without calling setSession', async () => {
    configureRouteEnv();
    const setSession = vi.fn(async () => ({ error: null }));
    mockCreateServerSideClient.mockResolvedValue({
      auth: {
        getUser: vi.fn(async () => ({ data: { user: { id: baseRow.user_id } }, error: null })),
        getSession: vi.fn(async () => ({
          data: { session: { access_token: 'old-access-token' } },
          error: null,
        })),
        setSession,
      },
    });
    vi.stubGlobal(
      'fetch',
      vi.fn(async () =>
        new Response(
          JSON.stringify({
            account: { ...baseRow, id: baseRow.user_id, hasPassword: true, minutes: 90 },
            reauthRequired: true,
            message:
              'Your password was saved, but your session could not be refreshed automatically. Please sign in with your username and new password.',
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
      ),
    );

    const res = await postAccountAction(makeRouteRequest({ password: TEST_PASSWORD }), {
      params: Promise.resolve({ action: 'password' }),
    });

    expect(res.status).toBe(200);
    expect(setSession).not.toHaveBeenCalled();
    expect(await res.json()).toMatchObject({ reauthRequired: true });
  });

  it('propagates passwordSaved and reauthRequired on 503 gateway profile update failure', async () => {
    configureRouteEnv();
    mockCreateServerSideClient.mockResolvedValue({
      auth: {
        getUser: vi.fn(async () => ({ data: { user: { id: baseRow.user_id } }, error: null })),
        getSession: vi.fn(async () => ({
          data: { session: { access_token: 'old-access-token' } },
          error: null,
        })),
      },
    });
    vi.stubGlobal(
      'fetch',
      vi.fn(async () =>
        new Response(
          JSON.stringify({
            error:
              'Your password was saved, but your account settings could not be confirmed. Try signing in with your username and new password.',
            passwordSaved: true,
            reauthRequired: true,
          }),
          { status: 503, headers: { 'Content-Type': 'application/json' } },
        ),
      ),
    );

    const res = await postAccountAction(makeRouteRequest({ password: TEST_PASSWORD }), {
      params: Promise.resolve({ action: 'password' }),
    });

    expect(res.status).toBe(503);
    expect(await res.json()).toEqual({
      error:
        'Your password was saved, but your account settings could not be confirmed. Try signing in with your username and new password.',
      passwordSaved: true,
      reauthRequired: true,
    });
  });

  it('returns accurate recovery error when setSession fails after password save', async () => {
    configureRouteEnv();
    mockCreateServerSideClient.mockResolvedValue({
      auth: {
        getUser: vi.fn(async () => ({ data: { user: { id: baseRow.user_id } }, error: null })),
        getSession: vi.fn(async () => ({
          data: { session: { access_token: 'old-access-token' } },
          error: null,
        })),
        setSession: vi.fn(async () => ({ error: new Error('cookie write failed') })),
      },
    });
    vi.stubGlobal(
      'fetch',
      vi.fn(async () =>
        new Response(
          JSON.stringify({
            account: {
              id: baseRow.user_id,
              username: baseRow.username,
              hasPassword: true,
              semester: '2-2',
              minutes: 90,
            },
            session: {
              access_token: 'new-access-token',
              refresh_token: 'new-refresh-token',
            },
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
      ),
    );

    const res = await postAccountAction(makeRouteRequest({ password: TEST_PASSWORD }), {
      params: Promise.resolve({ action: 'password' }),
    });

    expect(res.status).toBe(503);
    expect(await res.json()).toEqual({
      error:
        'Your password was saved, but this browser could not save your refreshed sign-in. Please sign in with your username and new password.',
      passwordSaved: true,
      reauthRequired: true,
    });
  });

  it('reconciles has_password on verified signin after an earlier profile-save failure during password conversion', async () => {
    const handleGatewayRequest = await loadGatewayHandler();

    const failMocks = makeGatewayClients({
      selectRow: vi.fn(async () => ({
        data: { ...baseRow, has_password: false },
        error: null,
      })),
      updateRow: vi.fn(async () => ({
        data: null,
        error: { message: 'profile write failed' },
      })),
    });

    // 1. Password update succeeds in Auth, but profile update fails -> 503 with structured flags
    const pwRes = await handleGatewayRequest(
      makeGatewayRequest({ action: 'password', password: TEST_PASSWORD, accessToken: 'tok' }),
      {
        gatewayKeyHash: TEST_GATEWAY_HASH,
        env: testEnv,
        createAdminClient: () => failMocks.admin,
        createAnonClient: () => failMocks.anon,
      },
    );
    expect(pwRes.status).toBe(503);
    expect(await pwRes.json()).toMatchObject({
      passwordSaved: true,
      reauthRequired: true,
    });

    const stillPending = await handleGatewayRequest(
      makeGatewayRequest({action:'signin',username:baseRow.username,password:TEST_PASSWORD}),
      {gatewayKeyHash:TEST_GATEWAY_HASH,env:testEnv,
        createAdminClient:()=>failMocks.admin,createAnonClient:()=>failMocks.anon},
    );
    expect(await stillPending.json()).toMatchObject({
      account:{hasPassword:false},profileRepairPending:true,
    });

    // 2. User recovers by signing in with the newly saved password -> gateway reconciles has_password
    const reconcileMocks = makeGatewayClients({
      selectRow: vi.fn(async () => ({
        data: { ...baseRow, has_password: false },
        error: null,
      })),
      updateRow: vi.fn(async () => ({
        data: { ...baseRow, has_password: true },
        error: null,
      })),
    });

    const signinRes = await handleGatewayRequest(
      makeGatewayRequest({
        action: 'signin',
        username: baseRow.username,
        password: TEST_PASSWORD,
      }),
      {
        gatewayKeyHash: TEST_GATEWAY_HASH,
        env: testEnv,
        createAdminClient: () => reconcileMocks.admin,
        createAnonClient: () => reconcileMocks.anon,
      },
    );
    expect(signinRes.status).toBe(200);
    expect(await signinRes.json()).toEqual({
      account: {
        id: baseRow.user_id,
        username: baseRow.username,
        hasPassword: true,
        semester: baseRow.semester,
        minutes: baseRow.daily_minutes,
      },
      session: {
        access_token: 'new-access-token',
        refresh_token: 'new-refresh-token',
      },
    });
    expect(reconcileMocks.updateRow).toHaveBeenCalledTimes(1);
  });

  it('returns 503 on transient getSession failure and 401 when session is missing', async () => {
    configureRouteEnv();
    mockCreateServerSideClient.mockResolvedValueOnce({
      auth: {
        getUser: vi.fn(async () => ({ data: { user: { id: baseRow.user_id } }, error: null })),
        getSession: vi.fn(async () => ({
          data: { session: null },
          error: { name: 'AuthRetryableFetchError', status: 503 },
        })),
      },
    });
    const transientRes = await postAccountAction(makeRouteRequest({ password: TEST_PASSWORD }), {
      params: Promise.resolve({ action: 'password' }),
    });
    expect(transientRes.status).toBe(503);

    mockCreateServerSideClient.mockResolvedValueOnce({
      auth: {
        getUser: vi.fn(async () => ({ data: { user: { id: baseRow.user_id } }, error: null })),
        getSession: vi.fn(async () => ({ data: { session: null }, error: null })),
      },
    });
    const missingRes = await postAccountAction(makeRouteRequest({ password: TEST_PASSWORD }), {
      params: Promise.resolve({ action: 'password' }),
    });
    expect(missingRes.status).toBe(401);
  });
});
