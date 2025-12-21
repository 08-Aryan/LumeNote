import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export interface PageNote {
    id: number;
    note_id: number;
    page_number: number;
    content: string;
    created_at: string;
    updated_at: string;
}

export const usePageNotes = (noteId: number | null) => {
    const queryClient = useQueryClient();

    const fetchPageNotes = async (): Promise<PageNote[]> => {
        if (!noteId) return [];
        const response = await axios.get(`${API_URL}/api/v1/notes/${noteId}/pages`, {
            withCredentials: true
        });
        return response.data;
    };

    const { data: pageNotes = [], isLoading } = useQuery({
        queryKey: ['pageNotes', noteId],
        queryFn: fetchPageNotes,
        enabled: !!noteId
    });

    const createPageNoteMutation = useMutation({
        mutationFn: async (data: { page_number: number; content: string }) => {
            if (!noteId) throw new Error("No active note");
            return axios.post(`${API_URL}/api/v1/notes/${noteId}/pages`, data, {
                withCredentials: true
            });
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['pageNotes', noteId] });
        }
    });

    const updatePageNoteMutation = useMutation({
        mutationFn: async ({ id, content }: { id: number; content: string }) => {
            if (!noteId) throw new Error("No active note");
            return axios.patch(`${API_URL}/api/v1/notes/${noteId}/pages/${id}`, { content }, {
                withCredentials: true
            });
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['pageNotes', noteId] });
        }
    });

    const deletePageNoteMutation = useMutation({
        mutationFn: async (id: number) => {
            if (!noteId) throw new Error("No active note");
            return axios.delete(`${API_URL}/api/v1/notes/${noteId}/pages/${id}`, {
                withCredentials: true
            });
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['pageNotes', noteId] });
        }
    });

    return {
        pageNotes,
        isLoading,
        createPageNote: createPageNoteMutation.mutateAsync,
        updatePageNote: updatePageNoteMutation.mutateAsync,
        deletePageNote: deletePageNoteMutation.mutateAsync,
        isCreating: createPageNoteMutation.isPending,
        isUpdating: updatePageNoteMutation.isPending,
        isDeleting: deletePageNoteMutation.isPending
    };
};
