import React, { useRef } from 'react';
import { ProjectSettings, Band } from '../types';

interface CanvasAreaProps {
  settings: ProjectSettings;
  bands: Band[];
  zoom: number;
  setZoom: (zoom: number) => void;
}

export const CanvasArea: React.FC<CanvasAreaProps> = ({
  settings,
  bands,
  zoom,
  setZoom,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);

  // Constants for visual representation
  const BASE_CELL_WIDTH = 12; // Base pixels per stitch
  
  // Calculate aspect ratio for height based on gauge
  // Ratio = (Rows per 10cm) / (Stitches per 10cm)
  // Avoid division by zero
  const cellHeightRatio = settings.gaugeRows > 0 ? settings.gaugeStitches / settings.gaugeRows : 1;
  const BASE_CELL_HEIGHT = BASE_CELL_WIDTH * cellHeightRatio;

  const cellWidth = BASE_CELL_WIDTH * zoom;
  const cellHeight = BASE_CELL_HEIGHT * zoom;

  const totalWidthPx = settings.totalStitches * cellWidth;
  const totalHeightPx = settings.totalRows * cellHeight;

  const handleFitToScreen = () => {
    if (containerRef.current) {
      const container = containerRef.current;
      // p-10 is 2.5rem approx 40px on each side. Total padding 80px.
      const PADDING = 80;
      
      const availableWidth = container.clientWidth - PADDING;
      const availableHeight = container.clientHeight - PADDING;
      
      const baseWidth = settings.totalStitches * BASE_CELL_WIDTH;
      const baseHeight = settings.totalRows * BASE_CELL_HEIGHT;
      
      if (baseWidth > 0 && baseHeight > 0) {
        const scaleX = availableWidth / baseWidth;
        const scaleY = availableHeight / baseHeight;
        
        // Use the smaller scale to fit the entire pattern
        const fitZoom = Math.min(scaleX, scaleY);
        
        // Clamp to a reasonable minimum to prevent invalid states
        setZoom(Math.max(0.05, fitZoom));
      }
    }
  };

  // Grid background style
  // We use a repeating linear gradient to simulate graph paper
  const gridStyle: React.CSSProperties = {
    width: totalWidthPx,
    height: totalHeightPx,
    backgroundImage: `
      linear-gradient(to right, rgba(0,0,0,0.08) 1px, transparent 1px),
      linear-gradient(to bottom, rgba(0,0,0,0.08) 1px, transparent 1px)
    `,
    backgroundSize: `${cellWidth}px ${cellHeight}px`,
    // To ensure the border is drawn on the right and bottom edges
    boxShadow: 'inset 0 0 0 1px rgba(0,0,0,0.1)',
  };

  return (
    <main className="flex-1 flex flex-col bg-white overflow-hidden relative">
      {/* Top Toolbar */}
      <div className="h-12 border-b border-gray-100 flex items-center px-6 gap-6 bg-white shrink-0 z-10">
        <button
          onClick={handleFitToScreen}
          className="px-3 py-1 text-sm text-gray-600 bg-white border border-gray-200 rounded hover:bg-gray-50 shadow-sm"
        >
          Fit to screen
        </button>
        <div className="flex items-center gap-3">
          <span className="text-sm font-medium text-gray-700">Zoom</span>
          <input
            type="range"
            min="0.2"
            max="3"
            step="0.1"
            value={zoom}
            onChange={(e) => setZoom(parseFloat(e.target.value))}
            className="w-32 h-2 bg-blue-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
          />
        </div>
      </div>

      {/* Visualization Canvas */}
      <div ref={containerRef} className="flex-1 overflow-auto p-10 bg-white relative">
        <div className="min-w-full min-h-full flex items-start justify-center">
          
          <div 
            style={gridStyle} 
            className="relative bg-white border border-gray-200 shadow-sm flex flex-col overflow-hidden"
          >
             {/* Render Bands */}
             {bands.map((band, idx) => {
               const height = band.rows * cellHeight;
               return (
                 <div
                   key={band.id + idx}
                   style={{
                     height: height,
                     backgroundColor: band.color,
                     width: '100%',
                     // Use box-shadow for a subtle separation or none if continuous
                   }}
                   className="shrink-0 transition-all"
                   title={`${band.rows} rows - ${band.color}`}
                 />
               );
             })}
             
             {/* Warning if bands don't fill the total rows */}
             {bands.reduce((acc, b) => acc + b.rows, 0) < settings.totalRows && (
                <div 
                  className="flex-1 bg-gray-50 flex items-center justify-center opacity-50"
                  title="Empty rows"
                >
                    <span className="text-gray-400 text-xs font-mono">Empty Space</span>
                </div>
             )}
          </div>

        </div>
      </div>
    </main>
  );
};