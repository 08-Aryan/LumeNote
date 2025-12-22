import { memo, useState, useRef, useCallback } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';
import { FileX, Sidebar as SidebarIcon, List, ZoomIn, ZoomOut, Loader2, X } from 'lucide-react';
import { usePageNotes } from '@/hooks/usePageNotes';
import { ContextualSidebar } from './ContextualSidebar';
import { PDFSummaryView } from './PDFSummaryView';

// Styles for react-pdf
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';

// Configure worker locally to match installed version exactly
import 'pdfjs-dist/build/pdf.worker.min.mjs';
pdfjs.GlobalWorkerOptions.workerSrc = new URL(
    'pdfjs-dist/build/pdf.worker.min.mjs',
    import.meta.url,
).toString();

interface PDFViewerProps {
    pdfUrl: string | null;
    title?: string;
    noteId?: number;
}

const PDFViewer = memo(({ pdfUrl, noteId }: PDFViewerProps) => {
    const [numPages, setNumPages] = useState<number | null>(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [scale, setScale] = useState(1.0);
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [showSummary, setShowSummary] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);
    const pageRefs = useRef<(HTMLDivElement | null)[]>([]);

    const { pageNotes, createPageNote, updatePageNote, deletePageNote } = usePageNotes(noteId || null);

    const onDocumentLoadSuccess = ({ numPages }: { numPages: number }) => {
        setNumPages(numPages);
        pageRefs.current = new Array(numPages).fill(null);
    };

    // Track current page based on scroll position
    const handleScroll = useCallback(() => {
        if (!containerRef.current || !numPages) return;

        const container = containerRef.current;


        // Find which page is most visible
        let maxVisiblePage = 1;
        let maxVisibleArea = 0;

        pageRefs.current.forEach((pageEl, index) => {
            if (!pageEl) return;
            const rect = pageEl.getBoundingClientRect();
            const containerRect = container.getBoundingClientRect();

            const visibleTop = Math.max(rect.top, containerRect.top);
            const visibleBottom = Math.min(rect.bottom, containerRect.bottom);
            const visibleArea = Math.max(0, visibleBottom - visibleTop);

            if (visibleArea > maxVisibleArea) {
                maxVisibleArea = visibleArea;
                maxVisiblePage = index + 1;
            }
        });

        if (maxVisiblePage !== currentPage) {
            setCurrentPage(maxVisiblePage);
        }
    }, [numPages, currentPage]);

    const jumpToPage = (page: number) => {
        if (page >= 1 && numPages && page <= numPages) {
            const pageEl = pageRefs.current[page - 1];
            if (pageEl) {
                pageEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
            setCurrentPage(page);
            setShowSummary(false);
        }
    };

    const handleCreateNote = async (content: string) => {
        await createPageNote({ page_number: currentPage, content });
    };

    const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

    let displayUrl = pdfUrl;
    if (pdfUrl && pdfUrl.startsWith('local://')) {
        const relPath = pdfUrl.replace('local://', '');
        displayUrl = `${API_URL}/uploads/${relPath}`;
    }

    if (!pdfUrl) {
        return (
            <div className="h-full w-full flex flex-col items-center justify-center bg-muted gap-4">
                <FileX className="h-12 w-12 text-muted-foreground" />
                <p className="text-muted-foreground">No PDF source available</p>
            </div>
        );
    }

    return (
        <div className="flex h-full w-full relative bg-gradient-to-br from-slate-100 to-slate-200">
            {/* Main PDF Area */}
            <div className="flex-1 flex flex-col relative h-full min-w-0">
                {/* Floating Toolbar */}
                <div className="absolute top-4 left-1/2 -translate-x-1/2 z-30 bg-white/95 backdrop-blur-sm rounded-full shadow-lg border border-border/50 px-3 py-2 flex items-center gap-2 md:px-4 md:gap-3">
                    {/* Page indicator */}
                    <span className="text-xs md:text-sm font-medium text-muted-foreground px-1 md:px-2">
                        Page {currentPage} of {numPages || '...'}
                    </span>

                    <div className="h-4 w-px bg-border" />

                    {/* Zoom controls */}
                    <button
                        onClick={() => setScale(s => Math.max(0.5, s - 0.15))}
                        className="p-1.5 hover:bg-muted rounded-full transition-colors"
                        title="Zoom Out"
                    >
                        <ZoomOut size={16} />
                    </button>
                    <span className="text-xs font-medium w-12 text-center">{Math.round(scale * 100)}%</span>
                    <button
                        onClick={() => setScale(s => Math.min(2.5, s + 0.15))}
                        className="p-1.5 hover:bg-muted rounded-full transition-colors"
                        title="Zoom In"
                    >
                        <ZoomIn size={16} />
                    </button>

                    <div className="h-4 w-px bg-border" />

                    {/* Action buttons */}
                    <button
                        onClick={() => setShowSummary(!showSummary)}
                        className={`p-1.5 rounded-full transition-colors ${showSummary ? 'bg-primary text-white' : 'hover:bg-muted'}`}
                        title="Notes Summary"
                    >
                        <List size={16} />
                    </button>
                    <button
                        onClick={() => setSidebarOpen(!sidebarOpen)}
                        className={`p-1.5 rounded-full transition-colors ${sidebarOpen ? 'bg-primary text-white' : 'hover:bg-muted'}`}
                        title="Page Notes"
                    >
                        <SidebarIcon size={16} />
                    </button>
                </div>

                <div
                    ref={containerRef}
                    onScroll={handleScroll}
                    className="flex-1 overflow-y-auto overflow-x-hidden"
                    style={{ height: 'calc(100vh - 60px)' }}
                >
                    <div className="flex flex-col items-center py-8 px-4 gap-4">
                        <Document
                            file={displayUrl}
                            onLoadSuccess={onDocumentLoadSuccess}
                            loading={
                                <div className="flex items-center gap-3 py-20 text-muted-foreground">
                                    <Loader2 className="animate-spin h-6 w-6" />
                                    <span className="text-lg">Loading PDF...</span>
                                </div>
                            }
                            error={
                                <div className="flex flex-col items-center gap-3 py-20 text-destructive">
                                    <FileX className="h-12 w-12" />
                                    <span className="text-lg">Failed to load PDF</span>
                                </div>
                            }
                        >
                            {numPages && Array.from({ length: numPages }, (_, index) => (
                                <div
                                    key={`page_${index + 1}`}
                                    ref={el => { pageRefs.current[index] = el; }}
                                    className="mb-4 shadow-xl rounded-sm overflow-hidden"
                                >
                                    <Page
                                        pageNumber={index + 1}
                                        scale={scale}
                                        renderTextLayer={true}
                                        renderAnnotationLayer={true}
                                        className="bg-white"
                                    />
                                    {/* Page number indicator */}
                                    <div className="bg-black/70 text-white text-xs py-1 px-3 text-center">
                                        Page {index + 1}
                                    </div>
                                </div>
                            ))}
                        </Document>
                    </div>
                </div>

                {/* Summary Overlay */}
                {showSummary && (
                    <PDFSummaryView
                        pageNotes={pageNotes}
                        onNavigate={jumpToPage}
                        onClose={() => setShowSummary(false)}
                    />
                )}
            </div>

            {/* Responsive Sidebar */}
            {sidebarOpen && noteId && (
                <>
                    {/* Mobile overlay backdrop */}
                    <div
                        className="fixed inset-0 bg-black/30 z-40 xl:hidden fade-in"
                        onClick={() => setSidebarOpen(false)}
                    />

                    {/* Sidebar panel */}
                    <div className="fixed right-0 top-0 h-full w-full max-w-sm md:max-w-md xl:relative xl:w-96 xl:max-w-none bg-card border-l border-border shadow-2xl z-50 flex flex-col slide-in-from-right">
                        {/* Sidebar header */}
                        <div className="h-14 border-b border-border flex items-center justify-between px-4 bg-muted/30 shrink-0">
                            <div>
                                <h3 className="font-semibold">Page Notes</h3>
                                <p className="text-xs text-muted-foreground">Page {currentPage}</p>
                            </div>
                            <button
                                onClick={() => setSidebarOpen(false)}
                                className="p-2 hover:bg-muted rounded-full transition-colors xl:hidden"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        {/* Sidebar content */}
                        <div className="flex-1 overflow-hidden">
                            <ContextualSidebar
                                pageNumber={currentPage}
                                pageNotes={pageNotes}
                                onCreate={handleCreateNote}
                                onUpdate={async (id, content) => { await updatePageNote({ id, content }); }}
                                onDelete={async (id) => { await deletePageNote(id); }}
                            />
                        </div>
                    </div>
                </>
            )}
        </div>
    );
});
PDFViewer.displayName = 'PDFViewer';

export default PDFViewer;
