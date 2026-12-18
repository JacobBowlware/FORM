import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL?.replace(/\/$/, '');
const AUTH_URL = `${API_URL}/auth`;

export interface AuthResponse {
    accessToken: string;
    user: {
        id: string;
        email: string;
    };
}

export interface AuthCredentials {
    email: string;
    password: string;
}

const requireApiUrl = () => {
    if (!API_URL) {
        throw new Error('REACT_APP_API_URL is not configured.');
    }
};

export const authUser = async () => {
    requireApiUrl();

    const response = await axios.get(`${AUTH_URL}/getUser`, {
        withCredentials: true,
    });
    return response.data;
};

export const refreshUserToken = async (): Promise<AuthResponse> => {
    requireApiUrl();

    const response = await axios.get<AuthResponse>(
        `${AUTH_URL}/refresh`,
        { withCredentials: true }
    );
    return response.data;
};

export const loginUser = async (credentials: AuthCredentials): Promise<AuthResponse> => {
    requireApiUrl();

    const response = await axios.post<AuthResponse>(
        `${AUTH_URL}/login`,
        credentials,
        { withCredentials: true }
    );
    return response.data;
};

export const signupUser = async (credentials: AuthCredentials): Promise<AuthResponse> => {
    requireApiUrl();

    const response = await axios.post<AuthResponse>(
        `${AUTH_URL}/signup`,
        credentials,
        { withCredentials: true }
    );
    return response.data;
};

export const logoutUser = async (): Promise<void> => {
    requireApiUrl();

    await axios.post(`${AUTH_URL}/logout`, {}, { withCredentials: true });
};

export const getAuthErrorMessage = (error: unknown, fallback: string): string => {
    if (axios.isAxiosError<{ message?: string }>(error)) {
        return error.response?.data?.message ?? fallback;
    }
    return error instanceof Error ? error.message : fallback;
};

export const getAuthConfig = (accessToken: string) => {
    requireApiUrl();
    if (!accessToken) {
        throw new Error('An access token is required to access workouts.');
    }

    return {
        headers: {
            Authorization: `Bearer ${accessToken}`,
        },
    };
};