import csv from 'csv-parser';
import { Readable } from 'stream';

export const parseCSV = (buffer) => {
  return new Promise((resolve, reject) => {
    const results = [];
    const stream = Readable.from(buffer.toString());

    stream
      .pipe(csv())
      .on('data', (data) => {
        // Normalize keys: trim whitespace and convert to camelCase-friendly format
        const normalized = {};
        for (const [key, value] of Object.entries(data)) {
          const cleanKey = key.trim();
          normalized[cleanKey] = typeof value === 'string' ? value.trim() : value;
        }
        results.push(normalized);
      })
      .on('end', () => resolve(results))
      .on('error', (err) => reject(err));
  });
};
