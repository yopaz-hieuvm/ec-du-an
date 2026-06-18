
const API_BASE_URL = import.meta.env.VITE_ADMIN_API_BASE_URL ?? 'https://ec.test/admin';
//const API_BASE_URL = 'http://127.0.0.1:8000/admin' ?? 'https://metmall.metfone.com.kh/admin';

export interface LoginPayload {
  email: string;
  password: string;
}

export interface LoginResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
}

interface ErrorBody {
  message?: string;
  errors?: Record<string, string[]>;
}

export async function login(payload: LoginPayload): Promise<LoginResponse> {
  const response = await fetch(`${API_BASE_URL}/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    let message = 'Unable to sign in. Please check your credentials and try again.';

    try {
      const data = (await response.json()) as ErrorBody;
      message =
        data.message ??
        data.errors?.email?.[0] ??
        data.errors?.password?.[0] ??
        message;
    } catch (error) {
      console.error('Failed to parse error response', error);
    }

    throw new Error(message);
  }

  return response.json() as Promise<LoginResponse>;
}

export async function logout(bearerToken: string): Promise<void> {
  await fetch(`${API_BASE_URL}/logout`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      Authorization: bearerToken,
    },
  });
}
