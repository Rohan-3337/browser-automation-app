"use client"

import { useAuth } from "@clerk/nextjs"
import { useRouter } from "next/navigation"

export function useProUpgrade() {
  const { has, isLoaded, orgId } = useAuth()
  const router = useRouter()

  return {
    isPro: isLoaded && Boolean(orgId) && Boolean(has?.({ plan: "org:pro" })),
    hasOrganization: isLoaded && Boolean(orgId),
    isLoaded,
    upgrade: () => router.push("/pricing"),
  }
}
