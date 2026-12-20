import { useState } from 'react';
import { GoogleLogin } from '@react-oauth/google';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

function getLoginErrorMessage(error) {
    if (!error.response) {
        return "Can't reach the server. Check that the API is running and try again.";
    }
    if (error.response.status === 503) {
        return 'Our servers are having trouble right now. Please try again shortly.';
    }
    if (error.response.status === 401) {
        return "We couldn't verify your Google account. Please try again.";
    }
    return error.response.data?.detail || 'Login failed. Please try again.';
}

function SigningInDots() {
    return (
        <div
            role="status"
            aria-live="polite"
            className="flex items-center justify-center gap-1.5 h-10 w-full max-w-[360px] rounded-full border border-ink-300 bg-white"
        >
            {[0, 150, 300].map((delay) => (
                <span
                    key={delay}
                    className="w-2 h-2 rounded-full bg-primary-500 animate-dot-pulse"
                    style={{ animationDelay: `${delay}ms` }}
                />
            ))}
            <span className="sr-only">Signing in…</span>
        </div>
    );
}

export default function GoogleSignIn({ redirectTo = '/quiz', onSuccess }) {
    const { loginWithGoogle } = useAuth();
    const navigate = useNavigate();
    const [signingIn, setSigningIn] = useState(false);
    const [error, setError] = useState(null);

    const handleSuccess = async (credentialResponse) => {
        setError(null);
        setSigningIn(true);
        try {
            const user = await loginWithGoogle(credentialResponse.credential);
            if (onSuccess) {
                onSuccess(user);
            } else {
                navigate(redirectTo);
            }
        } catch (err) {
            console.error('Login error:', err);
            setError(getLoginErrorMessage(err));
            setSigningIn(false);
        }
    };

    const handleError = () => {
        console.error('Google Sign-In failed');
        setError('Google Sign-In failed. Please try again.');
    };

    return (
        <div className="flex flex-col items-center gap-3 min-h-[40px]">
            {signingIn ? (
                <SigningInDots />
            ) : (
                <GoogleLogin
                    onSuccess={handleSuccess}
                    onError={handleError}
                    theme="outline"
                    size="large"
                    text="continue_with"
                    shape="pill"
                    width="360"
                    logo_alignment="center"
                />
            )}
            {error && (
                <p role="alert" className="w-full max-w-[360px] px-3 py-2 rounded-lg bg-red-50 border border-red-200 text-sm text-center text-red-700 animate-fade-in">
                    {error}
                </p>
            )}
        </div>
    );
}
