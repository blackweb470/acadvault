export interface CsvStudentRow {
  matric_no: string;
  full_name: string;
  email: string;
  level: number;
}

export interface CsvParseResult {
  rows: CsvStudentRow[];
  errors: string[];
}

/**
 * Parses CSV with columns: matric_no, full_name, email, level
 * Header row is optional if the first row starts with matric/full_name.
 */
export function parseStudentsCsv(
  csvText: string,
  allowedLevels?: number[]
): CsvParseResult {
  const lines = csvText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

  const rows: CsvStudentRow[] = [];
  const errors: string[] = [];

  if (lines.length === 0) {
    return { rows, errors: ['CSV is empty.'] };
  }

  let startIndex = 0;
  const firstCols = lines[0].split(',').map((c) => c.trim().toLowerCase());
  if (
    firstCols[0]?.includes('matric') ||
    firstCols[1]?.includes('name') ||
    firstCols[2]?.includes('email')
  ) {
    startIndex = 1;
  }

  for (let i = startIndex; i < lines.length; i++) {
    const lineNum = i + 1;
    const cols = lines[i].split(',').map((c) => c.trim().replace(/^"|"$/g, ''));

    if (cols.length < 4) {
      errors.push(`Line ${lineNum}: Expected 4 columns (matric_no, full_name, email, level).`);
      continue;
    }

    const [matric_no, full_name, email, levelStr] = cols;
    const level = Number(levelStr);

    if (!matric_no) {
      errors.push(`Line ${lineNum}: Missing matric number.`);
      continue;
    }
    if (!full_name) {
      errors.push(`Line ${lineNum}: Missing full name.`);
      continue;
    }
    if (!email || !email.includes('@')) {
      errors.push(`Line ${lineNum}: Invalid email "${email}".`);
      continue;
    }
    const isValidLevel = allowedLevels?.length
      ? allowedLevels.includes(level)
      : Number.isInteger(level) && level >= 100 && level <= 9900;

    if (!isValidLevel) {
      errors.push(
        allowedLevels?.length
          ? `Line ${lineNum}: Level must be one of ${allowedLevels.join(', ')}.`
          : `Line ${lineNum}: Level must be a valid number (e.g. 100, 200, 600).`
      );
      continue;
    }

    rows.push({ matric_no, full_name, email: email.toLowerCase(), level });
  }

  return { rows, errors };
}
