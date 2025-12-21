import { useState, useMemo } from 'react';
import type { PageNote } from '@/hooks/usePageNotes';
import { Trash2, Pencil, Plus, MessageSquare } from 'lucide-react';

interface ContextualSidebarProps {
    pageNumber: number;
    pageNotes: PageNote[];
    onCreate: (content: string) => Promise<void>;
    onUpdate: (id: number, content: string) => Promise<void>;
    onDelete: (id: number) => Promise<void>;
}

export const ContextualSidebar = ({
    pageNumber,
    pageNotes,
    onCreate,
    onUpdate,
    onDelete
}: ContextualSidebarProps) => {
    // Filter notes for this page
    const currentPageNotes = useMemo(() =>
        pageNotes.filter(n => n.page_number === pageNumber),
        [pageNotes, pageNumber]
    );

    const [isCreating, setIsCreating] = useState(false);
    const [newContent, setNewContent] = useState('');
    const [editingId, setEditingId] = useState<number | null>(null);
    const [editContent, setEditContent] = useState('');

    const handleCreate = async () => {
        if (!newContent.trim()) return;
        await onCreate(newContent);
        setNewContent('');
        setIsCreating(false);
    };

    const startEdit = (note: PageNote) => {
        setEditingId(note.id);
        setEditContent(note.content);
    };

    const handleUpdate = async (id: number) => {
        if (!editContent.trim()) return;
        await onUpdate(id, editContent);
        setEditingId(null);
    };

    return (
        <div className="h-full flex flex-col">
            {/* Notes List */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {/* Empty state */}
                {currentPageNotes.length === 0 && !isCreating && (
                    <div className="flex flex-col items-center justify-center py-12 text-center">
                        <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
                            <MessageSquare className="h-8 w-8 text-muted-foreground" />
                        </div>
                        <p className="text-muted-foreground text-sm mb-1">No notes on this page</p>
                        <p className="text-muted-foreground/60 text-xs">Click the button below to add one</p>
                    </div>
                )}

                {/* Create Form */}
                {isCreating && (
                    <div className="bg-primary/5 border-2 border-primary/20 rounded-xl p-4 animate-in fade-in slide-in-from-top-2">
                        <label htmlFor="new-note-content" className="sr-only">Note content</label>
                        <textarea
                            id="new-note-content"
                            name="new-note-content"
                            className="w-full text-sm bg-transparent outline-none resize-none min-h-[100px] placeholder:text-muted-foreground/50"
                            placeholder="Write your note here..."
                            value={newContent}
                            onChange={(e) => setNewContent(e.target.value)}
                            autoFocus
                        />
                        <div className="flex justify-end gap-2 mt-3 pt-3 border-t border-border">
                            <button
                                onClick={() => { setIsCreating(false); setNewContent(''); }}
                                className="px-3 py-1.5 text-sm rounded-lg hover:bg-muted text-muted-foreground transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleCreate}
                                disabled={!newContent.trim()}
                                className="px-4 py-1.5 text-sm rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50 transition-colors"
                            >
                                Save Note
                            </button>
                        </div>
                    </div>
                )}

                {/* Notes List */}
                {currentPageNotes.map(note => (
                    <div
                        key={note.id}
                        className="bg-white border border-border rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow group"
                    >
                        {editingId === note.id ? (
                            <>
                                <label htmlFor={`edit-note-${note.id}`} className="sr-only">Edit note content</label>
                                <textarea
                                    id={`edit-note-${note.id}`}
                                    name={`edit-note-${note.id}`}
                                    className="w-full text-sm bg-transparent outline-none resize-none min-h-[80px]"
                                    value={editContent}
                                    onChange={(e) => setEditContent(e.target.value)}
                                    autoFocus
                                />
                                <div className="flex justify-end gap-2 mt-3 pt-3 border-t border-border">
                                    <button
                                        onClick={() => setEditingId(null)}
                                        className="px-3 py-1.5 text-sm rounded-lg hover:bg-muted text-muted-foreground transition-colors"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        onClick={() => handleUpdate(note.id)}
                                        className="px-4 py-1.5 text-sm rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
                                    >
                                        Update
                                    </button>
                                </div>
                            </>
                        ) : (
                            <>
                                <p className="text-sm leading-relaxed whitespace-pre-wrap text-foreground/90">
                                    {note.content}
                                </p>
                                <div className="flex items-center justify-between mt-3 pt-3 border-t border-border/50">
                                    <span className="text-xs text-muted-foreground">
                                        {new Date(note.created_at).toLocaleDateString()}
                                    </span>
                                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <button
                                            onClick={() => startEdit(note)}
                                            className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                                            title="Edit"
                                        >
                                            <Pencil size={14} />
                                        </button>
                                        <button
                                            onClick={() => onDelete(note.id)}
                                            className="p-1.5 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors"
                                            title="Delete"
                                        >
                                            <Trash2 size={14} />
                                        </button>
                                    </div>
                                </div>
                            </>
                        )}
                    </div>
                ))}
            </div>

            {/* Add Note Button - Fixed at bottom */}
            {!isCreating && (
                <div className="p-4 border-t border-border bg-muted/30">
                    <button
                        onClick={() => setIsCreating(true)}
                        className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 transition-colors font-medium text-sm shadow-sm"
                    >
                        <Plus size={18} />
                        Add Note to Page {pageNumber}
                    </button>
                </div>
            )}
        </div>
    );
};
