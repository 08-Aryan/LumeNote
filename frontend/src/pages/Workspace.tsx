/**
 * Workspace - Main note viewing/editing area.
 * Uses modular components and handles loading states.
 */
import { useState, memo, useMemo, useCallback, useEffect } from 'react';
import { FileText, Loader2, Upload, Pencil, Trash2, BookOpen } from 'lucide-react';
import { useAppStore } from '@/store';
import { useNotes } from '@/hooks/useNotes';
import { useBookPageNotes } from '@/hooks/useBookPageNotes';
import { PDFViewer, MarkdownEditor } from '@/components/workspace';
import { BookSummaryView } from '@/components/workspace/BookSummaryView';

// Empty state
const EmptyState = memo(({ onUpload, isUploading }: {
    onUpload: (file: File) => void;
    isUploading: boolean;
}) => {
    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) onUpload(file);
    };

    return (
        <div className="h-full flex flex-col items-center justify-center gap-6 text-muted-foreground">
            <FileText className="h-16 w-16" />
            <div className="text-center">
                <p className="text-lg">Select a note to view</p>
                <p className="text-sm mt-1">or upload a PDF to get started</p>
            </div>
            <label className={`flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg cursor-pointer hover:bg-primary/90 transition-colors ${isUploading ? 'opacity-50 cursor-not-allowed' : ''}`}>
                {isUploading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                    <Upload className="h-4 w-4" />
                )}
                {isUploading ? 'Uploading...' : 'Upload PDF'}
                <input
                    type="file"
                    name="pdf-upload"
                    accept=".pdf"
                    onChange={handleFileChange}
                    disabled={isUploading}
                    className="hidden"
                    aria-label="Upload PDF"
                />
            </label>
        </div>
    );
});
EmptyState.displayName = 'EmptyState';

