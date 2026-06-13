import nodemailer from "nodemailer";

let transporter;

const getTransporter = () => {
  if (transporter) {
    return transporter;
  }

  transporter = nodemailer.createTransport({
    service: process.env.SMTP_SERVICE || "gmail",
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASSWORD,
    },
  });

  return transporter;
};

const isEmailEnabled = () =>
  process.env.ENABLE_EMAIL_DELIVERY === "true" &&
  process.env.EMAIL_USER &&
  process.env.EMAIL_PASSWORD;

export const sendEmail = async ({ to, subject, text, html }) => {
  if (!isEmailEnabled()) {
    console.warn(
      JSON.stringify({
        level: "warn",
        event: "email_skipped",
        reason: "email_delivery_disabled",
        to,
        subject,
      }),
    );
    return { skipped: true };
  }

  const mailer = getTransporter();
  const info = await mailer.sendMail({
    from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
    to,
    subject,
    text,
    html,
  });

  console.log(
    JSON.stringify({
      level: "info",
      event: "email_sent",
      to,
      subject,
      messageId: info.messageId,
    }),
  );

  return info;
};

export const sendPasswordResetEmail = async ({ email, name, rawToken }) => {
  const clientUrl = process.env.CLIENT_URL || "http://localhost:5173";
  const resetLink = `${clientUrl}/reset-password?token=${encodeURIComponent(rawToken)}`;
  const subject = "TalentBridge password reset";
  const text = `Hello ${name}, reset your TalentBridge password using this link: ${resetLink}`;
  const html = `
    <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #111827;">
      <h2>TalentBridge Password Reset</h2>
      <p>Hello ${name},</p>
      <p>Use the link below to reset your password:</p>
      <p><a href="${resetLink}">${resetLink}</a></p>
      <p>If you did not request this, you can ignore this email.</p>
    </div>
  `;

  return sendEmail({
    to: email,
    subject,
    text,
    html,
  });
};
