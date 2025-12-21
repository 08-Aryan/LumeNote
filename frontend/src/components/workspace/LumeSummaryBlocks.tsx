/**
 * LumeSummaryBlocks - Renders AI-generated summary with hide-if-empty logic.
 * Defensive component that handles null/empty sections gracefully.
 */
import { memo, useMemo } from 'react';
import { FileQuestion, AlertCircle, RefreshCw } from 'lucide-react';

interface KeyDefinition {
    term: string;
    def?: string;
    definition?: string;
}

interface Formula {
    name: string;
    latex: string;
}

interface QAItem {
    q: string;
    a: string;
}

interface Summary {
    title?: string;
    key_definitions?: KeyDefinition[];
    formulas?: Formula[];
    short_notes?: string[];
    qa?: QAItem[];
    error?: string;
}

interface LumeSummaryBlocksProps {
    content: string | null;
    title: string | null;
    status: 'PROCESSING' | 'READY' | 'FAILED';
    onRetry?: () => void;
    isRetrying?: boolean;
}

/**
 * Defensive JSON parser - handles malformed data gracefully.
 */
function parseSummary(content: string | null): Summary | null {
    if (!content) return null;

    try {
        const parsed = JSON.parse(content);
        return parsed;
    } catch {
        // Return content as raw text if not valid JSON
        return { short_notes: [content] };
    }
}

// Memoized section components
const DefinitionsSection = memo(({ definitions }: { definitions: KeyDefinition[] }) => (
    <section className="mb-8">
        <h2 className="text-xl font-semibold mb-4 text-primary flex items-center gap-2">
            📚 Key Definitions
        </h2>
        <div className="space-y-3">
            {definitions.map((def, i) => (
                <div key={i} className="p-4 border rounded-lg bg-card hover:shadow-sm transition-shadow">
                    <span className="font-medium text-foreground">{def.term}</span>
                    <p className="text-muted-foreground mt-1">
                        {def.def || def.definition || 'No definition provided'}
                    </p>
                </div>
            ))}
        </div>
    </section>
));
DefinitionsSection.displayName = 'DefinitionsSection';

const NotesSection = memo(({ notes }: { notes: string[] }) => (
    <section className="mb-8">
        <h2 className="text-xl font-semibold mb-4 text-primary flex items-center gap-2">
            📝 Summary Notes
        </h2>
        <ul className="space-y-2">
            {notes.map((note, i) => (
                <li key={i} className="flex gap-2">
                    <span className="text-primary">•</span>
                    <span className="text-foreground">{note}</span>
                </li>
            ))}
        </ul>
    </section>
));
NotesSection.displayName = 'NotesSection';

const FormulasSection = memo(({ formulas }: { formulas: Formula[] }) => (
    <section className="mb-8">
        <h2 className="text-xl font-semibold mb-4 text-primary flex items-center gap-2">
            🔢 Formulas
        </h2>
        <div className="space-y-3">
            {formulas.map((formula, i) => (
                <div key={i} className="p-4 border rounded-lg bg-accent/10 font-mono">
                    <span className="font-medium text-foreground">{formula.name}</span>
                    <pre className="mt-2 text-sm overflow-x-auto text-muted-foreground">
                        {formula.latex}
                    </pre>
                </div>
            ))}
        </div>
    </section>
));
FormulasSection.displayName = 'FormulasSection';

const QASection = memo(({ items }: { items: QAItem[] }) => (
    <section className="mb-8">
        <h2 className="text-xl font-semibold mb-4 text-primary flex items-center gap-2">
            ❓ Practice Questions
        </h2>
        <div className="space-y-4">
            {items.map((qa, i) => (
                <details key={i} className="p-4 border rounded-lg bg-card group cursor-pointer">
                    <summary className="font-medium list-none flex justify-between items-center">
                        <span>{qa.q}</span>
                        <span className="text-xs text-muted-foreground group-open:hidden">
                            Click to reveal
                        </span>
                    </summary>
                    <p className="mt-3 text-muted-foreground border-t pt-3">{qa.a}</p>
                </details>
            ))}
        </div>
    </section>
));
QASection.displayName = 'QASection';

const ErrorState = memo(({ message, onRetry, isRetrying }: {
    message: string;
    onRetry?: () => void;
    isRetrying?: boolean;
}) => (
    <div className="h-full flex flex-col items-center justify-center gap-4 text-center p-8">
        <AlertCircle className="h-12 w-12 text-destructive" />
        <div>
            <h3 className="font-medium text-lg">Processing Failed</h3>
            <p className="text-muted-foreground mt-1 max-w-md">{message}</p>
        </div>
        {onRetry && (
            <button
                onClick={onRetry}
                disabled={isRetrying}
                className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded hover:bg-primary/90 disabled:opacity-50"
            >
                <RefreshCw className={`h-4 w-4 ${isRetrying ? 'animate-spin' : ''}`} />
                {isRetrying ? 'Retrying...' : 'Retry Summary'}
            </button>
        )}
    </div>
));
ErrorState.displayName = 'ErrorState';

const EmptyState = memo(() => (
    <div className="h-full flex flex-col items-center justify-center gap-4 text-muted-foreground">
        <FileQuestion className="h-12 w-12" />
        <p>No content available</p>
    </div>
));
EmptyState.displayName = 'EmptyState';

/**
 * Main LumeSummaryBlocks Component
 */
const LumeSummaryBlocks = memo(({
    content,
    title,
    status,
    onRetry,
    isRetrying
}: LumeSummaryBlocksProps) => {
    const summary = useMemo(() => parseSummary(content), [content]);

    // Handle error state
    if (status === 'FAILED') {
        const errorMsg = summary?.error || 'AI summarization failed. Please try again.';
        return <ErrorState message={errorMsg} onRetry={onRetry} isRetrying={isRetrying} />;
    }

    // Handle empty state
    if (!summary) {
        return <EmptyState />;
    }

    // Check if all sections are empty
    const hasDefinitions = summary.key_definitions && summary.key_definitions.length > 0;
    const hasNotes = summary.short_notes && summary.short_notes.length > 0;
    const hasFormulas = summary.formulas && summary.formulas.length > 0;
    const hasQA = summary.qa && summary.qa.length > 0;
    const hasAnyContent = hasDefinitions || hasNotes || hasFormulas || hasQA;

    if (!hasAnyContent) {
        return <EmptyState />;
    }

    return (
        <div className="h-full p-8 overflow-auto max-w-3xl mx-auto">
            {/* Title */}
            <h1 className="text-3xl font-bold mb-6">
                {title || summary.title || 'AI Summary'}
            </h1>

            {/* Render sections - Hidden if empty */}
            {hasDefinitions && <DefinitionsSection definitions={summary.key_definitions!} />}
            {hasNotes && <NotesSection notes={summary.short_notes!} />}
            {hasFormulas && <FormulasSection formulas={summary.formulas!} />}
            {hasQA && <QASection items={summary.qa!} />}
        </div>
    );
});
LumeSummaryBlocks.displayName = 'LumeSummaryBlocks';

export default LumeSummaryBlocks;
