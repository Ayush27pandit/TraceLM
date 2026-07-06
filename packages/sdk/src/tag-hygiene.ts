const warnedTags = new Set<string>();

const UUID_LIKE = /^[0-9a-f]{8}-[0-9a-f]{4}-/i;

export function checkTagHygiene(tag: string): void {
  if (warnedTags.has(tag)) return;

  const isHighCardinality = tag.length > 64 || UUID_LIKE.test(tag);
  if (isHighCardinality) {
    warnedTags.add(tag);
    console.warn(`tag "${tag}" looks high-cardinality — ensure tags represent features/endpoints, not per-request identifiers`);
  }
}
