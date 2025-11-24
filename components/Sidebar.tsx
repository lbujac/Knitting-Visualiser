import React, { useState } from 'react';
import { GripVertical, Trash2 } from 'lucide-react';
import { ProjectSettings, Band } from '../types';

interface SidebarProps {
  settings: ProjectSettings;
  setSettings: React.Dispatch<React.SetStateAction<ProjectSettings>>;
  bands: Band[];
  onAddBand: (color: string, rows: number) => void;
  onDeleteBand: (id: string) => void;
  onUpdateBand: (id: string, updates: Partial<Band>) => void;
  onReorderBands: (startIndex: number, endIndex: number) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  settings,
  setSettings,
  bands,
  onAddBand,
  onDeleteBand,
  onUpdateBand,
  onReorderBands,
}) => {
  const [newBandColor, setNewBandColor] = useState('#b96b76');
  const [newBandRows, setNewBandRows] = useState(6);
  
  const [draggedItemIndex, setDraggedItemIndex] = useState<number | null>(null);

  const calculateSize = () => {
    const widthCm = (settings.totalStitches / settings.gaugeStitches) * 10;
    const heightCm = (settings.totalRows / settings.gaugeRows) * 10;
    return `${widthCm.toFixed(1)} × ${heightCm.toFixed(1)} cm`;
  };

  const handleAddClick = () => {
    onAddBand(newBandColor, newBandRows);
  };

  // --- Drag and Drop Handlers ---
  const handleDragStart = (e: React.DragEvent<HTMLDivElement>, index: number) => {
    // Check if the drag started from an input element; if so, prevent the row drag
    // so the user can interact with the input (select text, etc).
    if ((e.target as HTMLElement).tagName === 'INPUT') {
      e.preventDefault();
      return;
    }

    setDraggedItemIndex(index);
    e.dataTransfer.effectAllowed = 'move';
    // Optional: set a custom drag image if needed, but default is usually fine
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>, index: number) => {
    e.preventDefault(); // Necessary to allow dropping
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>, dropIndex: number) => {
    e.preventDefault();
    if (draggedItemIndex !== null && draggedItemIndex !== dropIndex) {
      onReorderBands(draggedItemIndex, dropIndex);
    }
    setDraggedItemIndex(null);
  };

  return (
    <aside className="w-80 bg-white border-r border-gray-200 overflow-y-auto flex flex-col shrink-0">
      <div className="p-5 space-y-6">
        
        {/* Size Section */}
        <section>
          <h2 className="text-sm font-bold text-gray-900 mb-3">Size</h2>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-sm text-gray-700">Total stitches</label>
              <input
                type="number"
                value={settings.totalStitches}
                onChange={(e) => setSettings({ ...settings, totalStitches: Number(e.target.value) })}
                className="w-20 rounded border border-gray-300 px-2 py-1 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none"
              />
            </div>
            <div className="flex items-center justify-between">
              <label className="text-sm text-gray-700">Total rows</label>
              <input
                type="number"
                value={settings.totalRows}
                onChange={(e) => setSettings({ ...settings, totalRows: Number(e.target.value) })}
                className="w-20 rounded border border-gray-300 px-2 py-1 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none"
              />
            </div>
          </div>
        </section>

        {/* Scale Section */}
        <section>
          <h2 className="text-sm font-bold text-gray-900 mb-1">Scale (Gauge)</h2>
          <p className="text-xs text-gray-500 mb-3">Default: 17 stitches = 10 cm, 21 rows = 10 cm</p>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-sm text-gray-700">Stitches per 10 cm</label>
              <input
                type="number"
                value={settings.gaugeStitches}
                onChange={(e) => setSettings({ ...settings, gaugeStitches: Number(e.target.value) })}
                className="w-20 rounded border border-gray-300 px-2 py-1 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none"
              />
            </div>
            <div className="flex items-center justify-between">
              <label className="text-sm text-gray-700">Rows per 10 cm</label>
              <input
                type="number"
                value={settings.gaugeRows}
                onChange={(e) => setSettings({ ...settings, gaugeRows: Number(e.target.value) })}
                className="w-20 rounded border border-gray-300 px-2 py-1 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none"
              />
            </div>
            <div className="pt-2">
              <p className="text-xs text-gray-500">Approx size: {calculateSize()}</p>
            </div>
          </div>
        </section>

        <hr className="border-gray-200" />

        {/* Add Band Section */}
        <section>
          <h2 className="text-sm font-bold text-gray-900 mb-3">Add colour band.</h2>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-sm text-gray-700">Colour</label>
              <div className="flex items-center gap-2">
                 <div 
                  className="w-20 h-8 rounded border border-gray-300 shadow-sm overflow-hidden relative"
                  style={{ backgroundColor: newBandColor }}
                 >
                   <input
                    type="color"
                    value={newBandColor}
                    onChange={(e) => setNewBandColor(e.target.value)}
                    className="absolute -top-2 -left-2 w-24 h-24 opacity-0 cursor-pointer"
                  />
                 </div>
                 <div className="h-[1px] w-12 bg-gray-400"></div>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <label className="text-sm text-gray-700">Rows in band</label>
              <input
                type="number"
                value={newBandRows}
                onChange={(e) => setNewBandRows(Number(e.target.value))}
                className="w-20 rounded border border-gray-300 px-2 py-1 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none"
              />
            </div>
            <button
              onClick={handleAddClick}
              className="mt-2 px-3 py-1.5 bg-white border border-gray-300 rounded shadow-sm text-sm text-gray-700 hover:bg-gray-50 active:scale-95 transition-transform"
            >
              Add band
            </button>
          </div>
        </section>

        {/* Bands List */}
        <section>
          <h2 className="text-sm font-bold text-gray-900 mb-3">Bands</h2>
          <div className="space-y-2">
            {bands.map((band, index) => (
              <div 
                key={band.id} 
                draggable={true}
                onDragStart={(e) => handleDragStart(e, index)}
                onDragOver={(e) => handleDragOver(e, index)}
                onDrop={(e) => handleDrop(e, index)}
                className={`
                  flex items-center gap-3 p-2 border rounded-md bg-white shadow-sm transition-colors group relative
                  ${draggedItemIndex === index ? 'opacity-50 border-dashed border-gray-400' : 'border-gray-200 hover:border-gray-300'}
                `}
              >
                {/* Drag Handle */}
                <div 
                  className="cursor-grab active:cursor-grabbing text-gray-400 hover:text-gray-600 shrink-0"
                >
                  <GripVertical size={16} />
                </div>

                {/* Color Input (Interactive) */}
                <div className="relative w-8 h-8 rounded border border-gray-200 shadow-sm overflow-hidden shrink-0 hover:border-gray-400 transition-colors">
                  <div 
                    className="absolute inset-0 w-full h-full" 
                    style={{ backgroundColor: band.color }}
                  />
                  <input
                    type="color"
                    value={band.color}
                    onChange={(e) => onUpdateBand(band.id, { color: e.target.value })}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    title="Change color"
                  />
                </div>

                {/* Rows Input (Editable) */}
                <div className="flex items-center gap-2 flex-1">
                  <input
                    type="number"
                    value={band.rows}
                    onChange={(e) => onUpdateBand(band.id, { rows: Number(e.target.value) })}
                    className="w-16 rounded border border-transparent hover:border-gray-300 focus:border-indigo-500 px-2 py-1 text-sm bg-transparent focus:bg-white transition-all outline-none text-right font-medium text-gray-700"
                    onMouseDown={(e) => e.stopPropagation()} // Prevent dragging when clicking input
                    min={1}
                  />
                  <span className="text-sm text-gray-500 select-none">rows</span>
                </div>
                
                {/* Delete Button */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteBand(band.id);
                  }}
                  className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded opacity-0 group-hover:opacity-100 transition-opacity"
                  title="Delete"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
            
            {bands.length === 0 && (
                <p className="text-xs text-gray-400 italic text-center py-4 border-2 border-dashed border-gray-100 rounded-md">
                  No bands added yet.
                </p>
            )}
          </div>
        </section>

      </div>
    </aside>
  );
};