import React, { FormEvent, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../provider/AuthProvider';
import { getAuthErrorMessage, loginUser } from '../services/AuthService';
import '../styles/Auth.css';

const Login = () => {
    const navigate = useNavigate();
    const { setSession, status } = useAuth();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (status === 'authenticated') {
            navigate('/dashboard', { replace: true });
        }
    }, [navigate, status]);

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setError('');
        setIsSubmitting(true);

        try {
            const session = await loginUser({ email, password });
            setSession(session);
            navigate('/dashboard', { replace: true });
        } catch (requestError: unknown) {
            setError(getAuthErrorMessage(requestError, 'Unable to log in. Please try again.'));
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <main className="page-shell auth-page">
            <section className="panel auth-card">
                <p className="eyebrow">WELCOME BACK</p>
                <h1>Log in</h1>
                <p className="muted-copy">Continue to your training log.</p>

                <form className="auth-form" onSubmit={handleSubmit}>
                    <label className="form-field">
                        <span>Email</span>
                        <input
                            autoComplete="email"
                            onChange={(event) => setEmail(event.target.value)}
                            required
                            type="email"
                            value={email}
                        />
                    </label>
                    <label className="form-field">
                        <span>Password</span>
                        <input
                            autoComplete="current-password"
                            onChange={(event) => setPassword(event.target.value)}
                            required
                            type="password"
                            value={password}
                        />
                    </label>
                    {error && <p className="notice notice-error" role="alert">{error}</p>}
                    <button className="button button-primary" disabled={isSubmitting} type="submit">
                        {isSubmitting ? 'Logging in…' : 'Log in'}
                    </button>
                </form>

                <p className="auth-switch">
                    New to FORM? <Link to="/signup">Create an account</Link>
                </p>
            </section>
        </main>
    );
}


export default Login;