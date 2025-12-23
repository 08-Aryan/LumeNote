/**
 * MarkdownEditor - MDX Editor integration
 */
import { memo, useRef, useEffect } from 'react';
import {
    MDXEditor,
    type MDXEditorMethods,
    headingsPlugin,
    listsPlugin,
    quotePlugin,
    thematicBreakPlugin,
    markdownShortcutPlugin,
    codeBlockPlugin,
    codeMirrorPlugin,
    linkPlugin,
    linkDialogPlugin,
    toolbarPlugin,
    UndoRedo,
    BoldItalicUnderlineToggles,
    ListsToggle,
    BlockTypeSelect,
    CreateLink,
    InsertCodeBlock
} from '@mdxeditor/editor';
import '@mdxeditor/editor/style.css';

interface MarkdownEditorProps {
    content: string;
    onChange: (content: string) => void;
    onSave: () => Promise<void>;
    readOnly?: boolean;
}

const MarkdownEditor = memo(({
    content,
    onChange,
    onSave: _onSave, // MDXEditor handles state internaly, but we might want to trigger save manually or auto-save
    readOnly = false
}: MarkdownEditorProps) => {
    const editorRef = useRef<MDXEditorMethods>(null);

    // Update editor content if prop changes externally (e.g. switching notes)
    useEffect(() => {
        editorRef.current?.setMarkdown(content);
    }, [content]);

    return (
        <div className="h-full flex flex-col md-editor-wrapper bg-background">
            <MDXEditor
                ref={editorRef}
                markdown={content}
                onChange={onChange}
                readOnly={readOnly}
                className="h-full w-full dark:text-foreground"
                contentEditableClassName="prose dark:prose-invert max-w-none h-full outline-none px-8 py-6"
                plugins={[
                    headingsPlugin(),
                    listsPlugin(),
                    quotePlugin(),
                    thematicBreakPlugin(),
                    markdownShortcutPlugin(),
                    codeBlockPlugin({ defaultCodeBlockLanguage: 'javascript' }),
                    codeMirrorPlugin({ codeBlockLanguages: { js: 'JavaScript', css: 'CSS', txt: 'text', tsx: 'TypeScript' } }),
                    linkPlugin(),
                    linkDialogPlugin(),
                    toolbarPlugin({
                        toolbarContents: () => (
                            <>
                                {' '}
                                <UndoRedo />
                                <BoldItalicUnderlineToggles />
                                <ListsToggle />
                                <BlockTypeSelect />
                                <CreateLink />
                                <InsertCodeBlock />
                            </>
                        )
                    })
                ]}
                autoFocus
            />
        </div>
    );
});

MarkdownEditor.displayName = 'MarkdownEditor';

export default MarkdownEditor;
