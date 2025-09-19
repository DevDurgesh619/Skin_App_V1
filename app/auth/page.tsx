'use client';

import { useState, FormEvent } from 'react';
import { useRouter } from 'next/navigation';

export default function AuthPage() {
  const [mode, setMode] = useState<'signin' | 'signup'>('signup');
  
  // Form state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [adminSecretKey, setAdminSecretKey] = useState('');

  // UI state
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const router = useRouter();

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsLoading(true);
    setError('');
    setSuccessMessage('');

    const endpoint = mode === 'signin' ? '/api/auth/signin' : '/api/auth/signup';
    
    const payload: any = { email, password };
    if (mode === 'signup') {
      payload.adminSecretKey = adminSecretKey;
    }

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || `Failed to ${mode}.`);
      }
      if (data.user && data.user.role === 'ADMIN') {
        // If the user is an ADMIN, redirect to the admin dashboard
        console.log(data.user.role )
        router.push('/admin/dashboard');
      } else {
        // Otherwise, redirect to the regular user dashboard
        console.log("user",data.user.role )
        router.push('/dashboard');
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };
  
  const toggleMode = () => {
    setMode(prevMode => prevMode === 'signin' ? 'signup' : 'signin');
    setError('');
    setSuccessMessage('');
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24 bg-gray-50">
      <div className="w-full max-w-md p-8 space-y-6 bg-white rounded-lg shadow-md">
        <h1 className="text-2xl font-bold text-center text-gray-800">
          {mode === 'signin' ? 'Sign In' : 'Create an Account'}
        </h1>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700">Email Address</label>
            <input
              id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-violet-500 focus:border-violet-500"
            />
          </div>
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700">Password</label>
            <input
              id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-violet-500 focus:border-violet-500"
            />
          </div>

          {/* Conditionally render the Admin Secret Key field for sign-up mode */}
          {mode === 'signup' && (
            <div>
              <label htmlFor="adminSecretKey" className="block text-sm font-medium text-gray-700">
                Admin Secret Key (Optional)
              </label>
              <input
                id="adminSecretKey" type="password" value={adminSecretKey} onChange={(e) => setAdminSecretKey(e.target.value)}
                placeholder="Leave blank for regular user"
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-violet-500 focus:border-violet-500"
              />
            </div>
          )}

          <button
            type="submit" disabled={isLoading}
            className="w-full px-4 py-2 text-sm font-medium text-white bg-violet-600 rounded-md hover:bg-violet-700 focus:outline-none disabled:bg-gray-400"
          >
            {isLoading ? 'Processing...' : (mode === 'signin' ? 'Sign In' : 'Sign Up')}
          </button>
        </form>

        {error && <p className="text-sm text-center text-red-500">{error}</p>}
        {successMessage && <p className="text-sm text-center text-green-500">{successMessage}</p>}

        <div className="text-center">
          <button onClick={toggleMode} className="text-sm text-violet-600 hover:underline">
            {mode === 'signin' ? 'Need an account? Sign Up' : 'Already have an account? Sign In'}
          </button>
        </div>
      </div>
    </main>
  );
}