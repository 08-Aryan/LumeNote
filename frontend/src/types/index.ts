/**
 * Shared TypeScript Interfaces - Match Pydantic schemas in backend.
 * Ensures type safety between frontend and backend.
 */

// ============================================
// User Types
// ============================================
export interface User {
    id: number;
    email: string;
    full_name: string | null;
    profile_picture: string | null;
    current_streak: number;
    max_streak: number;
    last_login_at: string | null;
    created_at: string;
}

export interface UserUpdate {
    email?: string;
    full_name?: string;
    profile_picture?: string;
}

export interface PasswordChange {
    old_password: string;
    new_password: string;
}

// ============================================
// Book Types
// ============================================
export interface Book {
    id: number;
    title: string;
    owner_id: number;
    created_at: string;
}

export interface BookCreate {
    title: string;
}

export interface BookUpdate {
    title?: string;
}

// ============================================
// Note Types
// ============================================
export type NoteType = 'SUMMARY' | 'MANUAL';
export type NoteStatus = 'PROCESSING' | 'READY' | 'FAILED';

export interface Note {
    id: number;
    title: string | null;
    type: NoteType;
    status: NoteStatus;
    content: string | null;
    order_index: string;
    book_id: number | null;
    owner_id: number;
    pdf_source_url: string | null;
    version: number;
    created_at: string;
    updated_at: string;
}

export interface NoteCreate {
    title?: string;
    content?: string;
    order_index: string;
    book_id?: number;
    type?: NoteType;
}

export interface NoteUpdate {
    title?: string;
    content?: string;
    order_index?: string;
    book_id?: number;
}

export interface NoteReorder {
    new_order_index: string;
    expected_version: number;
}

export interface NoteUploadResponse {
    note_id: number;
    status: string;
    message: string;
}

// ============================================
// AI Summary Types (Match AIChapterSummary)
// ============================================
export interface KeyDefinition {
    term: string;
    def?: string;
    definition?: string;
}

export interface Formula {
    name: string;
    latex: string;
}

export interface QAItem {
    q: string;
    a: string;
}

export interface AISummary {
    title?: string;
    key_definitions?: KeyDefinition[];
    formulas?: Formula[];
    short_notes?: string[];
    qa?: QAItem[];
    error?: string;
}

// ============================================
// Auth Types
// ============================================
export interface LoginResponse {
    status: string;
    message: string;
}

export interface CheckInResponse {
    status: string;
    checked_in: boolean;
    current_streak: number;
    max_streak: number;
}

// ============================================
// API Error Types
// ============================================
export interface ApiErrorResponse {
    error: string;
    message: string;
}
