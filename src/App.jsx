import React, { useState, useEffect, useRef } from 'react';
import { GripVertical } from 'lucide-react';
import VideoPlayer from './components/VideoPlayer';
import NoteEditor from './components/NoteEditor';

function App() {
  const [leftWidth, setLeftWidth] = useState(60); // Percentage
  const [isDragging, setIsDragging] = useState(false);
  const [videoSource, setVideoSource] = useState(null); // Lifted state
  const containerRef = useRef(null);

  const handleMouseDown = (e) => {
    setIsDragging(true);
    e.preventDefault(); // Prevent text selection
  };

  useEffect(() => {
    const handleMouseMove = (e) => {
      if (!isDragging || !containerRef.current) return;

      const containerRect = containerRef.current.getBoundingClientRect();
      const newLeftWidth = ((e.clientX - containerRect.left) / containerRect.width) * 100;

      // Limit width between 20% and 80%
      if (newLeftWidth > 20 && newLeftWidth < 80) {
        setLeftWidth(newLeftWidth);
      }
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging]);

  return (
    <div className="app-container" ref={containerRef} style={{ display: 'flex', height: '100vh', width: '100vw', overflow: 'hidden' }}>
      {/* Left Pane: Video Player */}
      <div
        className="left-pane glass-panel"
        style={{
          width: `${leftWidth}%`,
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          borderRight: 'none', // Border handled by resizer or glass effect
          position: 'relative',
          zIndex: 1
        }}
      >
        <VideoPlayer videoSource={videoSource} setVideoSource={setVideoSource} />
      </div>

      {/* Resizer */}
      <div
        className="resizer"
        onMouseDown={handleMouseDown}
        style={{
          width: '8px',
          cursor: 'col-resize',
          backgroundColor: isDragging ? 'var(--accent-primary)' : 'transparent',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 10,
          transition: 'background-color 0.2s',
          margin: '0 -4px' // Overlap slightly
        }}
      >
        <div style={{
          width: '2px',
          height: '40px',
          backgroundColor: isDragging ? 'white' : 'var(--text-secondary)',
          borderRadius: '1px'
        }} />
      </div>

      {/* Right Pane: Notes */}
      <div
        className="right-pane glass-panel"
        style={{
          flex: 1,
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          zIndex: 1
        }}
      >
        <NoteEditor videoSource={videoSource} />
      </div>
    </div>
  );
}

export default App;
