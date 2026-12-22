import { getResendClient } from "@/lib/resend"

export async function sendEmail({
  to,
  subject,
  body,
  idempotencyKey,
}: {
  to: string
  subject: string
  body: string
  idempotencyKey?: string
}) {
  const { data, error } = await getResendClient().emails.send(
    {
      from: "onboarding@resend.dev",
      to: [to],
      subject,
      text: body,
    },
    idempotencyKey ? { idempotencyKey } : undefined
  )

  if (error) {
    throw new Error(`Resend failed to send email: ${error.message}`)
  }
  if (!data) {
    throw new Error("Resend returned no email data")
  }

  return { emailId: data.id }
}
