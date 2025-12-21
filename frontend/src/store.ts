/**
 * LumeNote Global State Store (Zustand)
 * Synchronized state for Books, Notes, and User data.
 */
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// Re-export types for convenience
export type { User, Book, Note, NoteType, NoteStatus } from './types';
import type { User, Book, Note } from './types';


// State interface
interface AppState {
    // Auth
    user: User | null;
    isAuthenticated: boolean;

    // Data
    books: Book[];
    notes: Note[];

    // UI State
    activeBookId: number | null;
    activeNoteId: number | null;
    sidebarOpen: boolean;

    // Actions - Auth
    setUser: (user: User | null) => void;
    logout: () => void;

    // Actions - Books
    setBooks: (books: Book[]) => void;
    addBook: (book: Book) => void;
    updateBook: (id: number, updates: Partial<Book>) => void;
    removeBook: (id: number) => void;

    // Actions - Notes
    setNotes: (notes: Note[]) => void;
    addNote: (note: Note) => void;
    updateNote: (id: number, updates: Partial<Note>) => void;
    removeNote: (id: number) => void;

    // Actions - UI
    setActiveBook: (id: number | null) => void;
    setActiveNote: (id: number | null) => void;
    toggleSidebar: () => void;
}

export const useAppStore = create<AppState>()(
    persist(
        (set) => ({
            // Initial state
            user: null,
            isAuthenticated: false,
            books: [],
            notes: [],
            activeBookId: null,
            activeNoteId: null,
            sidebarOpen: true,

            // Auth actions
            setUser: (user) => set({ user, isAuthenticated: !!user }),
            logout: () => set({
                user: null,
                isAuthenticated: false,
                books: [],
                notes: [],
                activeBookId: null,
                activeNoteId: null
            }),

            // Book actions
            setBooks: (books) => set({ books }),
            addBook: (book) => set((state) => ({
                books: [...state.books, book]
            })),
            updateBook: (id, updates) => set((state) => ({
                books: state.books.map((b) =>
                    b.id === id ? { ...b, ...updates } : b
                )
            })),
            removeBook: (id) => set((state) => ({
                books: state.books.filter((b) => b.id !== id),
                notes: state.notes.filter((n) => n.book_id !== id),
                activeBookId: state.activeBookId === id ? null : state.activeBookId
            })),

            // Note actions
            setNotes: (notes) => set({ notes }),
            addNote: (note) => set((state) => ({
                notes: [...state.notes, note]
            })),
            updateNote: (id, updates) => set((state) => ({
                notes: state.notes.map((n) =>
                    n.id === id ? { ...n, ...updates } : n
                )
            })),
            removeNote: (id) => set((state) => ({
                notes: state.notes.filter((n) => n.id !== id),
                activeNoteId: state.activeNoteId === id ? null : state.activeNoteId
            })),

            // UI actions
            setActiveBook: (id) => set({ activeBookId: id }),
            setActiveNote: (id) => set({ activeNoteId: id }),
            toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
        }),
        {
            name: 'lumenote-storage',
            partialize: (state) => ({
                user: state.user,
                isAuthenticated: state.isAuthenticated
            }),
        }
    )
);

import { useShallow } from 'zustand/react/shallow';

// Selectors for performance
export const useBooks = () => useAppStore((state) => state.books);
export const useNotes = () => useAppStore((state) => state.notes);
export const useActiveBook = () => useAppStore((state) =>
    state.books.find((b) => b.id === state.activeBookId)
);
export const useActiveNotes = () => useAppStore(useShallow((state) =>
    state.notes.filter((n) => n.book_id === state.activeBookId)
        .sort((a, b) => a.order_index.localeCompare(b.order_index))
));
export const useUser = () => useAppStore((state) => state.user);
export const useIsAuthenticated = () => useAppStore((state) => state.isAuthenticated);
