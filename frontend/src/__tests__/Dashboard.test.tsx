import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { vi, describe, it, expect, beforeEach } from 'vitest';
import type { Mock } from 'vitest';
import { BrowserRouter } from 'react-router-dom';
import Dashboard from '../pages/Dashboard';
import { useBooks } from '@/store';
import { booksApi } from '@/api';

// Mock store module
vi.mock('@/store', () => {
    const defaultState = {
        user: { full_name: 'Test User', email: 'test@example.com' },
    };

    const useAppStoreMock = (selector?: (state: typeof defaultState) => unknown) => {
        const state = {
            setBooks: vi.fn(),
            setActiveBook: vi.fn(),
            user: defaultState.user
        };
        return selector ? selector(state) : state;
    };

    Object.assign(useAppStoreMock, {
        getState: () => defaultState,
        setState: vi.fn(),
        subscribe: vi.fn(),
    });

    return {
        useAppStore: useAppStoreMock,
        useBooks: vi.fn(),
    };
});

vi.mock('@/api', () => ({
    booksApi: {
        list: vi.fn().mockResolvedValue({ data: [] }),
        create: vi.fn().mockResolvedValue({ data: { id: 3, title: 'New Book', created_at: new Date().toISOString() } }),
        update: vi.fn(),
        delete: vi.fn(),
    },
}));

describe('Dashboard Component', () => {
    beforeEach(() => {
        vi.resetAllMocks();
        // Re-setup default API mocks using imported mock object
        (booksApi.list as Mock).mockResolvedValue({ data: [] });
        (booksApi.create as Mock).mockResolvedValue({ data: { id: 3, title: 'New Book', created_at: new Date().toISOString() } });
    });

    it('renders empty state when no books', async () => {
        (useBooks as Mock).mockImplementation(() => []);

        render(
            <BrowserRouter>
                <Dashboard />
            </BrowserRouter>
        );

        await waitFor(() => {
            expect(screen.getByRole('button', { name: /create your first book/i })).toBeInTheDocument();
        });
        expect(screen.getByText(/welcome, test user/i)).toBeInTheDocument();
    });

    it('renders list of books', async () => {
        const books = [
            { id: 1, title: 'Book 1', created_at: new Date().toISOString() },
            { id: 2, title: 'Book 2', created_at: new Date().toISOString() },
        ];
        (useBooks as Mock).mockImplementation(() => books);

        render(
            <BrowserRouter>
                <Dashboard />
            </BrowserRouter>
        );

        await waitFor(() => {
            expect(screen.getByText('Book 1')).toBeInTheDocument();
            expect(screen.getByText('Book 2')).toBeInTheDocument();
        });
    });

    it('opens new book modal', async () => {
        (useBooks as Mock).mockImplementation(() => []);

        render(
            <BrowserRouter>
                <Dashboard />
            </BrowserRouter>
        );

        // Wait for loading/empty state
        await waitFor(() => {
            expect(screen.getByRole('button', { name: /create your first book/i })).toBeInTheDocument();
        });

        // Click "Create Your First Book" button
        const createFirstBookBtn = screen.getByRole('button', { name: /create your first book/i });
        fireEvent.click(createFirstBookBtn);

        // Verify modal appears
        await waitFor(() => {
            expect(screen.getByText(/create new book/i)).toBeInTheDocument();
        });
        expect(screen.getByPlaceholderText(/book title/i)).toBeInTheDocument();
    });
});
