import type { ClassLevel } from './types';

export const readFileAsText = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsText(file);
  });
};

export const downloadJSON = (data: unknown, filename: string): void => {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

export const getStudentId = (name: string): string => name.toLowerCase().replace(/\s+/g, '-');

export const getChapterId = (name: string): string => name.toLowerCase().replace(/[^a-z0-9]+/g, '-');

export const normalizeClassLevel = (levelStr: string | undefined): ClassLevel | null => {
    if (!levelStr) return null;
    const lowerLevel = levelStr.toLowerCase().replace(/['`\s-]/g, '');

    const mapping: Record<string, ClassLevel> = {
        // Tronc Commun
        'tcs': 'Tronc Commun Scientifique',

        // 1er BAC
        '1bse': '1ère Bac Sciences Expérimentales',
        '1bsm': '1ère Bac Sciences Mathématiques',
        
        // 2ème BAC
        '2bse': '2ème Bac Sciences Expérimentales',
        '2bsm': '2ème Bac Sciences Mathématiques',
        '2beco': '2ème Bac Économie',
    };

    if (mapping[lowerLevel]) {
        return mapping[lowerLevel];
    }
    
    // Fallback for full names that might not be in the mapping
    const knownLevels: ClassLevel[] = [
        'Tronc Commun Scientifique',
        '1ère Bac Sciences Expérimentales',
        '1ère Bac Sciences Mathématiques',
        '2ème Bac Sciences Expérimentales',
        '2ème Bac Sciences Mathématiques',
        '2ème Bac Économie'
    ];
    const foundLevel = knownLevels.find(l => l.toLowerCase().replace(/['`\s-]/g, '') === lowerLevel);
    if (foundLevel) {
        return foundLevel;
    }

    return null;
};
