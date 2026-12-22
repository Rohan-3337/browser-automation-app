import { PricingTable } from "@clerk/nextjs"

export default function PricingPage() {
  return (
    <main className="flex flex-1 flex-col items-center gap-6 overflow-y-auto p-4 sm:p-8">
      <div className="w-full max-w-5xl space-y-2 text-center">
        <h1 className="text-3xl font-semibold tracking-tight">Plans for your organization</h1>
        <p className="text-muted-foreground">
          Choose a plan to unlock more for your team.
        </p>
      </div>
      <PricingTable for="organization" />
    </main>
  )
}
