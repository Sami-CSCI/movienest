// Sends an email with the Brevo API. A failed email never breaks the request.
async function sendEmail(to, subject, text) {
  const { BREVO_API_KEY, EMAIL_FROM } = process.env;

  if (!BREVO_API_KEY || !EMAIL_FROM) {
    console.log(`Email skipped (not configured): ${subject}`);
    return false;
  }

  try {
    const response = await fetch(process.env.BREVO_URL || "https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: { "api-key": BREVO_API_KEY, "content-type": "application/json" },
      body: JSON.stringify({
        sender: { name: "MovieNest", email: EMAIL_FROM },
        to: [{ email: to }],
        subject,
        textContent: text,
      }),
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) throw new Error(`Brevo answered ${response.status}`);
    return true;
  } catch (error) {
    console.error("Email failed:", error.message);
    return false;
  }
}

module.exports = sendEmail;
