/**
 * MarkdownEditor - Simple markdown content editor.
 * For manual notes, not AI summaries.
 */
import { memo, useState, useCallback } from 'react';
import { Save, Edit3 } from 'lucide-react';

interface MarkdownEditorProps {
    content: string;
    onChange: (content: string) => void;
    onSave: () => Promise<void>;
    readOnly?: boolean;
}

const MarkdownEditor = memo(({
    content,
    onChange,
    onSave,
    readOnly = false
}: MarkdownEditorProps) => {
    const [isEditing, setIsEditing] = useState(false);
    const [isSaving, setIsSaving] = useState(false);

    const handleSave = useCallback(async () => {
        setIsSaving(true);
        try {
            await onSave();
            setIsEditing(false);
        } finally {
            setIsSaving(false);
        }
    }, [onSave]);

    if (readOnly || !isEditing) {
        return (
            <div className="h-full p-8 overflow-auto max-w-3xl mx-auto">
                <div className="flex justify-end mb-4">
                    {!readOnly && (
                        <button
                            onClick={() => setIsEditing(true)}
                            className="flex items-center gap-2 px-3 py-1.5 text-sm bg-muted hover:bg-muted/80 rounded transition-colors"
                        >
                            <Edit3 size={14} />
                            Edit
                        </button>
                    )}
                </div>
                <div className="prose dark:prose-invert max-w-none whitespace-pre-wrap">
                    {content || <span className="text-muted-foreground italic">No content yet. Click Edit to add notes.</span>}
                </div>
            </div>
        );
    }

    return (
        <div className="h-full flex flex-col p-4">
            <div className="flex justify-end mb-2 gap-2">
                <button
                    onClick={() => setIsEditing(false)}
                    className="px-3 py-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                    Cancel
                </button>
                <button
                    onClick={handleSave}
                    disabled={isSaving}
                    className="flex items-center gap-2 px-3 py-1.5 text-sm bg-primary text-primary-foreground rounded hover:bg-primary/90 disabled:opacity-50 transition-colors"
                >
                    <Save size={14} />
                    {isSaving ? 'Saving...' : 'Save'}
                </button>
            </div>
            <textarea
                name="content"
                aria-label="Markdown Note Content"
                value={content}
                onChange={(e) => onChange(e.target.value)}
                className="flex-1 w-full p-4 bg-background border rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-primary font-mono text-sm"
                placeholder="Write your notes here... Markdown is supported."
            />
        </div>
    );
});
MarkdownEditor.displayName = 'MarkdownEditor';

export default MarkdownEditor;
