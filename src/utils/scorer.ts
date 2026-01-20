// Simple levenshtein implementation for similarity
export const calculateSimilarity = (s1: string, s2: string): number => {
    const longer = s1.length > s2.length ? s1 : s2;
    const shorter = s1.length > s2.length ? s2 : s1;
    const longerLength = longer.length;
    if (longerLength === 0) {
        return 100.0;
    }

    const editDistance = levenshtein(longer.toLowerCase(), shorter.toLowerCase());
    return ((longerLength - editDistance) / longerLength) * 100;
};

const levenshtein = (a: string, b: string): number => {
    if (a.length === 0) return b.length;
    if (b.length === 0) return a.length;

    const matrix = [];

    // increment along the first column of each row
    let i;
    for (i = 0; i <= b.length; i++) {
        matrix[i] = [i];
    }

    // increment each column in the first row
    let j;
    for (j = 0; j <= a.length; j++) {
        matrix[0][j] = j;
    }

    // Fill in the rest of the matrix
    for (i = 1; i <= b.length; i++) {
        for (j = 1; j <= a.length; j++) {
            if (b.charAt(i - 1) === a.charAt(j - 1)) {
                matrix[i][j] = matrix[i - 1][j - 1];
            } else {
                matrix[i][j] = Math.min(
                    matrix[i - 1][j - 1] + 1, // substitution
                    Math.min(
                        matrix[i][j - 1] + 1, // insertion
                        matrix[i - 1][j] + 1 // deletion
                    )
                );
            }
        }
    }

    return matrix[b.length][a.length];
};

export interface WordFeedback {
    word: string;
    isCorrect: boolean;
    levenshteinDistance?: number;
}

/**
 * Compares original sentence with recognized transcript word by word.
 * Returns an array of word feedback objects.
 */
export const compareWords = (original: string, recognized: string): WordFeedback[] => {
    // Basic cleaning: remove punctuation and lowercase
    const clean = (str: string) => str.toLowerCase().replace(/[.,!?;:]/g, "").trim();

    const originalWords = original.split(/\s+/);
    const recognizedWords = clean(recognized).split(/\s+/);

    return originalWords.map(originalWord => {
        const cleanedOriginal = clean(originalWord);
        if (!cleanedOriginal) return { word: originalWord, isCorrect: true };

        // Simple check: exists in recognized list with reasonable similarity
        // We look for the best match in the recognized words to handle word order slightly better
        let isCorrect = false;
        let minDistance = Infinity;

        for (const recognizedWord of recognizedWords) {
            const distance = levenshtein(cleanedOriginal, recognizedWord);
            if (distance <= Math.max(1, Math.floor(cleanedOriginal.length * 0.3))) { // 30% error margin
                isCorrect = true;
                minDistance = Math.min(minDistance, distance);
                break;
            }
            minDistance = Math.min(minDistance, distance);
        }

        return {
            word: originalWord,
            isCorrect: isCorrect,
            levenshteinDistance: minDistance === Infinity ? -1 : minDistance
        };
    });
};
