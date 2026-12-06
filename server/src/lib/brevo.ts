// server/src/lib/brevo.ts
interface SendEmailParams {
  toEmail: string;
  toName?: string;
  subject: string;
  htmlContent: string;
  textContent: string;
}

export async function sendBrevoEmail({
  toEmail,
  toName,
  subject,
  htmlContent,
  textContent,
}: SendEmailParams): Promise<boolean> {
  const apiKey = process.env.BREVO_API_KEY;
  const senderEmail = process.env.BREVO_SENDER_EMAIL;
  const senderName = process.env.BREVO_SENDER_NAME || "Stray Safe";

  if (!apiKey || !senderEmail) {
    console.warn("[Brevo] Missing BREVO_API_KEY or BREVO_SENDER_EMAIL; skipping email.");
    return false;
  }

  const response = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      accept: "application/json",
      "api-key": apiKey,
      "content-type": "application/json",
    },
    body: JSON.stringify({
      sender: { name: senderName, email: senderEmail },
      to: [{ email: toEmail, ...(toName ? { name: toName } : {}) }],
      subject,
      htmlContent,
      textContent,
    }),
  });

  if (!response.ok) {
    const errBody = await response.text();
    console.error(`[Brevo] Failed (${response.status}):`, errBody);
    return false;
  }

  return true;
}