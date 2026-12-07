import React, { FormEvent, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../provider/AuthProvider';
import { getAuthErrorMessage, signupUser } from '../services/AuthService';
import '../styles/Auth.css';

const Signup = () => {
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
            const session = await signupUser({ email, password });
            setSession(session);
            navigate('/dashboard', { replace: true });
        } catch (requestError: unknown) {
            setError(getAuthErrorMessage(requestError, 'Unable to create your account. Please try again.'));
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <main className="page-shell auth-page">
            <section className="panel auth-card">
                <p className="eyebrow">GET STARTED</p>
                <h1>Create an account</h1>
                <p className="muted-copy">Start keeping track of your training.</p>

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
                            autoComplete="new-password"
                            minLength={8}
                            onChange={(event) => setPassword(event.target.value)}
                            required
                            type="password"
                            value={password}
                        />
                    </label>
                    {error && <p className="notice notice-error" role="alert">{error}</p>}
                    <button className="button button-primary" disabled={isSubmitting} type="submit">
                        {isSubmitting ? 'Creating account…' : 'Create account'}
                    </button>
                </form>

                <p className="auth-switch">
                    Already have an account? <Link to="/login">Log in</Link>
                </p>
            </section>
        </main>
    );
}


export default Signup;