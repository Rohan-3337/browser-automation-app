import { uniqueNamesGenerator, adjectives, animals } from 'unique-names-generator';

/**
 * Generate a random slug using an adjective and an animal (e.g., "brave-otter")
 * @returns A random hyphenated name string
 */
export function generateSlug(): string {
  return uniqueNamesGenerator({
    dictionaries: [adjectives, animals],
    separator: '-',
    length: 2
  });
}

/**
 * Generate a random slug with custom options
 * @param options - Configuration options for the slug generator
 * @returns A random string based on the options
 */
export function generateCustomSlug(options: {
  adjectives?: string[];
  animals?: string[];
  separator?: string;
  length?: number;
}): string {
  return uniqueNamesGenerator({
    dictionaries: [
      options.adjectives ?? adjectives,
      options.animals ?? animals
    ],
    separator: options.separator ?? '-',
    length: options.length ?? 2
  });
}

// Example usage:
// console.log(generateSlug()); // "brave-otter"
// console.log(generateCustomSlug({ separator: '_', length: 3 })); // "happy_elephant_sleepy"