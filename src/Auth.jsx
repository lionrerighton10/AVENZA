import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from './supabase';

export default function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState('signup');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
 const [role, setRole] = useState('traveller');
  const [country, setCountry] = useState('Kenya');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setMessage('');

    if (!supabase) {
      setMessage('Supabase is not configured. Check the project settings.');
      return;
    }

    setLoading(true);

    try {
      if (mode === 'signup') {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              display_name: name,
              role
            }
          }
        });

        if (error) throw error;

        if (data.session) {
          navigate('/app');
        } else {
          setMessage('Account created! Check your email to confirm your account, then sign in.');
          setMode('login');
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password
        });

        if (error) throw error;
        navigate('/app');
      }
    } catch (error) {
      setMessage(error.message || 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <h1>AVENZA</h1>
        <p>Your journey starts here.</p>

        <div className="auth-switch">
          <button type="button" onClick={() => setMode('signup')}>
            Create account
          </button>
          <button type="button" onClick={() => setMode('login')}>
            Sign in
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          {mode === 'signup' && (
            <>
              <label>Full name</label>
              <input
                value={name}
                onChange={e => setName(e.target.value)}
                required
                placeholder="Your full name"
              />

              <label>I am joining as</label>
              <select
                value={role}
                onChange={e => setRole(e.target.value)}
              >
                <option value="traveller">Traveller</option>
                <option value="guide">Local guide</option>
              </select>
            </>
          )}

          <label>Email address</label>
          <input
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
            placeholder="you@example.com"
          />

          <label>Password</label>
          <input
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            required
            minLength={8}
            placeholder="At least 8 characters"
          />

          {message && <p className="auth-message">{message}</p>}

          <button type="submit" disabled={loading}>
            {loading ? 'Please wait...' :
              mode === 'signup' ? 'Create my account' : 'Sign in'}
          </button>
        </form>
      </section>
    </main>
  );
}
