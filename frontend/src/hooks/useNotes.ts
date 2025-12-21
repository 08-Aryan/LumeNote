/**
 * useNotes Hook - Manages note lifecycle with optimistic updates.
 * Demonstrates best practices for the PDF-to-Summary flow.
 */
import { useCallback, useState } from 'react';
import { useAppStore } from '@/store';
import type { Note } from '@/store';
import { notesApi } from '@/api';
import type { ApiError } from '@/api';

interface UseNotesReturn {
    // State
    notes: Note[];
    isLoading: boolean;
    isUploading: boolean;
    error: string | null;

    // Actions
    fetchNotes: (bookId?: number) => Promise<void>;
    createNote: (data: { title?: string; content?: string; order_index: string; book_id?: number }) => Promise<Note | null>;
    updateNote: (id: number, updates: Partial<Note>) => Promise<boolean>;
    deleteNote: (id: number) => Promise<boolean>;
    reorderNote: (id: number, newOrderIndex: string, expectedVersion: number) => Promise<boolean>;
    uploadPdf: (file: File, bookId?: number) => Promise<Note | null>;
    clearError: () => void;
}

export function useNotes(): UseNotesReturn {
    const [isLoading, setIsLoading] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const notes = useAppStore((state) => state.notes);
    const { setNotes, addNote, updateNote: updateNoteInStore, removeNote } = useAppStore();

    const clearError = useCallback(() => setError(null), []);

    /**
     * Fetch all notes, optionally filtered by book.
     */
    const fetchNotes = useCallback(async (bookId?: number) => {
        setIsLoading(true);
        setError(null);

        try {
            const response = await notesApi.list(bookId);
            setNotes(response.data);
        } catch (err) {
            const apiError = err as ApiError;
            setError(apiError.message);
        } finally {
            setIsLoading(false);
        }
    }, [setNotes]);

    /**
     * Create a new manual note.
     */
    const createNote = useCallback(async (data: {
        title?: string;
        content?: string;
        order_index: string;
        book_id?: number
    }): Promise<Note | null> => {
        setError(null);

        try {
            const response = await notesApi.create(data);
            const newNote = response.data as Note;
            addNote(newNote);
            return newNote;
        } catch (err) {
            const apiError = err as ApiError;
            setError(apiError.message);
            return null;
        }
    }, [addNote]);

    /**
     * Update a note with optimistic UI.
     */
    const updateNote = useCallback(async (
        id: number,
        updates: Partial<Note>
    ): Promise<boolean> => {
        setError(null);

        // Optimistic update
        const originalNote = notes.find(n => n.id === id);
        if (originalNote) {
            updateNoteInStore(id, updates);
        }

        try {
            await notesApi.update(id, { title: updates.title ?? undefined, content: updates.content ?? undefined });
            return true;
        } catch (err) {
            // Rollback on failure
            if (originalNote) {
                updateNoteInStore(id, originalNote);
            }
            const apiError = err as ApiError;
            setError(apiError.message);
            return false;
        }
    }, [notes, updateNoteInStore]);

    /**
     * Delete a note with optimistic UI.
     */
    const deleteNote = useCallback(async (id: number): Promise<boolean> => {
        setError(null);

        // Optimistic removal
        const originalNote = notes.find(n => n.id === id);
        removeNote(id);

        try {
            await notesApi.delete(id);
            return true;
        } catch (err) {
            // Rollback on failure
            if (originalNote) {
                addNote(originalNote);
            }
            const apiError = err as ApiError;
            setError(apiError.message);
            return false;
        }
    }, [notes, removeNote, addNote]);

    /**
     * Reorder a note with optimistic locking.
     * Handles 409 Conflict by refetching.
     */
    const reorderNote = useCallback(async (
        id: number,
        newOrderIndex: string,
        expectedVersion: number
    ): Promise<boolean> => {
        setError(null);

        // Optimistic update
        updateNoteInStore(id, { order_index: newOrderIndex });

        try {
            const response = await notesApi.reorder(id, newOrderIndex, expectedVersion);
            // Update with server's new version
            updateNoteInStore(id, { version: response.data.version });
            return true;
        } catch (err) {
            const apiError = err as ApiError;

            // Handle conflict - refetch notes
            if (apiError.status === 409) {
                setError('Note was modified. Refreshing...');
                await fetchNotes();
            } else {
                setError(apiError.message);
            }
            return false;
        }
    }, [updateNoteInStore, fetchNotes]);

    /**
     * Upload PDF for AI summarization.
     * Shows loading state, adds processing note optimistically.
     */
    const uploadPdf = useCallback(async (
        file: File,
        bookId?: number
    ): Promise<Note | null> => {
        setIsUploading(true);
        setError(null);

        try {
            const response = await notesApi.uploadPdf(file, bookId);
            const { note_id } = response.data;

            // Add processing note to store
            const processingNote: Note = {
                id: note_id,
                title: `Processing: ${file.name}`,
                type: 'SUMMARY',
                status: 'PROCESSING',
                content: null,
                order_index: 'a0',
                book_id: bookId || null,
                owner_id: 0, // Will be set by server
                pdf_source_url: null,
                version: 1,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString(),
            };

            addNote(processingNote);
            return processingNote;

        } catch (err) {
            const apiError = err as ApiError;
            setError(apiError.message);
            return null;
        } finally {
            setIsUploading(false);
        }
    }, [addNote]);




    return {
        notes,
        isLoading,
        isUploading,
        error,
        fetchNotes,
        createNote,
        updateNote,
        deleteNote,
        reorderNote,
        uploadPdf,
        clearError,
    };
}
