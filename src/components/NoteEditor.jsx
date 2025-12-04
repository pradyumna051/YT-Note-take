import React, { useState, useEffect } from 'react';
import { Type, Plus, Trash2, Edit2, Check, X, Sparkles, Loader2, Settings } from 'lucide-react';
import { summarizeText } from '../services/gemini';
import { fetchTranscript } from '../services/youtube';
import SettingsModal from './SettingsModal';

const NoteEditor = ({ videoSource }) => {
    const [notes, setNotes] = useState([]);
    const [currentNote, setCurrentNote] = useState('');
    const [editingId, setEditingId] = useState(null);
    const [editContent, setEditContent] = useState('');
    const [isGenerating, setIsGenerating] = useState(false);
    const [isSettingsOpen, setIsSettingsOpen] = useState(false);
    const [showTranscriptInput, setShowTranscriptInput] = useState(false);
    const [transcriptInput, setTranscriptInput] = useState('');

    // Load notes from local storage on mount
    useEffect(() => {
        const savedNotes = localStorage.getItem('write-watch-notes');
        if (savedNotes) {
            setNotes(JSON.parse(savedNotes));
        }
    }, []);

    // Save notes to local storage whenever they change
    useEffect(() => {
        localStorage.setItem('write-watch-notes', JSON.stringify(notes));
    }, [notes]);

    const handleAddNote = () => {
        if (!currentNote.trim()) return;

        const newNote = {
            id: Date.now(),
            content: currentNote,
            // timestamp removed as per user request
        };

        setNotes([newNote, ...notes]);
        setCurrentNote('');
    };

    const handleGenerateSummary = async () => {
        const apiKey = localStorage.getItem('gemini-api-key');
        if (!apiKey) {
            setIsSettingsOpen(true);
            return;
        }

        setIsGenerating(true);

        try {
            let textToSummarize = '';

            if (videoSource?.type === 'youtube') {
                try {
                    // Attempt to fetch transcript automatically
                    textToSummarize = await fetchTranscript(videoSource.src);
                } catch (err) {
                    console.warn("Failed to fetch transcript automatically:", err);
                    // Fallback to manual input if auto-fetch fails
                    setIsGenerating(false);
                    setShowTranscriptInput(true);
                    return;
                }
            } else {
                // For local videos or if no video, ask for manual input
                setIsGenerating(false);
                setShowTranscriptInput(true);
                return;
            }

            // Generate summary with Gemini
            const summary = await summarizeText(textToSummarize, apiKey);

            const summaryNote = {
                id: Date.now(),
                content: `✨ AI Summary:\n\n${summary}`,
                // timestamp removed
            };

            setNotes([summaryNote, ...notes]);

        } catch (error) {
            console.error("Summary generation failed:", error);
            alert('Failed to generate summary. Please check your API key or try pasting the transcript manually.');
        } finally {
            setIsGenerating(false);
        }
    };

    const processTranscript = async () => {
        if (!transcriptInput.trim()) return;

        setIsGenerating(true);
        setShowTranscriptInput(false);

        try {
            const apiKey = localStorage.getItem('gemini-api-key');
            const summary = await summarizeText(transcriptInput, apiKey);

            const summaryNote = {
                id: Date.now(),
                content: `✨ AI Summary:\n\n${summary}`,
                // timestamp removed
            };

            setNotes([summaryNote, ...notes]);
            setTranscriptInput('');
        } catch (error) {
            alert('Failed to generate summary. Please check your API key and try again.');
            console.error(error);
        } finally {
            setIsGenerating(false);
        }
    };

    const handleDeleteNote = (id) => {
        setNotes(notes.filter(note => note.id !== id));
    };

    const startEditing = (note) => {
        setEditingId(note.id);
        setEditContent(note.content);
    };

    const saveEdit = () => {
        setNotes(notes.map(note =>
            note.id === editingId ? { ...note, content: editContent } : note
        ));
        setEditingId(null);
        setEditContent('');
    };

    const cancelEdit = () => {
        setEditingId(null);
        setEditContent('');
    };

    return (
        <div style={{ height: '100%', display: 'flex', flexDirection: 'column', gap: '1rem', padding: '1rem', position: 'relative' }}>
            <SettingsModal
                isOpen={isSettingsOpen}
                onClose={() => setIsSettingsOpen(false)}
                onSave={() => { }}
            />

            {/* Transcript Input Modal (Fallback) */}
            {showTranscriptInput && (
                <div style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    backgroundColor: 'rgba(0, 0, 0, 0.8)',
                    backdropFilter: 'blur(5px)',
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    zIndex: 50,
                    padding: '1rem'
                }}>
                    <div className="glass-panel" style={{ width: '100%', height: '85%', padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem', maxWidth: '600px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <Type size={20} className="text-accent-primary" />
                                Paste Video Transcript
                            </h3>
                            <button onClick={() => setShowTranscriptInput(false)} style={{ background: 'transparent', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}>
                                <X size={24} />
                            </button>
                        </div>

                        <div style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.2)', padding: '0.75rem', borderRadius: '0.5rem', fontSize: '0.9rem', color: '#fca5a5' }}>
                            <p style={{ margin: 0 }}>
                                <strong>Why am I seeing this?</strong><br />
                                YouTube blocked our automated access to this specific video's captions (likely due to copyright or privacy settings).
                            </p>
                        </div>

                        <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', margin: 0 }}>
                            Please copy the transcript manually:
                            <ol style={{ paddingLeft: '1.5rem', marginTop: '0.5rem' }}>
                                <li>Open the video in YouTube.</li>
                                <li>Click <strong>...more</strong> below the video description.</li>
                                <li>Click <strong>Show transcript</strong>.</li>
                                <li>Copy the text and paste it below.</li>
                            </ol>
                        </div>

                        {videoSource?.type === 'youtube' && (
                            <a
                                href={`https://www.youtube.com/watch?v=${videoSource.src}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="btn-primary"
                                style={{ textAlign: 'center', background: 'rgba(255,255,255,0.1)', textDecoration: 'none', padding: '0.5rem' }}
                            >
                                Open Video in YouTube ↗
                            </a>
                        )}

                        <textarea
                            value={transcriptInput}
                            onChange={(e) => setTranscriptInput(e.target.value)}
                            placeholder="Paste the transcript here..."
                            style={{
                                flex: 1,
                                background: 'rgba(15, 23, 42, 0.5)',
                                border: '1px solid var(--border-color)',
                                borderRadius: '0.5rem',
                                color: 'var(--text-primary)',
                                padding: '1rem',
                                resize: 'none',
                                fontFamily: 'var(--font-sans)'
                            }}
                        />
                        <button onClick={processTranscript} className="btn-primary" disabled={!transcriptInput.trim()}>
                            <Sparkles size={16} style={{ marginRight: '0.5rem' }} />
                            Generate Summary
                        </button>
                    </div>
                </div>
            )}

            {/* Header */}
            <div className="glass-panel" style={{ padding: '1rem', borderRadius: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-primary)' }}>
                    <Type size={20} className="text-accent-primary" />
                    <h3 style={{ margin: 0 }}>Notes ({notes.length})</h3>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button
                        onClick={() => setIsSettingsOpen(true)}
                        style={{
                            background: 'transparent',
                            border: '1px solid var(--border-color)',
                            color: 'var(--text-secondary)',
                            padding: '0.5rem 0.75rem',
                            borderRadius: '0.5rem',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem',
                            fontSize: '0.875rem'
                        }}
                        title="Settings"
                    >
                        <Settings size={16} />
                        Settings
                    </button>
                    <button
                        onClick={handleGenerateSummary}
                        className="btn-primary"
                        style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'linear-gradient(135deg, #8b5cf6, #d946ef)' }}
                        disabled={isGenerating}
                    >
                        {isGenerating ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
                        {isGenerating ? 'Generating...' : 'AI Summary'}
                    </button>
                </div>
            </div>

            {/* Add Note Input */}
            <div className="glass-panel" style={{ padding: '1rem', borderRadius: '1rem', display: 'flex', gap: '0.5rem' }}>
                <textarea
                    value={currentNote}
                    onChange={(e) => setCurrentNote(e.target.value)}
                    placeholder="Type a new note..."
                    style={{
                        flex: 1,
                        background: 'rgba(15, 23, 42, 0.3)',
                        border: '1px solid var(--border-color)',
                        borderRadius: '0.5rem',
                        color: 'var(--text-primary)',
                        padding: '0.5rem',
                        resize: 'none',
                        outline: 'none',
                        fontFamily: 'var(--font-sans)',
                        minHeight: '60px'
                    }}
                    onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                            e.preventDefault();
                            handleAddNote();
                        }
                    }}
                />
                <button
                    onClick={handleAddNote}
                    className="btn-primary"
                    style={{ alignSelf: 'flex-end', padding: '0.5rem' }}
                    disabled={!currentNote.trim()}
                >
                    <Plus size={20} />
                </button>
            </div>

            {/* Notes List */}
            <div className="glass-panel" style={{ flex: 1, borderRadius: '1rem', overflowY: 'auto', padding: '1rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {notes.length === 0 ? (
                    <div style={{ textAlign: 'center', color: 'var(--text-secondary)', marginTop: '2rem' }}>
                        <p>No notes yet. Start watching and writing!</p>
                    </div>
                ) : (
                    notes.map(note => (
                        <div key={note.id} style={{
                            background: 'rgba(255, 255, 255, 0.05)',
                            borderRadius: '0.5rem',
                            padding: '1rem',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '0.5rem'
                        }}>
                            {editingId === note.id ? (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                    <textarea
                                        value={editContent}
                                        onChange={(e) => setEditContent(e.target.value)}
                                        style={{
                                            width: '100%',
                                            background: 'rgba(15, 23, 42, 0.5)',
                                            border: '1px solid var(--accent-primary)',
                                            borderRadius: '0.5rem',
                                            color: 'var(--text-primary)',
                                            padding: '0.5rem',
                                            resize: 'vertical',
                                            outline: 'none',
                                            fontFamily: 'var(--font-sans)',
                                            minHeight: '80px'
                                        }}
                                        autoFocus
                                    />
                                    <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                                        <button onClick={cancelEdit} style={{ background: 'transparent', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                                            <X size={16} /> Cancel
                                        </button>
                                        <button onClick={saveEdit} className="btn-primary" style={{ padding: '0.25rem 0.75rem', fontSize: '0.875rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                                            <Check size={16} /> Save
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <>
                                    <div style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word', fontSize: '0.95rem' }}>{note.content}</div>
                                    <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', marginTop: '0.5rem', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '0.5rem' }}>
                                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                                            <button
                                                onClick={() => startEditing(note)}
                                                style={{ background: 'transparent', border: 'none', color: 'var(--accent-secondary)', cursor: 'pointer', padding: '0.25rem' }}
                                                title="Edit Note"
                                            >
                                                <Edit2 size={16} />
                                            </button>
                                            <button
                                                onClick={() => handleDeleteNote(note.id)}
                                                style={{ background: 'transparent', border: 'none', color: '#ef4444', cursor: 'pointer', padding: '0.25rem' }}
                                                title="Delete Note"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </div>
                                </>
                            )}
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default NoteEditor;
