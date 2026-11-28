import { vi } from "vitest";

/** Stand-ins for the `authClient` methods used by the forms (tests only). */
export const authClientMock = {
  signInEmail: vi.fn(),
  signUpEmail: vi.fn(),
  signOut: vi.fn(),
};

export const authClientModule = () => ({
  authClient: {
    signIn: { email: authClientMock.signInEmail },
    signUp: { email: authClientMock.signUpEmail },
    signOut: authClientMock.signOut,
  },
});

interface ServerError {
  status: number;
  code?: string;
}

/** Implementation of a failed Better-Auth call, response headers included (read through `fetchOptions.onError`). */
export const failWith =
  (error: ServerError, headers: Record<string, string> = {}) =>
  async ({ fetchOptions }: { fetchOptions?: { onError?: (context: { response: Response }) => void } }) => {
    fetchOptions?.onError?.({ response: new Response(null, { status: error.status, headers }) });
    return { data: null, error };
  };

export const signedInResult = {
  data: { redirect: false, token: "token", user: { id: "u1", email: "none@example.com", name: "none" } },
  error: null,
};
