import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { errorMessage } from '../api/client.js';
import { ErrorMessage } from '../components/Status.jsx';
import { useAuth } from '../context/AuthContext.jsx';

/** One component for both login and registration; only the name field differs. */
export default function AuthPage({ mode }) {
  const isRegister = mode === 'register';
  const auth = useAuth();
  const [values, setValues] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (auth.user) return <Navigate to={isRegister ? '/profile' : '/dashboard'} replace />;

  const field = (name) => ({
    value: values[name],
    onChange: (e) => setValues({ ...values, [name]: e.target.value }),
    required: true,
  });

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setBusy(true);
    try {
      await (isRegister ? auth.register(values) : auth.login(values));
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="card narrow stack">
      <h1>{isRegister ? 'Create account' : 'Log in'}</h1>
      {isRegister && <label>Name<input {...field('name')} minLength={2} maxLength={60} autoComplete="name" /></label>}
      <label>Email<input type="email" {...field('email')} autoComplete="email" /></label>
      <label>
        Password
        <input
          type="password"
          {...field('password')}
          minLength={isRegister ? 8 : undefined}
          autoComplete={isRegister ? 'new-password' : 'current-password'}
        />
      </label>
      <ErrorMessage>{error}</ErrorMessage>
      <button disabled={busy}>{busy ? 'Please wait…' : isRegister ? 'Sign up' : 'Log in'}</button>
      <p className="muted">
        {isRegister ? <>Already registered? <Link to="/login">Log in</Link></> : <>New here? <Link to="/register">Sign up</Link></>}
      </p>
    </form>
  );
}
