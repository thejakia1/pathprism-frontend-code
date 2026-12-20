import { createContext, useContext, useState, useEffect } from 'react';
import { authApi, SESSION_ENDED } from '../services/api';

const AuthContext = createContext(null);

// The previous user's quiz results and skill lists
function clearUserData() {
    localStorage.removeItem('latestQuizResults');
    Object.keys(localStorage)
        .filter((k) => k.startsWith('skills:'))
        .forEach((k) => localStorage.removeItem(k));
}

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [token, setToken] = useState(localStorage.getItem('token'));
    // True after the session ran out, so the sign-in page can say why
    const [sessionExpired, setSessionExpired] = useState(false);

    useEffect(() => {
        // The API client cleared the tokens: its refresh token was refused, or there was none
        const onSessionEnded = (e) => {
            clearUserData();
            setUser(null);
            setToken(null);
            setSessionExpired(e.detail.expired);
        };
        // Tokens live in localStorage, which every tab shares
        const onStorage = (e) => {
            if (e.key !== 'refresh_token' && e.key !== null) return;
            if (!localStorage.getItem('refresh_token')) {
                // Signed out, or the session ended, in another tab
                setUser(null);
                setToken(null);
            } else if (e.oldValue === null) {
                // Signed in in another tab
                setToken(localStorage.getItem('token'));
            }
        };
        window.addEventListener(SESSION_ENDED, onSessionEnded);
        window.addEventListener('storage', onStorage);
        return () => {
            window.removeEventListener(SESSION_ENDED, onSessionEnded);
            window.removeEventListener('storage', onStorage);
        };
    }, []);

    useEffect(() => {
        if (token) {
            fetchUserProfile();
        } else {
            setLoading(false);
        }
    }, [token]);

    const fetchUserProfile = async () => {
        try {
            const response = await authApi.getProfile();
            setUser(response.data);
        } catch (error) {
            console.error('Failed to fetch profile:', error);
            // Only a rejected token ends the session; a network or server error keeps it for the next visit.
            // A refused refresh token was already cleared by the API client
            if (error.response?.status === 401 || error.response?.status === 403) {
                localStorage.removeItem('token');
                localStorage.removeItem('refresh_token');
                setToken(null);
            }
        } finally {
            setLoading(false);
        }
    };

    const loginWithGoogle = async (googleToken) => {
        try {
            const response = await authApi.googleLogin(googleToken);
            const { access_token, refresh_token, user: userData } = response.data;

            // An expired session ends without logout, so drop anything cached for the previous account
            clearUserData();

            // Store both access and refresh tokens
            localStorage.setItem('token', access_token);
            localStorage.setItem('refresh_token', refresh_token);

            setToken(access_token);
            setUser(userData);
            setSessionExpired(false);

            return userData;
        } catch (error) {
            console.error('Login failed:', error);
            throw error;
        }
    };

    const logout = async () => {
        try {
            // Call logout endpoint to invalidate refresh token on server
            await authApi.logout();
        } catch (error) {
            console.error('Logout error:', error);
        } finally {
            // Clear tokens and the previous user's quiz results from localStorage
            localStorage.removeItem('token');
            localStorage.removeItem('refresh_token');
            clearUserData();
            setToken(null);
            setUser(null);
            setSessionExpired(false);
        }
    };

    const value = {
        user,
        loading,
        loginWithGoogle,
        logout,
        sessionExpired,
        isAuthenticated: !!user,
        isAdmin: user?.role === 'admin'
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
