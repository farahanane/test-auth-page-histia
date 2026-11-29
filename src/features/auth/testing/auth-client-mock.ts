import { vi } from "vitest";

/** Stand-ins for the `authClient` methods used by the auth flow (tests only). */
export const authClientMock = {
  signInEmail: vi.fn(),
  signUpEmail: vi.fn(),
  signOut: vi.fn(),
  sendOtp: vi.fn(),
  verifyOtp: vi.fn(),
  verifyTotp: vi.fn(),
  verifyBackupCode: vi.fn(),
  requestPasswordReset: vi.fn(),
  resetPassword: vi.fn(),
};

export const authClientModule = () => ({
  authClient: {
    signIn: { email: authClientMock.signInEmail },
    signUp: { email: authClientMock.signUpEmail },
    signOut: authClientMock.signOut,
    requestPasswordReset: authClientMock.requestPasswordReset,
    resetPassword: authClientMock.resetPassword,
    twoFactor: {
      sendOtp: authClientMock.sendOtp,
      verifyOtp: authClientMock.verifyOtp,
      verifyTotp: authClientMock.verifyTotp,
      verifyBackupCode: authClientMock.verifyBackupCode,
    },
  },
});

interface ServerError {
  status: number;
  code?: string;
}

type FetchOptionsArgument = { fetchOptions?: { onError?: (context: { response: Response }) => void } } | undefined;

/** Implementation of a failed Better-Auth call, response headers included (read through `fetchOptions.onError`). */
export const failWith =
  (error: ServerError, headers: Record<string, string> = {}) =>
  async (argument?: FetchOptionsArgument) => {
    argument?.fetchOptions?.onError?.({ response: new Response(null, { status: error.status, headers }) });
    return { data: null, error };
  };

export const signedInResult = {
  data: { redirect: false, token: "token", user: { id: "u1", email: "none@example.com", name: "none" } },
  error: null,
};

export const okResult = { data: { status: true }, error: null };
