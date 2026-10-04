import { TaskChooseOrganization } from "@clerk/nextjs";

export default function ChooseOrganizationPage() {
  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-md">
        <h1 className="text-2xl font-bold text-center mb-6">Choose Organization</h1>
        <TaskChooseOrganization redirectUrlComplete="/" />
      </div>
    </div>
  );
}