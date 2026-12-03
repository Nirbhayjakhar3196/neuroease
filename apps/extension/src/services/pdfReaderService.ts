export function isPdfFileCandidate(file: Pick<File, 'name' | 'type'>): boolean {
  return (
    file.type.toLowerCase() === 'application/pdf' ||
    file.name.toLowerCase().endsWith('.pdf')
  );
}
