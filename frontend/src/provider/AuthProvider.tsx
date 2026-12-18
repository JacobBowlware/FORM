import {
    createContext,
    useContext,
    useEffect,
    useState
} from "react";
import type { User } from "../models/User";
import { refreshUserToken } from "../services/AuthService";
import type { AuthResponse } from "../services/AuthService";


interface AuthContextType {
    status: 'loading' | 'authenticated' | 'unauthenticated';
    accessToken: string | null;
    user: User | null;
    setSession: (session: AuthResponse) => void;
    clearSession: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);


export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }  

    return context;
}

// Owns the session state and provides it to the rest of the app
export const AuthProvider = ({children} : {children: React.ReactNode}) => {
    const [token, setToken] = useState<string | null>(null);
    const [user, setUser] = useState<User | null>(null);
    const [status, setStatus] = useState<'loading' | 'authenticated' | 'unauthenticated'>('loading');

    const setSession = (session: AuthResponse) => {
        setToken(session.accessToken);
        setUser(session.user);
        setStatus('authenticated');
    };

    const clearSession = () => {
        setToken(null);
        setUser(null);
        setStatus('unauthenticated');
    };

    useEffect(() => {
        // Restore the session from the refresh cookie on app startup.
        const restoreSession = async () => {
            
            // TODO: Implement conditional logic here so we don't refresh token if we already have one?
            try {
                const response = await refreshUserToken();
                setSession(response);

            }
            catch {
                setToken(null);
                setUser(null);
                setStatus('unauthenticated');
            }
        };

        void restoreSession();
    }, []);

    // Return child component with our status, token and user fields
    return (
        <AuthContext.Provider value={{ status, accessToken: token, user, setSession, clearSession }}>
            {children}
        </AuthContext.Provider>
    )
}