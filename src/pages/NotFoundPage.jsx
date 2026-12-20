import { Link } from 'react-router-dom';

export default function NotFoundPage() {
    return (
        <div className="min-h-[calc(100vh-140px)] flex items-center justify-center px-6 py-12">
            <div className="text-center max-w-md">
                <span className="section-label">Error 404</span>
                <h1 className="text-5xl font-bold font-mono accent-text mt-3 mb-4">Page not found</h1>
                <p className="text-ink-500 text-sm mb-8">
                    The page you are looking for does not exist or has been moved.
                </p>
                <Link to="/" className="btn-primary px-8 py-3 text-base">
                    Back to Home
                </Link>
            </div>
        </div>
    );
}
