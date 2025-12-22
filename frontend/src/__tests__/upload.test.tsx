import { render, screen, fireEvent } from '@testing-library/react';
import { vi, describe, it, expect, beforeEach } from 'vitest';
import Workspace from '../pages/Workspace';

// Mock store
const mockSetActiveNote = vi.fn();
const mockActiveNoteId = null;
const mockNotes: Array<{ id: number; book_id: number; title: string }> = [];

vi.mock('@/store', () => {
    const useAppStoreMock = vi.fn((selector) => selector({
        activeNoteId: mockActiveNoteId,
        activeBookId: 1,
        notes: mockNotes,
        books: [],
        setActiveNote: mockSetActiveNote
    }));
    Object.assign(useAppStoreMock, {
        getState: () => ({
            activeNoteId: mockActiveNoteId,
            activeBookId: 1,
            notes: mockNotes,
            books: []
        }),
        setState: vi.fn(),
        subscribe: vi.fn(),
    });
    return { useAppStore: useAppStoreMock };
});

// Mock hook
const mockUploadPdf = vi.fn();

vi.mock('../hooks/useNotes', () => ({
    useNotes: () => ({
        updateNote: vi.fn(),
        deleteNote: vi.fn(),
        uploadPdf: mockUploadPdf,
        isUploading: false,
        error: null
    })
}));

vi.mock('../hooks/useBookPageNotes', () => ({
    useBookPageNotes: () => ({
        allPageNotes: [],
        isLoading: false
    })
}));

// Mock child components
vi.mock('../components/workspace', () => ({
    LumeSummaryBlocks: () => <div>Summary View</div>,
    PDFViewer: () => <div>PDF View</div>,
    MarkdownEditor: () => <div>Markdown Editor</div>,
}));

vi.mock('../components/ui/Skeleton', () => ({
    SummarySkeleton: () => <div>Loading...</div>,
}));

describe('Workspace Component', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('renders empty state with upload button when no note selected', () => {
        render(<Workspace />);

        expect(screen.getByText(/select a note to view/i)).toBeInTheDocument();
        expect(screen.getByText(/upload pdf/i)).toBeInTheDocument();
    });

    it('handles file upload selection', () => {
        render(<Workspace />);

        const file = new File(['dummy'], 'test.pdf', { type: 'application/pdf' });
        // Find input by labeling
        const input = screen.getByLabelText(/upload pdf/i);
        // Note: The input is inside the label, so clicking label or changing input works

        fireEvent.change(input, { target: { files: [file] } });

        expect(mockUploadPdf).toHaveBeenCalledTimes(1);
        expect(mockUploadPdf).toHaveBeenCalledWith(file, 1);
    });
});
