import { Link, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import GoogleSignIn from '../components/GoogleSignIn';

export default function LoginPage() {
    const { user, sessionExpired } = useAuth();
    const from = useLocation().state?.from;
    // The page that sent the user here, so signing in takes them back to it
    const returnTo = from ? `${from.pathname}${from.search}${from.hash}` : null;

    // Redirect declaratively; calling navigate() during render is a React anti-pattern
    if (user) {
        return <Navigate to={returnTo || '/'} replace />;
    }

    return (
        <div className="min-h-[calc(100vh-140px)] flex items-center justify-center px-4 py-16">
            <div className="w-full max-w-md text-center">
                <h1 className="text-3xl sm:text-4xl font-bold text-ink-950">Sign in to PathPrism</h1>
                {sessionExpired ? (
                    <p role="status" className="text-ink-700 text-base sm:text-lg mt-4 leading-relaxed">
                        Your session has expired. Please sign in again.
                    </p>
                ) : (
                    <p className="text-ink-700 text-base sm:text-lg mt-4 leading-relaxed">
                        Take the career quiz, see the careers that match you, and save your
                        learning roadmaps in one place.
                    </p>
                )}

                <div className="mt-10">
                    <GoogleSignIn redirectTo={returnTo || '/quiz'} />
                </div>

                <p className="text-sm text-ink-600 mt-6">
                    By signing in, you agree to our Terms of Service and Privacy Policy.
                </p>

                <Link
                    to="/"
                    className="inline-block mt-10 text-base font-medium text-primary-600 hover:text-primary-800 underline underline-offset-4 transition-colors"
                >
                    Back to home
                </Link>
            </div>
        </div>
    );
}
