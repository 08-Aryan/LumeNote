import { useMemo } from 'react';
import { FileText, BookOpen, ArrowRight, X } from 'lucide-react';

interface PageNoteWithContext {
    id: number;
    note_id: number;
    page_number: number;
    content: string;
    created_at: string;
    parentNoteId: number;
}

interface NoteInfo {
    id: number;
    title: string;
}

interface BookSummaryViewProps {
    bookTitle: string;
    notes: NoteInfo[];
    allPageNotes: PageNoteWithContext[];
    onNavigate: (noteId: number, pageNumber: number) => void;
    onClose: () => void;
}

export const BookSummaryView = ({
    bookTitle,
    notes,
    allPageNotes,
    onNavigate,
    onClose
}: BookSummaryViewProps) => {
    // Group notes by parent note, then by page
    const groupedByNote = useMemo(() => {
        const groups: Record<number, { noteTitle: string; pageGroups: Record<number, PageNoteWithContext[]> }> = {};

        allPageNotes.forEach(pn => {
            if (!groups[pn.parentNoteId]) {
                const noteInfo = notes.find(n => n.id === pn.parentNoteId);
                groups[pn.parentNoteId] = {
                    noteTitle: noteInfo?.title || 'Untitled',
                    pageGroups: {}
                };
            }
            if (!groups[pn.parentNoteId].pageGroups[pn.page_number]) {
                groups[pn.parentNoteId].pageGroups[pn.page_number] = [];
            }
            groups[pn.parentNoteId].pageGroups[pn.page_number].push(pn);
        });

        // Convert to sorted array
        return Object.entries(groups)
            .map(([noteId, data]) => ({
                noteId: Number(noteId),
                noteTitle: data.noteTitle,
                pages: Object.entries(data.pageGroups)
                    .sort(([a], [b]) => Number(a) - Number(b))
                    .map(([page, notes]) => ({
                        page: Number(page),
                        notes
                    }))
            }));
    }, [allPageNotes, notes]);

    return (
        <div className="fixed inset-0 bg-background/98 backdrop-blur-sm z-50 flex flex-col fade-in">
            {/* Header */}
            <div className="h-16 border-b border-border flex items-center justify-between px-6 bg-card/50 shrink-0">
                <div className="flex items-center gap-3">
                    <BookOpen className="h-6 w-6 text-primary" />
                    <div>
                        <h1 className="font-bold text-lg">{bookTitle}</h1>
                        <p className="text-xs text-muted-foreground">
                            {allPageNotes.length} notes across {notes.length} documents
                        </p>
                    </div>
                </div>
                <button
                    onClick={onClose}
                    className="p-2 hover:bg-muted rounded-full transition-colors"
                >
                    <X size={20} />
                </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-4 md:p-8">
                <div className="max-w-4xl mx-auto">
                    {groupedByNote.length === 0 ? (
                        <div className="text-center py-20">
                            <FileText className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
                            <p className="text-lg text-muted-foreground">No page notes in this book yet.</p>
                            <p className="text-sm text-muted-foreground/70 mt-1">
                                Open a PDF and add notes to pages to see them here.
                            </p>
                        </div>
                    ) : (
                        <div className="space-y-10">
                            {groupedByNote.map(noteGroup => (
                                <div key={noteGroup.noteId} className="bg-card rounded-xl border border-border shadow-sm overflow-hidden">
                                    {/* Note Header */}
                                    <div className="bg-muted/30 px-6 py-4 border-b border-border">
                                        <div className="flex items-center gap-2">
                                            <FileText className="h-5 w-5 text-primary" />
                                            <h2 className="font-semibold text-lg">{noteGroup.noteTitle}</h2>
                                        </div>
                                        <p className="text-xs text-muted-foreground mt-1">
                                            {noteGroup.pages.reduce((sum, p) => sum + p.notes.length, 0)} notes on {noteGroup.pages.length} pages
                                        </p>
                                    </div>

                                    {/* Pages */}
                                    <div className="p-6 space-y-6">
                                        {noteGroup.pages.map(pageGroup => (
                                            <div key={pageGroup.page} className="relative pl-8 border-l-2 border-primary/20 hover:border-primary transition-colors">
                                                <button
                                                    onClick={() => onNavigate(noteGroup.noteId, pageGroup.page)}
                                                    className="absolute -left-[1.35rem] top-0 h-10 w-10 rounded-full border-4 border-card bg-primary/10 text-primary flex items-center justify-center font-bold text-sm shadow-sm hover:bg-primary hover:text-primary-foreground transition-all"
                                                >
                                                    {pageGroup.page}
                                                </button>

                                                <div className="space-y-3 pt-1">
                                                    {pageGroup.notes.map(note => (
                                                        <div
                                                            key={note.id}
                                                            onClick={() => onNavigate(noteGroup.noteId, pageGroup.page)}
                                                            className="bg-background border border-border/50 rounded-lg p-4 hover:shadow-md hover:border-primary/50 cursor-pointer transition-all group"
                                                        >
                                                            <p className="text-sm md:text-base leading-relaxed text-foreground/90">
                                                                {note.content}
                                                            </p>
                                                            <div className="mt-2 flex items-center justify-between">
                                                                <span className="text-xs text-muted-foreground">
                                                                    {new Date(note.created_at).toLocaleDateString()}
                                                                </span>
                                                                <span className="text-xs text-primary flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                                    Go to Page {pageGroup.page} <ArrowRight size={12} />
                                                                </span>
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
