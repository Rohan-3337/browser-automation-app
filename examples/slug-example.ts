import { generateSlug, generateCustomSlug } from '../features/workflows/lib/generate-slug';

// Example usage of the slug generation utilities
async function exampleUsage() {
  try {
    // Generate a random adjective-animal slug
    const slug = generateSlug();
    console.log('Generated slug:', slug); // e.g., "brave-otter", "happy-fox"

    // Generate a custom slug with specific options
    const customSlug = generateCustomSlug({
      separator: '_',
      length: 3
    });
    console.log('Custom slug:', customSlug); // e.g., "happy_elephant_sleepy"

    // Generate multiple slugs to show variety
    console.log('\nMultiple slug examples:');
    for (let i = 0; i < 5; i++) {
      console.log(`  ${i + 1}. ${generateSlug()}`);
    }

  } catch (error) {
    console.error('Error:', error);
  }
}

// Note: In a real application, you would call this function
// exampleUsage();