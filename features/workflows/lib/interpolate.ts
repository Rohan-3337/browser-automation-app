/**
 * Interpolate placeholders in a text string using node outputs.
 *
 * Placeholders are in the format {{ nodeId.path.to.value }} where:
 * - nodeId is the ID of a node in the workflow
 * - path.to.value is a dot/bracket notation path to the value in that node's output
 *
 * Examples:
 *   {{ node1.title }}           → outputs node1.output.title
 *   {{ node2.items[0].name }}   → outputs node2.output.items[0].name
 *   {{ node3.result.count }}    → outputs node3.output.result.count
 *
 * If a placeholder resolves to undefined/null, it's replaced with an empty string.
 * If it resolves to an object/array, it's JSON stringified.
 */

export interface NodeOutputs {
  [nodeId: string]: unknown;
}

/**
 * Get a value from an object using a dot/bracket notation path.
 * Supports paths like: "title", "items[0].name", "result.count", "data.users[1].address.city"
 */
function getValueByPath(obj: unknown, path: string): unknown {
  if (obj === null || obj === undefined) return undefined;

  // Parse the path into segments (handles both dot and bracket notation)
  const segments = path.split(/[.\[\]]+/).filter(Boolean);

  let current: unknown = obj;
  for (const segment of segments) {
    if (current === null || current === undefined) return undefined;

    if (Array.isArray(current)) {
      const index = parseInt(segment, 10);
      if (isNaN(index) || index < 0 || index >= current.length) return undefined;
      current = current[index];
    } else if (typeof current === 'object') {
      current = (current as Record<string, unknown>)[segment];
    } else {
      return undefined;
    }
  }

  return current;
}

/**
 * Format a value for interpolation.
 * - undefined/null → empty string
 * - object/array → JSON string
 * - primitive → string representation
 */
function formatValue(value: unknown): string {
  if (value === undefined || value === null) return '';
  if (typeof value === 'object') return JSON.stringify(value);
  return String(value);
}

/**
 * Interpolate placeholders in text using node outputs.
 *
 * @param text - The text containing placeholders like {{ nodeId.path }}
 * @param nodeOutputs - Object mapping node IDs to their outputs
 * @returns The text with all placeholders replaced
 *
 * @example
 * const text = "Hello {{ user.name }}, you have {{ notifications[0].count }} new messages";
 * const outputs = {
 *   user: { name: "Alice", age: 30 },
 *   notifications: [{ count: 5, type: "email" }]
 * };
 * interpolate(text, outputs); // "Hello Alice, you have 5 new messages"
 */
export function interpolate(text: string, nodeOutputs: NodeOutputs): string {
  if (!text || typeof text !== 'string') return text;

  // Node IDs are UUIDs, so they may start with a digit and contain hyphens.
  const placeholderRegex = /\{\{\s*([^.{}\s]+)\.([^}]+?)\s*\}\}/g;

  return text.replace(placeholderRegex, (_match, nodeId, path) => {
    const nodeOutput = nodeOutputs[nodeId];
    if (nodeOutput === undefined) return '';

    const value = getValueByPath(nodeOutput, path.trim());
    return formatValue(value);
  });
}