/**
 * App Layout with synchronized Sidebar and Streak check-in.
 */
import { useEffect, useCallback, useRef, useState } from 'react';
import { Outlet, useNavigate, Link } from 'react-router-dom';
import { BookOpen, FileText, Plus, Check, Menu, ChevronRight, Loader2, Pencil, Trash2, Power, UploadCloud } from 'lucide-react';
import { useAppStore, useBooks, useActiveNotes, useUser, useIsAuthenticated, useNotes as useStoreNotes } from '@/store';
import { booksApi, notesApi, authApi } from '@/api';
import { useStreak } from '@/hooks/useStreak';
import { useNotes } from '@/hooks/useNotes';
import { CreateBookModal } from './modals/CreateBookModal';
import { RenameBookModal } from './modals/RenameBookModal';
import { CreateNoteModal } from './modals/CreateNoteModal';
import { RenameNoteModal } from './modals/RenameNoteModal';
import { DeleteNoteModal } from './modals/DeleteNoteModal';

const AppLayout = () => {
    const navigate = useNavigate();
    const isAuthenticated = useIsAuthenticated();
    const user = useUser();
    const books = useBooks();
    const activeNotes = useActiveNotes();
    const notes = useStoreNotes();
    const hasFetched = useRef(false);

    const {
        activeBookId,
        sidebarOpen,
        setBooks,
        setNotes,
        setActiveBook,
        setActiveNote,
        setUser,
        toggleSidebar,
        logout: logoutStore
    } = useAppStore();

    // Hooks
    const { currentStreak, isCheckedInToday, checkIn } = useStreak();
    const { createNote: createNoteAction } = useNotes();

    // Refs
    const fileInputRef = useRef<HTMLInputElement>(null);
    const uploadBookIdRef = useRef<number | null>(null);

    // Local state for Modals
    const [showNewBookModal, setShowNewBookModal] = useState(false);
    const [isCreatingBook, setIsCreatingBook] = useState(false);

    const [bookToRename, setBookToRename] = useState<{ id: number, title: string } | null>(null);

    const [noteToRename, setNoteToRename] = useState<{ id: number, title: string } | null>(null);
    const [noteToDelete, setNoteToDelete] = useState<{ id: number, title: string } | null>(null);

    // New Note Modal state
    const [showNewNoteModal, setShowNewNoteModal] = useState(false);
    const [newNoteBookId, setNewNoteBookId] = useState<number | null>(null);
    const [isCreatingNote, setIsCreatingNote] = useState(false);
    const [pendingUploadFile, setPendingUploadFile] = useState<File | null>(null);


    // Fetch data on mount
    useEffect(() => {
        if (!isAuthenticated || hasFetched.current) return;
        hasFetched.current = true;

        const fetchData = async () => {
            try {
                const [userRes, booksRes, notesRes] = await Promise.all([
                    authApi.getMe(),
                    booksApi.list(),
                    notesApi.list()
                ]);
                setUser(userRes.data);
                setBooks(booksRes.data);
                setNotes(notesRes.data);
                checkIn();
            } catch (error) {
                console.error('Failed to fetch data:', error);
            }
        };

        fetchData();
    }, [isAuthenticated]);

    // Handle mobile responsiveness (close sidebar on route change on small screens)
    // For now simplistic approach: user manually toggles. 
    // But we can add window resize listener or use media query.

    const handleLogout = useCallback(async () => {
        try {
            await authApi.logout();
        } finally {
            logoutStore();
            navigate('/login');
        }
    }, [logoutStore, navigate]);

    // Book Actions
    const handleCreateBook = async (title: string) => {
        setIsCreatingBook(true);
        try {
            const res = await booksApi.create(title);
            setBooks([...books, res.data]);
            setShowNewBookModal(false);
            setActiveBook(res.data.id);
            navigate(`/book/${res.data.id}`);
        } catch (error) {
            console.error("Failed to create book", error);
        } finally {
            setIsCreatingBook(false);
        }
    };

    const handleRenameBook = async (title: string) => {
        if (!bookToRename) return;
        try {
            const res = await booksApi.update(bookToRename.id, title);
            setBooks(books.map(b => b.id === bookToRename.id ? res.data : b));
            setBookToRename(null);
        } catch (error) {
            console.error("Failed to rename book", error);
        }
    };

    // Upload PDF Action - Now shows modal for title
    const handleUploadClick = (bookId: number) => {
        uploadBookIdRef.current = bookId;
        fileInputRef.current?.click();
    };

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file || !uploadBookIdRef.current) return;

        // Show modal for title instead of immediate upload
        setPendingUploadFile(file);
        setNewNoteBookId(uploadBookIdRef.current);
        setShowNewNoteModal(true);

        // Reset input
        if (fileInputRef.current) fileInputRef.current.value = '';
        uploadBookIdRef.current = null;
    };

    // Note Actions - Now shows modal first
    const handleCreateNoteClick = (bookId: number) => {
        setNewNoteBookId(bookId);
        setPendingUploadFile(null);
        setShowNewNoteModal(true);
    };

    const handleCreateNote = async (title: string) => {
        if (!newNoteBookId) return;

        setIsCreatingNote(true);
        try {
            if (pendingUploadFile) {
                // Upload PDF with custom title
                const res = await notesApi.uploadPdf(pendingUploadFile, newNoteBookId);
                let newNote;
                if (res.data.id) {
                    newNote = res.data;
                } else if (res.data.note_id) {
                    const noteRes = await notesApi.get(res.data.note_id);
                    newNote = noteRes.data;
                }

                if (newNote) {
                    // Update the title
                    await notesApi.update(newNote.id, { title });
                    newNote.title = title;
                    setNotes([...notes, newNote]);
                    setActiveBook(newNoteBookId);
                    setActiveNote(newNote.id);
                    navigate(`/book/${newNoteBookId}`);
                }
            } else {
                // Create regular note
                const newNote = await createNoteAction({
                    title: title,
                    content: '',
                    order_index: `a${Date.now()}`,
                    book_id: newNoteBookId
                });

                if (newNote) {
                    setActiveBook(newNoteBookId);
                    setActiveNote(newNote.id);
                    navigate(`/book/${newNoteBookId}`);
                }
            }
        } catch (error) {
            console.error("Failed to create note", error);
        } finally {
            setIsCreatingNote(false);
            setShowNewNoteModal(false);
            setNewNoteBookId(null);
            setPendingUploadFile(null);
        }
    };

    const handleRenameNote = async (title: string) => {
        if (!noteToRename) return;
        try {
            const res = await notesApi.update(noteToRename.id, { title });
            // Using useNotes hook data directly since setNotes doesn't support functional updates
            // (books and notes variables are already from store via hooks)
            const updatedNotes = notes.map(n => n.id === noteToRename.id ? res.data : n);
            setNotes(updatedNotes);

            setNoteToRename(null);
        } catch (error) {
            console.error("Failed to rename note", error);
        }
    };

    const handleDeleteNote = async () => {
        if (!noteToDelete) return;
        try {
            await notesApi.delete(noteToDelete.id);
            const updatedNotes = notes.filter(n => n.id !== noteToDelete.id);
            setNotes(updatedNotes);

            setNoteToDelete(null);
            // If active note was deleted, activeNote logic is handled by store or should be cleared if needed
        } catch (error) {
            console.error("Failed to delete note", error);
        }
    };

    // Navigation handlers
    const handleBookClick = useCallback((bookId: number) => {
        setActiveBook(activeBookId === bookId ? null : bookId);
    }, [activeBookId, setActiveBook]);

    const handleNoteClick = useCallback((noteId: number) => {
        setActiveNote(noteId);
    }, [setActiveNote]);

    return (
        <div className="flex h-screen bg-background text-foreground overflow-hidden">
            {/* Sidebar */}
            {/* Responsive: On mobile, absolute position + backdrop. On desktop, relative. */}
            <div className={`
                fixed inset-y-0 left-0 z-40 bg-card/50 backdrop-blur-md border-r border-border transform transition-transform duration-300 ease-in-out
                ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
                lg:relative lg:translate-x-0
                ${sidebarOpen ? 'lg:w-72 xl:w-80' : 'lg:w-0 lg:border-none lg:overflow-hidden'}
                w-72
            `}>
                <div className="flex flex-col h-full w-72 lg:w-full">
                    <div className="p-4 flex-1 flex flex-col min-h-0">
                        <Link to="/dashboard" className="flex items-center gap-2 mb-6 shrink-0 hover:opacity-80 transition-opacity">
                            <BookOpen className="h-6 w-6 text-primary" />
                            <span className="font-bold text-lg">LumeNote</span>
                        </Link>

                        {/* Books Section */}
                        <div className="flex-1 overflow-y-auto pr-1">
                            <div className="flex items-center justify-between mb-2">
                                <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Books</span>
                                <button
                                    onClick={() => setShowNewBookModal(true)}
                                    className="p-1 hover:bg-muted rounded text-muted-foreground hover:text-foreground transition-colors"
                                    title="New Book"
                                >
                                    <Plus size={14} />
                                </button>
                            </div>
                            <nav className="space-y-1">
                                {books.map((book) => (
                                    <div key={book.id} className="group/book">
                                        <div className={`flex items-center justify-between w-full p-2 rounded text-sm transition-colors ${activeBookId === book.id ? 'bg-primary/10 text-primary' : 'hover:bg-muted'}`}>
                                            <button
                                                onClick={() => handleBookClick(book.id)}
                                                className="flex items-center gap-2 flex-1 min-w-0"
                                            >
                                                <ChevronRight
                                                    size={14}
                                                    className={`transition-transform shrink-0 ${activeBookId === book.id ? 'rotate-90' : ''}`}
                                                />
                                                <BookOpen size={14} className="shrink-0" />
                                                <span className="truncate">{book.title}</span>
                                            </button>

                                            {/* Hover Actions for Book */}
                                            <div className="flex gap-1 opacity-0 group-hover/book:opacity-100 transition-opacity">
                                                <button
                                                    onClick={() => {
                                                        setBookToRename({ id: book.id, title: book.title });
                                                    }}
                                                    className="p-1 hover:bg-background rounded"
                                                    title="Rename Book"
                                                >
                                                    <Pencil size={12} />
                                                </button>
                                                <button
                                                    onClick={() => handleCreateNoteClick(book.id)}
                                                    className="p-1 hover:bg-background rounded"
                                                    title="New Note"
                                                >
                                                    <Plus size={12} />
                                                </button>
                                                <button
                                                    onClick={() => handleUploadClick(book.id)}
                                                    className="p-1 hover:bg-background rounded"
                                                    title="Upload PDF"
                                                >
                                                    <UploadCloud size={12} />
                                                </button>
                                            </div>
                                        </div>

                                        {/* Notes under active book */}
                                        {activeBookId === book.id && (
                                            <div className="ml-6 mt-1 space-y-1 border-l border-border/50 pl-2">
                                                {activeNotes.length === 0 ? (
                                                    <div className="py-2 px-2 text-xs text-muted-foreground flex flex-col gap-2">
                                                        <span>No notes yet</span>
                                                        <button
                                                            onClick={() => handleCreateNoteClick(book.id)}
                                                            className="text-primary hover:underline self-start"
                                                        >
                                                            + Create Note
                                                        </button>
                                                    </div>
                                                ) : (
                                                    <>
                                                        {activeNotes.map((note) => (
                                                            <div key={note.id} className="group/note flex items-center justify-between w-full p-2 rounded text-sm hover:bg-muted text-left transition-colors">
                                                                <button
                                                                    onClick={() => handleNoteClick(note.id)}
                                                                    className="flex items-center gap-2 flex-1 min-w-0"
                                                                >
                                                                    {note.status === 'PROCESSING' ? (
                                                                        <Loader2 size={12} className="animate-spin text-primary shrink-0" />
                                                                    ) : (
                                                                        <FileText size={12} className="text-muted-foreground group-hover/note:text-foreground shrink-0" />
                                                                    )}
                                                                    <span className="truncate">{note.title || 'Untitled'}</span>
                                                                </button>

                                                                {/* Note Actions */}
                                                                <div className="flex gap-1 opacity-0 group-hover/note:opacity-100 transition-opacity">
                                                                    <button
                                                                        onClick={() => {
                                                                            setNoteToRename({ id: note.id, title: note.title || '' });
                                                                        }}
                                                                        className="p-1 hover:bg-background rounded text-muted-foreground"
                                                                        title="Rename Note"
                                                                    >
                                                                        <Pencil size={10} />
                                                                    </button>
                                                                    <button
                                                                        onClick={() => {
                                                                            setNoteToDelete({ id: note.id, title: note.title || '' });
                                                                        }}
                                                                        className="p-1 hover:bg-background rounded text-muted-foreground hover:text-destructive"
                                                                        title="Delete Note"
                                                                    >
                                                                        <Trash2 size={10} />
                                                                    </button>
                                                                </div>
                                                            </div>
                                                        ))}
                                                        <button
                                                            onClick={() => handleCreateNoteClick(book.id)}
                                                            className="w-full flex items-center gap-2 p-2 rounded text-sm text-muted-foreground hover:text-primary hover:bg-muted transition-colors"
                                                        >
                                                            <Plus size={12} />
                                                            <span>New Note</span>
                                                        </button>
                                                    </>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                ))}

                                {books.length === 0 && (
                                    <div className="text-sm text-muted-foreground py-4 text-center">
                                        <p className="mb-2">No books yet.</p>
                                        <button
                                            onClick={() => setShowNewBookModal(true)}
                                            className="text-primary hover:underline"
                                        >
                                            Create one
                                        </button>
                                    </div>
                                )}
                            </nav>
                        </div>
                    </div>
                </div>
            </div>

            {/* Sidebar Overlay for Mobile */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 bg-black/20 z-30 lg:hidden backdrop-blur-sm"
                    onClick={toggleSidebar}
                />
            )}

            {/* Main Content */}
            <main className="flex-1 flex flex-col min-w-0 bg-background/50">
                <header className="h-14 border-b border-border flex items-center px-4 justify-between flex-shrink-0 bg-card">
                    <div className="flex items-center gap-2">
                        <button
                            onClick={toggleSidebar}
                            className="p-2 hover:bg-muted rounded"
                            title="Toggle Sidebar"
                        >
                            <Menu size={20} />
                        </button>
                        <Link to="/dashboard" className="text-muted-foreground hover:text-foreground transition-colors font-medium">
                            Dashboard
                        </Link>
                    </div>
                    <div className="flex items-center gap-4">
                        {/* Streak Indicator */}
                        <div
                            className={`flex items-center gap-2 px-3 py-1 rounded-full transition-colors ${isCheckedInToday
                                ? 'bg-green-500/10 text-green-600'
                                : 'bg-muted text-muted-foreground'
                                }`}
                            title={isCheckedInToday ? 'Checked in today!' : 'Not checked in yet'}
                        >
                            <Check
                                size={14}
                                className={isCheckedInToday ? 'text-green-600' : 'text-muted-foreground'}
                            />
                            <span className="text-sm font-medium">
                                {currentStreak}
                            </span>
                        </div>

                        {/* User Menu */}
                        <div className="flex items-center gap-2">
                            <Link to="/profile" title="Profile Settings">
                                <div className="h-8 w-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-medium hover:opacity-80 transition-opacity">
                                    {user?.email?.charAt(0).toUpperCase() || 'U'}
                                </div>
                            </Link>
                            <button
                                onClick={handleLogout}
                                className="p-2 hover:bg-muted rounded text-destructive hover:text-destructive"
                                title="Exit"
                            >
                                <Power size={18} />
                            </button>
                        </div>
                    </div>
                </header>
                <div className="flex-1 overflow-auto">
                    <Outlet />
                </div>
            </main>

            {/* Modals */}
            <CreateBookModal
                isOpen={showNewBookModal}
                onClose={() => setShowNewBookModal(false)}
                onSubmit={handleCreateBook}
                isSubmitting={isCreatingBook}
            />

            <RenameBookModal
                isOpen={!!bookToRename}
                onClose={() => setBookToRename(null)}
                onSubmit={handleRenameBook}
                initialTitle={bookToRename?.title || ''}
            />

            <CreateNoteModal
                isOpen={showNewNoteModal}
                onClose={() => {
                    setShowNewNoteModal(false);
                    setPendingUploadFile(null);
                    setNewNoteBookId(null);
                }}
                onSubmit={handleCreateNote}
                isSubmitting={isCreatingNote}
                pendingFile={pendingUploadFile}
            />

            <RenameNoteModal
                isOpen={!!noteToRename}
                onClose={() => setNoteToRename(null)}
                onSubmit={handleRenameNote}
                initialTitle={noteToRename?.title || ''}
            />

            <DeleteNoteModal
                isOpen={!!noteToDelete}
                onClose={() => setNoteToDelete(null)}
                onConfirm={handleDeleteNote}
                noteTitle={noteToDelete?.title || ''}
            />
            {/* Hidden File Input */}
            <input
                type="file"
                name="file-upload"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept="application/pdf"
                className="hidden"
            />
        </div >
    );
};

export default AppLayout;
