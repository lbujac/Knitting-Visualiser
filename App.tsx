import React, { useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { CanvasArea } from './components/CanvasArea';
import { ProjectSettings, Band } from './types';

const DEFAULT_SETTINGS: ProjectSettings = {
  totalStitches: 68,
  totalRows: 84,
  gaugeStitches: 17,
  gaugeRows: 21,
};

const DEFAULT_BANDS: Band[] = [
  { id: '1', color: '#b96b76', rows: 6 },
  { id: '2', color: '#d4a5a5', rows: 8 },
  { id: '3', color: '#b96b76', rows: 6 },
  { id: '4', color: '#d4a5a5', rows: 8 },
  { id: '5', color: '#b96b76', rows: 6 },
  { id: '6', color: '#d4a5a5', rows: 8 },
];

export default function App() {
  const [settings, setSettings] = useState<ProjectSettings>(DEFAULT_SETTINGS);
  const [bands, setBands] = useState<Band[]>(DEFAULT_BANDS);
  const [zoom, setZoom] = useState<number>(1);

  const handleAddBand = (color: string, rows: number) => {
    const newBand: Band = {
      id: Date.now().toString(),
      color,
      rows,
    };
    setBands((prev) => [...prev, newBand]);
  };

  const handleDeleteBand = (id: string) => {
    setBands((prev) => prev.filter((b) => b.id !== id));
  };

  const handleUpdateBand = (id: string, updates: Partial<Band>) => {
    setBands((prev) => 
      prev.map((band) => (band.id === id ? { ...band, ...updates } : band))
    );
  };

  const handleReorderBands = (startIndex: number, endIndex: number) => {
    setBands((prev) => {
      const result = Array.from(prev);
      const [removed] = result.splice(startIndex, 1);
      result.splice(endIndex, 0, removed);
      return result;
    });
  };

  const handleSave = () => {
    const data = JSON.stringify({ settings, bands });
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'knit-pattern.json';
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleLoad = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const json = JSON.parse(event.target?.result as string);
          if (json.settings && json.bands) {
            setSettings(json.settings);
            setBands(json.bands);
          }
        } catch (error) {
          alert('Invalid file format');
        }
      };
      reader.readAsText(file);
    }
  };

  return (
    <div className="flex flex-col h-full bg-gray-50 text-slate-800">
      {/* Header */}
      <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6 shadow-sm z-10 shrink-0">
        <h1 className="text-xl font-bold text-gray-800 flex items-center gap-2">
          Knit Visualiser
        </h1>
        <div className="flex items-center gap-3">
          <button 
            onClick={() => { setSettings(DEFAULT_SETTINGS); setBands([]); }}
            className="px-3 py-1.5 text-sm font-medium text-gray-600 bg-white border border-gray-300 rounded hover:bg-gray-50"
          >
            New
          </button>
          <button 
            onClick={handleSave}
            className="px-3 py-1.5 text-sm font-medium text-gray-600 bg-white border border-gray-300 rounded hover:bg-gray-50"
          >
            Save
          </button>
          <label className="px-3 py-1.5 text-sm font-medium text-gray-600 bg-white border border-gray-300 rounded hover:bg-gray-50 cursor-pointer">
            Load
            <input type="file" onChange={handleLoad} className="hidden" accept=".json" />
          </label>
          <button className="px-4 py-1.5 text-sm font-medium text-white bg-[#a0525d] rounded hover:bg-[#8a454f] shadow-sm">
            Export
          </button>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex flex-1 overflow-hidden">
        <Sidebar 
          settings={settings} 
          setSettings={setSettings} 
          bands={bands} 
          onAddBand={handleAddBand}
          onDeleteBand={handleDeleteBand}
          onUpdateBand={handleUpdateBand}
          onReorderBands={handleReorderBands}
        />
        <CanvasArea 
          settings={settings} 
          bands={bands} 
          zoom={zoom} 
          setZoom={setZoom} 
        />
      </div>
    </div>
  );
}