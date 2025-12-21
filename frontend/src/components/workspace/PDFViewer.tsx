/**
 * PDFViewer - Embedded PDF display component.
 * Memoized to prevent re-renders when other views change.
 */
import { memo } from 'react';
import { FileX } from 'lucide-react';

interface PDFViewerProps {
    pdfUrl: string | null;
    title?: string;
}

const PDFViewer = memo(({ pdfUrl, title }: PDFViewerProps) => {
    if (!pdfUrl) {
        return (
            <div className="h-full w-full flex flex-col items-center justify-center bg-muted gap-4">
                <FileX className="h-12 w-12 text-muted-foreground" />
                <p className="text-muted-foreground">No PDF source available</p>
            </div>
        );
    }

    const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

    let displayUrl = pdfUrl;
    if (pdfUrl && pdfUrl.startsWith('local://')) {
        const relPath = pdfUrl.replace('local://', '');
        displayUrl = `${API_URL}/uploads/${relPath}`;
    }

    return (
        <iframe
            src={displayUrl}
            className="h-full w-full border-0"
            title={title || "PDF Viewer"}
            loading="lazy"
        />
    );
});
PDFViewer.displayName = 'PDFViewer';

export default PDFViewer;
