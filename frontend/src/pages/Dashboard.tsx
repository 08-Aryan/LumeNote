/**
 * Dashboard - Displays user's books with real data
 */
import { Book as BookIcon, Plus, Loader2, FileText, Pencil, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAppStore, useBooks } from '@/store';
import { booksApi } from '@/api';
import { useState, useEffect } from 'react';

const Dashboard = () => {
    const books = useBooks();
    const { setBooks, setActiveBook } = useAppStore();
    const user = useAppStore((state) => state.user);
    const [isLoading, setIsLoading] = useState(true);
    const [isCreating, setIsCreating] = useState(false);
    const [showNewBookModal, setShowNewBookModal] = useState(false);
    const [newBookTitle, setNewBookTitle] = useState('');

    // Rename/Delete state
    const [bookToRename, setBookToRename] = useState<{ id: number, title: string } | null>(null);
    const [bookToDelete, setBookToDelete] = useState<{ id: number, title: string } | null>(null);
    const [renameTitle, setRenameTitle] = useState('');

    useEffect(() => {
        const fetchBooks = async () => {
            try {
                const response = await booksApi.list();
                setBooks(response.data);
            } catch (error) {
                console.error('Failed to fetch books:', error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchBooks();
    }, [setBooks]);

    const handleCreateBook = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newBookTitle.trim()) return;

        setIsCreating(true);
        try {
            const response = await booksApi.create(newBookTitle);
            setBooks([...books, response.data]);
            setNewBookTitle('');
            setShowNewBookModal(false);
        } catch (error) {
            console.error('Failed to create book:', error);
        } finally {
            setIsCreating(false);
        }
    };

    const handleRenameBook = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!bookToRename || !renameTitle.trim()) return;

        try {
            const res = await booksApi.update(bookToRename.id, renameTitle);
            setBooks(books.map(b => b.id === bookToRename.id ? res.data : b));
            setBookToRename(null);
            setRenameTitle('');
        } catch (error) {
            console.error("Failed to rename book:", error);
        }
    };

    const handleDeleteBook = async () => {
        if (!bookToDelete) return;

        try {
            await booksApi.delete(bookToDelete.id);
            setBooks(books.filter(b => b.id !== bookToDelete.id));
            setBookToDelete(null);
        } catch (error) {
            console.error("Failed to delete book:", error);
        }
    };

    const handleBookClick = (bookId: number) => {
        setActiveBook(bookId);
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-full">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    return (
        <div className="p-6 max-w-7xl mx-auto">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold">Welcome, {user?.full_name || user?.email?.split('@')[0] || 'User'}!</h1>
                    <p className="text-muted-foreground mt-1">
                        Here are your {books.length} {books.length === 1 ? 'book' : 'books'}
                    </p>
                </div>
                <button
                    onClick={() => setShowNewBookModal(true)}
                    className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2.5 rounded-lg hover:bg-primary/90 transition-colors font-medium"
                >
                    <Plus size={18} /> New Book
                </button>
            </div>

            {books.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                    <div className="p-4 bg-muted rounded-full mb-4">
                        <BookIcon size={48} className="text-muted-foreground" />
                    </div>
                    <h2 className="text-xl font-semibold mb-2">No books yet</h2>
                    <p className="text-muted-foreground mb-6 max-w-md">
                        Create your first book to start organizing your notes and PDF summaries.
                    </p>
                    <button
                        onClick={() => setShowNewBookModal(true)}
                        className="flex items-center gap-2 bg-primary text-primary-foreground px-6 py-3 rounded-lg hover:bg-primary/90 transition-colors font-medium"
                    >
                        <Plus size={18} /> Create Your First Book
                    </button>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {books.map((book) => (
                        <div key={book.id} className="relative group">
                            <Link
                                to={`/book/${book.id}`}
                                onClick={() => handleBookClick(book.id)}
                                className="block"
                            >
                                <div className="border border-border rounded-xl p-6 hover:shadow-lg hover:border-primary/30 transition-all bg-card">
                                    <div className="flex items-start justify-between mb-4">
                                        <div className="p-3 bg-primary/10 rounded-lg text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                                            <BookIcon size={24} />
                                        </div>
                                        <span className="text-xs text-muted-foreground">
                                            {new Date(book.created_at).toLocaleDateString()}
                                        </span>
                                    </div>
                                    <h3 className="text-xl font-semibold mb-2 group-hover:text-primary transition-colors">
                                        {book.title}
                                    </h3>
                                    <div className="flex items-center gap-2 text-muted-foreground text-sm">
                                        <FileText size={14} />
                                        <span>Click to view notes</span>
                                    </div>
                                </div>
                            </Link>

                            {/* Action Buttons - Absolute Positioned */}
                            <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button
                                    onClick={(e) => {
                                        e.preventDefault();
                                        e.stopPropagation();
                                        setBookToRename({ id: book.id, title: book.title });
                                        setRenameTitle(book.title);
                                    }}
                                    className="p-2 bg-background border border-border rounded-full hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                                    title="Rename"
                                >
                                    <Pencil size={14} />
                                </button>
                                <button
                                    onClick={(e) => {
                                        e.preventDefault();
                                        e.stopPropagation();
                                        setBookToDelete({ id: book.id, title: book.title });
                                    }}
                                    className="p-2 bg-background border border-border rounded-full hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors"
                                    title="Delete"
                                >
                                    <Trash2 size={14} />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Rename Modal */}
            {bookToRename && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-card border border-border rounded-xl p-6 w-full max-w-md shadow-xl">
                        <h2 className="text-xl font-semibold mb-4">Rename Book</h2>
                        <form onSubmit={handleRenameBook}>
                            <label htmlFor="renameBookTitle" className="sr-only">New Book Title</label>
                            <input
                                id="renameBookTitle"
                                name="title"
                                type="text"
                                value={renameTitle}
                                onChange={(e) => setRenameTitle(e.target.value)}
                                className="w-full p-3 rounded-lg border border-input bg-background mb-4"
                                autoFocus
                            />
                            <div className="flex gap-3 justify-end">
                                <button type="button" onClick={() => setBookToRename(null)} className="px-4 py-2 text-muted-foreground">Cancel</button>
                                <button type="submit" className="bg-primary text-primary-foreground px-4 py-2 rounded-lg">Save</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            {bookToDelete && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-card border border-border rounded-xl p-6 w-full max-w-md shadow-xl">
                        <h2 className="text-xl font-semibold mb-2 text-destructive">Delete Book?</h2>
                        <p className="text-muted-foreground mb-6">
                            Are you sure you want to delete <strong>{bookToDelete.title}</strong>? All notes inside will be lost.
                        </p>
                        <div className="flex gap-3 justify-end">
                            <button onClick={() => setBookToDelete(null)} className="px-4 py-2 text-muted-foreground">Cancel</button>
                            <button onClick={handleDeleteBook} className="bg-destructive text-destructive-foreground px-4 py-2 rounded-lg hover:bg-destructive/90">Delete</button>
                        </div>
                    </div>
                </div>
            )}

            {/* New Book Modal */}
            {
                showNewBookModal && (
                    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                        <div className="bg-card border border-border rounded-xl p-6 w-full max-w-md shadow-xl">
                            <h2 className="text-xl font-semibold mb-4">Create New Book</h2>
                            <form onSubmit={handleCreateBook}>
                                <label htmlFor="newBookTitle" className="sr-only">Book Title</label>
                                <input
                                    id="newBookTitle"
                                    name="title"
                                    type="text"
                                    value={newBookTitle}
                                    onChange={(e) => setNewBookTitle(e.target.value)}
                                    placeholder="Book title..."
                                    className="w-full p-3 rounded-lg border border-input bg-background focus:outline-none focus:ring-2 focus:ring-primary mb-4"
                                    autoFocus
                                />
                                <div className="flex gap-3 justify-end">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setShowNewBookModal(false);
                                            setNewBookTitle('');
                                        }}
                                        className="px-4 py-2 text-muted-foreground hover:text-foreground transition-colors"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={isCreating || !newBookTitle.trim()}
                                        className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-lg hover:bg-primary/90 disabled:opacity-50 transition-colors"
                                    >
                                        {isCreating ? (
                                            <>
                                                <Loader2 size={16} className="animate-spin" />
                                                Creating...
                                            </>
                                        ) : (
                                            'Create Book'
                                        )}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )
            }
        </div>
    );
};

export default Dashboard;
