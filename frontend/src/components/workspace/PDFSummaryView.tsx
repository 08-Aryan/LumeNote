import { useMemo } from 'react';
import type { PageNote } from '@/hooks/usePageNotes';
import { FileText, ArrowRight } from 'lucide-react';

interface PDFSummaryViewProps {
    pageNotes: PageNote[];
    onNavigate: (pageNumber: number) => void;
    onClose: () => void;
}

export const PDFSummaryView = ({ pageNotes, onNavigate, onClose }: PDFSummaryViewProps) => {
    // Group notes by page
    const groupedNotes = useMemo(() => {
        const groups: Record<number, PageNote[]> = {};
        pageNotes.forEach(note => {
            if (!groups[note.page_number]) {
                groups[note.page_number] = [];
            }
            groups[note.page_number].push(note);
        });

        // Sort by page number
        return Object.entries(groups)
            .sort(([a], [b]) => Number(a) - Number(b))
            .map(([page, notes]) => ({
                page: Number(page),
                notes
            }));
    }, [pageNotes]);

    return (
        <div className="fixed inset-0 bg-background/98 backdrop-blur-sm z-50 flex flex-col fade-in">
            <div className="h-14 border-b border-border flex items-center justify-between px-6 bg-card/50">
                <div className="flex items-center gap-2 font-semibold">
                    <FileText className="h-5 w-5 text-primary" />
                    <span>Notes Summary</span>
                    <span className="text-muted-foreground font-normal ml-2">
                        ({pageNotes.length} notes)
                    </span>
                </div>
                <button
                    onClick={onClose}
                    className="px-4 py-1.5 rounded-lg bg-secondary text-secondary-foreground hover:bg-secondary/80 transition-colors text-sm font-medium"
                >
                    Return to PDF
                </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 md:p-8 max-w-4xl mx-auto w-full">
                {groupedNotes.length === 0 ? (
                    <div className="text-center text-muted-foreground py-12">
                        <p className="text-lg">No notes yet.</p>
                        <p className="text-sm">Add notes to pages while reading to see them here.</p>
                    </div>
                ) : (
                    <div className="space-y-8">
                        {groupedNotes.map(group => (
                            <div key={group.page} className="relative pl-8 border-l-2 border-primary/20 hover:border-primary transition-colors">
                                <button
                                    onClick={() => onNavigate(group.page)}
                                    className="absolute -left-[1.35rem] top-0 h-10 w-10 rounded-full border-4 border-background bg-primary/10 text-primary flex items-center justify-center font-bold text-sm shadow-sm hover:bg-primary hover:text-primary-foreground transition-all group"
                                >
                                    {group.page}
                                </button>

                                <div className="space-y-3 pt-1">
                                    {group.notes.map(note => (
                                        <div
                                            key={note.id}
                                            onClick={() => onNavigate(group.page)}
                                            className="bg-card border border-border rounded-lg p-4 shadow-sm hover:shadow-md hover:border-primary/50 cursor-pointer transition-all group"
                                        >
                                            <p className="text-sm md:text-base leading-relaxed text-foreground/90">
                                                {note.content}
                                            </p>
                                            <div className="mt-2 flex items-center justify-end opacity-0 group-hover:opacity-100 transition-opacity">
                                                <span className="text-xs text-primary flex items-center gap-1">
                                                    Go to Page {group.page} <ArrowRight size={12} />
                                                </span>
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
    );
};
