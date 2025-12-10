/**
 * Parses a CSV string into an array of objects.
 * Assumes the first row is the header.
 */
export const parseCSV = (text: string): { header: string[]; data: string[][] } => {
  const lines = text
    .trim()
    .split(/\r\n|\n|\r/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

  if (lines.length === 0) return { header: [], data: [] };

  const header = lines[0].split(',').map((h) => h.trim());

  const data = lines.slice(1).map((line) => {
    // Basic CSV splitting handling commas inside the line
    // For this specific dataset, simple split is likely sufficient based on user provided code
    const row = line.split(',').map(cell => cell.trim());
    return row;
  }).filter(row => row.length === header.length);

  return { header, data };
};

export const readFileAsText = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = (e) => {
      resolve(e.target?.result as string);
    };
    
    reader.onerror = (e) => {
      reject(new Error("Failed to read file"));
    };

    // Try reading as EUC-KR first as per requirement for Korean CSVs, fallback to UTF-8 handled by browser heuristics or retry logic if needed.
    // However, FileReader doesn't support fallback automatically. 
    // We will stick to the user's logic: try euc-kr.
    try {
        reader.readAsText(file, 'euc-kr');
    } catch (e) {
        reader.readAsText(file, 'utf-8');
    }
  });
};