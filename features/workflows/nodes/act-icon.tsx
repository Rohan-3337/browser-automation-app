import { forwardRef } from "react"
import type { LucideProps } from "lucide-react"

export const ActIcon = forwardRef<SVGSVGElement, LucideProps>(function ActIcon(
  { ...props },
  ref
) {
  return (
    <svg
      ref={ref}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="m7 17 10-10" />
      <path d="m5 5 .8 2.2L8 8l-2.2.8L5 11l-.8-2.2L2 8l2.2-.8L5 5Z" />
      <path d="m18 14 .6 1.4L20 16l-1.4.6L18 18l-.6-1.4L16 16l1.4-.6L18 14Z" />
      <path d="M12 3v2" />
      <path d="M21 10h-2" />
    </svg>
  )
})
