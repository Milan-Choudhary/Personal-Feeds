import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import api from '../services/api.js';

const Login = () => {
  const [form, setForm] = useState({ email: '', password: '' });
  const [forgotForm, setForgotForm] = useState({ email: '', password: '', confirmPassword: '' });
  const [forgotMode, setForgotMode] = useState(false);
  const [resetStep, setResetStep] = useState('email');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleChange = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const handleForgotChange = (event) => {
    setForgotForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const openForgotPassword = () => {
    setForgotMode(true);
    setResetStep('email');
    setError('');
    setMessage('');
  };

  const returnToLogin = () => {
    setForgotMode(false);
    setError('');
    setMessage('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (!form.email || !form.password) {
      setError('Email and password are required.');
      return;
    }

    try {
      setSubmitting(true);
      await login(form);
      navigate(location.state?.from?.pathname || '/dashboard', { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to sign in.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setMessage('');

    if (resetStep === 'email') {
      if (!/^\S+@\S+\.\S+$/.test(forgotForm.email)) {
        setError('Enter a valid email address.');
        return;
      }

      try {
        setSubmitting(true);
        await api.post('/auth/forgot-password', { email: forgotForm.email });
        setResetStep('password');
        setMessage('Email confirmed. Create a new password below.');
      } catch (err) {
        setError(err.response?.data?.message || 'Unable to find that account.');
      } finally {
        setSubmitting(false);
      }

      return;
    }

    if (forgotForm.password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    if (forgotForm.password !== forgotForm.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    try {
      setSubmitting(true);
      const { data } = await api.post('/auth/reset-password', {
        email: forgotForm.email,
        password: forgotForm.password
      });
      setForgotMode(false);
      setResetStep('email');
      setForgotForm({ email: '', password: '', confirmPassword: '' });
      setMessage(data.message);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to update your password.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="auth-page">
      <form className="auth-panel" onSubmit={forgotMode ? handleForgotSubmit : handleSubmit}>
        <p className="eyebrow">{forgotMode ? 'Account recovery' : 'Welcome back'}</p>
        <h1>{forgotMode ? (resetStep === 'email' ? 'Forgot password?' : 'Create a new password') : 'Sign in'}</h1>
        {error && <p className="alert alert-error">{error}</p>}
        {message && <p className="alert alert-success">{message}</p>}
        {forgotMode ? (
          <>
            <label>
              Email
              <input
                type="email"
                name="email"
                value={forgotForm.email}
                onChange={handleForgotChange}
                autoComplete="email"
                disabled={resetStep === 'password'}
              />
            </label>
            {resetStep === 'password' && (
              <>
                <label>
                  New password
                  <input
                    type="password"
                    name="password"
                    value={forgotForm.password}
                    onChange={handleForgotChange}
                    autoComplete="new-password"
                  />
                </label>
                <label>
                  Confirm new password
                  <input
                    type="password"
                    name="confirmPassword"
                    value={forgotForm.confirmPassword}
                    onChange={handleForgotChange}
                    autoComplete="new-password"
                  />
                </label>
              </>
            )}
          </>
        ) : (
          <>
            <label>
              Email
              <input type="email" name="email" value={form.email} onChange={handleChange} autoComplete="email" />
            </label>
            <label>
              Password
              <input
                type="password"
                name="password"
                value={form.password}
                onChange={handleChange}
                autoComplete="current-password"
              />
            </label>
            <button type="button" className="button button-link" onClick={openForgotPassword}>
              Forgot password?
            </button>
          </>
        )}
        <button type="submit" className="button button-primary" disabled={submitting}>
          {submitting ? 'Please wait...' : forgotMode ? (resetStep === 'email' ? 'Continue' : 'Update password') : 'Sign in'}
        </button>
        {forgotMode ? (
          <p>
            Remembered it? <button type="button" className="button button-link" onClick={returnToLogin}>Sign in</button>
          </p>
        ) : (
          <p>
            New here? <Link to="/register">Create an account</Link>
          </p>
        )}
      </form>
    </section>
  );
};

export default Login;

