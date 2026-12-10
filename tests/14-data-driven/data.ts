/**
 * Readers for the lesson 14 data files. They run while Playwright collects
 * the tests - before any test, in every worker - so they are synchronous and
 * throw on a bad file: a broken row should stop the run at collection, not
 * turn into a test that fails for a reason nobody reads.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

export interface LoginCase {
  id: string;
  username: string;
  password: string;
  expected: string;
}

const FIELDS = ['id', 'username', 'password', 'expected'] as const;

function dataFile(name: string): string {
  // Relative to this file, not to wherever `npx playwright test` was started.
  return readFileSync(join(__dirname, 'data', name), 'utf8');
}

function checked(rows: Record<string, unknown>[], file: string): LoginCase[] {
  const ids = new Set<string>();
  return rows.map((row, index) => {
    for (const field of FIELDS) {
      if (typeof row[field] !== 'string') {
        throw new Error(`${file}, row ${index + 1}: "${field}" is missing or not text`);
      }
    }
    const id = row.id as string;
    // Test titles must be unique; Playwright refuses duplicates anyway, but
    // with a message about titles, not about the data file.
    if (ids.has(id)) throw new Error(`${file}: id "${id}" is used twice`);
    ids.add(id);
    return { id, username: row.username as string, password: row.password as string, expected: row.expected as string };
  });
}

export function loginsFromJson(name = 'logins.json'): LoginCase[] {
  const parsed: unknown = JSON.parse(dataFile(name));
  if (!Array.isArray(parsed)) throw new Error(`${name}: expected an array of rows`);
  return checked(parsed, name);
}

/**
 * RFC 4180 CSV: fields separated by commas, a field with a comma, quote or
 * line break is wrapped in double quotes, and a quote inside it is doubled.
 * Spaces are kept - "tomsmith " is a different username. A real project
 * would use a library (csv-parse); this is short enough to read in a lesson.
 */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (quoted) {
      if (char === '"' && text[i + 1] === '"') {
        field += '"';
        i++;
      } else if (char === '"') {
        quoted = false;
      } else {
        field += char;
      }
    } else if (char === '"') {
      quoted = true;
    } else if (char === ',') {
      row.push(field);
      field = '';
    } else if (char === '\n' || char === '\r') {
      if (char === '\r' && text[i + 1] === '\n') i++;
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else {
      field += char;
    }
  }
  if (quoted) throw new Error('CSV: a quoted field is never closed');
  if (field !== '' || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  return rows;
}

export function loginsFromCsv(name = 'logins.csv'): LoginCase[] {
  const [header, ...lines] = parseCsv(dataFile(name));
  if (!header) throw new Error(`${name}: empty file`);
  const rows = lines.map((cells, index) => {
    if (cells.length !== header.length) {
      throw new Error(`${name}, line ${index + 2}: ${cells.length} fields, header has ${header.length}`);
    }
    return Object.fromEntries(header.map((column, c) => [column, cells[c]]));
  });
  return checked(rows, name);
}
