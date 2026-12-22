"use client"

import { Moon, Sun } from "lucide-react"
import { useTheme } from "next-themes"
import { Button } from "@/components/ui/button"

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme()

  return (
<Button
  type="button"
  variant="outline"
  size="icon"
  className="relative size-11 shrink-0 rounded-md"
  aria-label="Toggle light and dark appearance"
  title="Toggle light and dark appearance"
  onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
>
  <Sun className="size-4 dark:hidden" aria-hidden="true" />
  <Moon className="hidden size-4 dark:block" aria-hidden="true" />
</Button>
  )
}