const Workspace = () => {
    const [editContent, setEditContent] = useState('');
    const [showBookSummary, setShowBookSummary] = useState(false);

    const activeNoteId = useAppStore((state) => state.activeNoteId);
    const activeBookId = useAppStore((state) => state.activeBookId);
    const notes = useAppStore((state) => state.notes);
    const books = useAppStore((state) => state.books);
    const setActiveNote = useAppStore((state) => state.setActiveNote);

    const { updateNote, deleteNote, uploadPdf, isUploading, error } = useNotes();

    // Get notes for current book
    const bookNotes = useMemo(() =>
        notes.filter(n => n.book_id === activeBookId),
        [notes, activeBookId]
    );

    const bookNoteIds = useMemo(() => bookNotes.map(n => n.id), [bookNotes]);

    // Get all page notes for the book
    const { allPageNotes } = useBookPageNotes(activeBookId, bookNoteIds);

    const activeBook = useMemo(() =>
        books.find(b => b.id === activeBookId),
        [books, activeBookId]
    );

    useEffect(() => {
        if (activeNoteId) {
            const note = notes.find(n => n.id === activeNoteId);
            // eslint-disable-next-line react-hooks/set-state-in-effect
            if (note) setEditContent(note.content || '');
        }
    }, [activeNoteId, notes]);

    const activeNote = useMemo(() =>
        notes.find((n) => n.id === activeNoteId),
        [notes, activeNoteId]
    );

    // Rename/Delete state
    const [showRenameModal, setShowRenameModal] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [renameTitle, setRenameTitle] = useState('');

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        if (activeNote) setRenameTitle(activeNote.title || '');
    }, [activeNote]);

    const handleSaveContent = useCallback(async () => {
        if (!activeNote) return;
        await updateNote(activeNote.id, { content: editContent });
    }, [activeNote, editContent, updateNote]);

    const handleUpload = useCallback(async (file: File) => {
        await uploadPdf(file, activeBookId || undefined);
    }, [uploadPdf, activeBookId]);

    const handleRenameNote = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!activeNote || !renameTitle.trim()) return;
        await updateNote(activeNote.id, { title: renameTitle });
        setShowRenameModal(false);
    };

    const handleDeleteNote = async () => {
        if (!activeNote) return;
        const success = await deleteNote(activeNote.id);
        if (success) {
            setActiveNote(null);
            setShowDeleteModal(false);
        }
    };

    // No active note - show empty state with book summary option
    if (!activeNote) {
        return (
            <div className="h-full flex flex-col">
                {/* Book Summary Button in header when no note selected */}
                {activeBook && (
                    <div className="h-12 border-b border-border flex items-center justify-between px-4 bg-card shrink-0">
                        <span className="text-muted-foreground">Select a note to view</span>
                        <button
                            onClick={() => setShowBookSummary(true)}
                            className="flex items-center gap-1.5 px-3 py-1.5 bg-primary/10 text-primary rounded-lg hover:bg-primary/20 transition-colors text-sm font-medium"
                            title="View Book Summary"
                        >
                            <BookOpen size={16} />
                            <span className="hidden sm:inline">Book Summary</span>
                        </button>
                    </div>
                )}

                <div className="flex-1">
                    <EmptyState onUpload={handleUpload} isUploading={isUploading} />
                </div>

                {/* Book Summary View */}
                {showBookSummary && activeBook && (
                    <BookSummaryView
                        bookTitle={activeBook.title}
                        notes={bookNotes.map(n => ({ id: n.id, title: n.title || 'Untitled' }))}
                        allPageNotes={allPageNotes}
                        onNavigate={(noteId) => {
                            setActiveNote(noteId);
                            setShowBookSummary(false);
                        }}
                        onClose={() => setShowBookSummary(false)}
                    />
                )}
            </div>
        );
    }

    const hasPdf = !!activeNote.pdf_source_url;

    return (
        <div className="flex flex-col h-full relative">
            {/* Error Banner */}
            {error && (
                <div className="px-4 py-2 bg-destructive/10 text-destructive text-sm border-b border-destructive/20">
                    {error}
                </div>
            )}

            {/* Workspace Header */}
            <div className="h-12 border-b border-border flex items-center justify-between px-4 bg-card shrink-0">
                <span className="font-medium truncate max-w-[50%]">
                    {activeNote.title || 'Untitled Note'}
                </span>

                <div className="flex items-center gap-4">
                    {/* Book Summary Button */}
                    <button
                        onClick={() => setShowBookSummary(true)}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-primary/10 text-primary rounded-lg hover:bg-primary/20 transition-colors text-sm font-medium"
                        title="View Book Summary"
                    >
                        <BookOpen size={16} />
                        <span className="hidden sm:inline">Book Summary</span>
                    </button>

                    {/* Action Buttons */}
                    <div className="flex items-center gap-1 border-l border-border pl-2">
                        <button
                            onClick={() => setShowRenameModal(true)}
                            className="p-1.5 hover:bg-muted rounded text-muted-foreground hover:text-foreground transition-colors"
                            title="Rename Note"
                        >
                            <Pencil size={16} />
                        </button>
                        <button
                            onClick={() => setShowDeleteModal(true)}
                            className="p-1.5 hover:bg-destructive/10 rounded text-muted-foreground hover:text-destructive transition-colors"
                            title="Delete Note"
                        >
                            <Trash2 size={16} />
                        </button>
                    </div>
                </div>
            </div>

            {/* Content Area */}
            <div className="flex-1 relative" style={{ height: 'calc(100vh - 48px)' }}>
                {hasPdf ? (
                    <div className="h-full">
                        <PDFViewer
                            pdfUrl={activeNote.pdf_source_url}
                            title={activeNote.title || undefined}
                            noteId={activeNote.id}
                        />
                    </div>
                ) : (
                    <MarkdownEditor
                        content={editContent}
                        onChange={setEditContent}
                        onSave={handleSaveContent}
                    />
                )}
            </div>

            {/* Rename Modal */}
            {showRenameModal && (
                <div className="absolute inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-card border border-border rounded-xl p-6 w-full max-w-md shadow-xl">
                        <h2 className="text-xl font-semibold mb-4">Rename Note</h2>
                        <form onSubmit={handleRenameNote}>
                            <label htmlFor="renameNoteTitle" className="sr-only">Note Title</label>
                            <input
                                id="renameNoteTitle"
                                name="title"
                                type="text"
                                value={renameTitle}
                                onChange={(e) => setRenameTitle(e.target.value)}
                                className="w-full p-3 rounded-lg border border-input bg-background mb-4"
                                autoFocus
                            />
                            <div className="flex gap-3 justify-end">
                                <button type="button" onClick={() => setShowRenameModal(false)} className="px-4 py-2 text-muted-foreground">Cancel</button>
                                <button type="submit" className="bg-primary text-primary-foreground px-4 py-2 rounded-lg">Save</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            {showDeleteModal && (
                <div className="absolute inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-card border border-border rounded-xl p-6 w-full max-w-md shadow-xl">
                        <h2 className="text-xl font-semibold mb-2 text-destructive">Delete Note?</h2>
                        <p className="text-muted-foreground mb-6">
                            Are you sure you want to delete this note? This action cannot be undone.
                        </p>
                        <div className="flex gap-3 justify-end">
                            <button onClick={() => setShowDeleteModal(false)} className="px-4 py-2 text-muted-foreground">Cancel</button>
                            <button onClick={handleDeleteNote} className="bg-destructive text-destructive-foreground px-4 py-2 rounded-lg hover:bg-destructive/90">Delete</button>
                        </div>
                    </div>
                </div>
            )}

            {/* Book Summary View */}
            {showBookSummary && activeBook && (
                <BookSummaryView
                    bookTitle={activeBook.title}
                    notes={bookNotes.map(n => ({ id: n.id, title: n.title || 'Untitled' }))}
                    allPageNotes={allPageNotes}
                    onNavigate={(noteId) => {
                        setActiveNote(noteId);
                        setShowBookSummary(false);
                        // Note: Page navigation would require PDFViewer to accept initial page
                    }}
                    onClose={() => setShowBookSummary(false)}
                />
            )}
        </div>
    );
};

export default Workspace;
