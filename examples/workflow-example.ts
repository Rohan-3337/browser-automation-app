import { createWorkflow, getWorkflowsByOrg } from '../lib/db/workflows';

// Example usage of the createWorkflow data function
async function exampleUsage() {
  try {
    // Create a new workflow for an organization
    const workflow = await createWorkflow(
      'org_123', // orgId
      'Customer Onboarding Workflow' // name (required)
    );

    console.log('Created workflow:', workflow);

    // Example of getting workflows by org
    const workflows = await getWorkflowsByOrg('org_123');
    console.log('All workflows for org:', workflows);

  } catch (error) {
    console.error('Error:', error);
  }
}

// Note: In a real application, you would call this function
// exampleUsage();