import { render, screen, fireEvent } from '@testing-library/react';
import { vi, describe, it, expect, beforeEach } from 'vitest';
import Login from '../pages/Login';
import { BrowserRouter } from 'react-router-dom';

// Mock dependencies
vi.mock('../api', () => ({
    authApi: {
        login: vi.fn(),
        register: vi.fn(),
        getMe: vi.fn(),
    },
}));

const mockSetUser = vi.fn();
vi.mock('@/store', () => {
    const useAppStoreMock = vi.fn((selector) => selector({ setUser: mockSetUser }));
    Object.assign(useAppStoreMock, {
        getState: () => ({ user: null }),
        setState: vi.fn(),
        subscribe: vi.fn(),
    });
    return { useAppStore: useAppStoreMock };
});

const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
    const actual = await vi.importActual('react-router-dom');
    return {
        ...actual,
        useNavigate: () => mockNavigate,
    };
});

describe('Login Component', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('renders login form by default', () => {
        render(
            <BrowserRouter>
                <Login />
            </BrowserRouter>
        );
        expect(screen.getByText(/welcome back/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /sign in/i })).toBeInTheDocument();
    });

    it('switches to register mode', () => {
        render(
            <BrowserRouter>
                <Login />
            </BrowserRouter>
        );
        fireEvent.click(screen.getByRole('button', { name: /register/i }));
        expect(screen.getByRole('heading', { name: /create account/i })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /create account/i })).toBeInTheDocument();
    });

    // Add more tests for submission logic later if needed
});
