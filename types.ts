export interface Band {
  id: string;
  color: string;
  rows: number;
}

export interface ProjectSettings {
  totalStitches: number;
  totalRows: number;
  gaugeStitches: number; // Stitches per 10cm
  gaugeRows: number;    // Rows per 10cm
}
