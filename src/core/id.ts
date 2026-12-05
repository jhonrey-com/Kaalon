let idCounter = 0;

export function createNodeId(prefix = 'el'): string {
  idCounter += 1;
  const rand = Math.random().toString(36).slice(2, 6);
  return `${prefix}-${Date.now().toString(36)}-${idCounter}-${rand}`;
}
