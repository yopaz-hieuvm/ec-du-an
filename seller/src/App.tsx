import { useState } from 'react';
import { login, logout, type LoginResponse } from './api/auth';
import DashboardLayout from './components/DashboardLayout';
import LoginScreen from './components/LoginScreen';

const API_BASE_URL = import.meta.env.VITE_SELLER_API_BASE_URL ?? 'https://ec.test';

export default function App() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [tokenInfo, setTokenInfo] = useState<LoginResponse | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(
    () => localStorage.getItem('seller_access_token'),
  );

  const isAuthenticated = Boolean(accessToken);

  const handleSubmit = async () => {
    if (isSubmitting) return;

    setIsSubmitting(true);
    setErrorMessage('');
    setSuccessMessage('');
    setTokenInfo(null);

    try {
      const result = await login({ email: email.trim(), password });
      const bearer = `${result.token_type} ${result.access_token}`;
      setTokenInfo(result);
      localStorage.setItem('seller_access_token', bearer);
      setAccessToken(bearer);
      setSuccessMessage('Signed in successfully.');
      setPassword('');
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Something went wrong.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLogout = async () => {
    if (!accessToken) return;

    try {
      await logout(accessToken);
    } catch (error) {
      console.error('Logout failed, clearing session locally', error);
    } finally {
      localStorage.removeItem('seller_access_token');
      setAccessToken(null);
      setTokenInfo(null);
    }
  };

  if (!isAuthenticated) {
    return (
      <LoginScreen
        apiBaseUrl={API_BASE_URL}
        email={email}
        password={password}
        isSubmitting={isSubmitting}
        errorMessage={errorMessage}
        successMessage={successMessage}
        tokenInfo={tokenInfo}
        onChangeEmail={setEmail}
        onChangePassword={setPassword}
        onSubmit={handleSubmit}
      />
    );
  }

  return (
    <DashboardLayout onLogout={handleLogout}>
      <div className="rounded-2xl border border-dashed border-slate-200 bg-white/70 p-8 text-slate-600 shadow-sm">
        <h2 className="text-xl font-semibold text-slate-800">Dashboard</h2>
        <p className="mt-2 text-sm">Use the sidebar to manage your store.</p>
      </div>
    </DashboardLayout>
  );
}
