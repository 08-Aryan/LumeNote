import { useState, useEffect } from 'react';

interface CreateNoteModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (title: string) => Promise<void>;
    isSubmitting: boolean;
    pendingFile: File | null;
}

export const CreateNoteModal = ({ isOpen, onClose, onSubmit, isSubmitting, pendingFile }: CreateNoteModalProps) => {
    const [title, setTitle] = useState('');

    useEffect(() => {
        if (isOpen) {
            // Apply logic to strip extension if file is present
            if (pendingFile) {
                // eslint-disable-next-line react-hooks/set-state-in-effect
                setTitle(pendingFile.name.replace('.pdf', '').replace(/[-_]/g, ' '));
            } else {
                setTitle('');
            }
        }
    }, [isOpen, pendingFile]);

    if (!isOpen) return null;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!title.trim()) return;
        await onSubmit(title);
    };

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 animate-in fade-in duration-200">
            <div className="bg-card border border-border rounded-xl p-6 w-full max-w-md shadow-xl animate-in zoom-in-95 duration-200">
                <h2 className="text-xl font-semibold mb-4 text-foreground">
                    {pendingFile ? 'Name Your PDF Note' : 'Create New Note'}
                </h2>
                {pendingFile && (
                    <p className="text-sm text-muted-foreground mb-4">
                        File: <span className="text-foreground font-medium">{pendingFile.name}</span>
                    </p>
                )}
                <form onSubmit={handleSubmit}>
                    <div className="space-y-4">
                        <div>
                            <label htmlFor="newNoteTitle" className="sr-only">Note Title</label>
                            <input
                                id="newNoteTitle"
                                name="title"
                                type="text"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                placeholder="Note title..."
                                className="w-full p-3 rounded-lg border border-input bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                                autoFocus
                                autoComplete="off"
                            />
                        </div>
                    </div>
                    <div className="flex gap-3 justify-end mt-6">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 text-muted-foreground hover:text-foreground transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={isSubmitting || !title.trim()}
                            className="bg-primary text-primary-foreground px-4 py-2 rounded-lg font-medium hover:opacity-90 transition-opacity disabled:opacity-50"
                        >
                            {isSubmitting ? 'Creating...' : (pendingFile ? 'Upload & Create' : 'Create')}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};
