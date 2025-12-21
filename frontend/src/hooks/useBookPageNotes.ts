import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import type { PageNote } from './usePageNotes';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export interface NoteWithPageNotes {
    noteId: number;
    pageNotes: PageNote[];
}

export const useBookPageNotes = (bookId: number | null, noteIds: number[]) => {
    const fetchAllPageNotes = async (): Promise<NoteWithPageNotes[]> => {
        if (!bookId || noteIds.length === 0) return [];

        // Fetch page notes for each note in parallel
        const results = await Promise.all(
            noteIds.map(async (noteId) => {
                try {
                    const response = await axios.get(`${API_URL}/api/v1/notes/${noteId}/pages`, {
                        withCredentials: true
                    });
                    return { noteId, pageNotes: response.data };
                } catch {
                    return { noteId, pageNotes: [] };
                }
            })
        );

        return results;
    };

    const { data: bookPageNotes = [], isLoading } = useQuery({
        queryKey: ['bookPageNotes', bookId, noteIds],
        queryFn: fetchAllPageNotes,
        enabled: !!bookId && noteIds.length > 0
    });

    // Flatten all page notes with note context
    const allPageNotes = bookPageNotes.flatMap(item =>
        item.pageNotes.map(pn => ({ ...pn, parentNoteId: item.noteId }))
    );

    return {
        bookPageNotes,
        allPageNotes,
        isLoading,
        totalNotes: allPageNotes.length
    };
};
