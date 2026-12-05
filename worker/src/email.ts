const nodemailer = require("nodemailer");

export type SmtpCredentials = {
  user: string;
  pass: string;
  host?: string;
};

const DEFAULT_FROM = "project.pulkitgarg@gmail.com";

const defaultTransport = nodemailer.createTransport({
  host: process.env.SMTP_ENDPOINT || "smtp.gmail.com",
  port: 587,
  auth: {
    user: process.env.SMTP_USERNAME,
    pass: process.env.SMTP_PASSWORD,
  },
});

function userTransport(smtp: SmtpCredentials) {
  return nodemailer.createTransport({
    host: smtp.host || "smtp.gmail.com",
    port: 587,
    auth: {
      user: smtp.user,
      pass: smtp.pass,
    },
  });
}

export async function sendEmail(to: string, body: string, smtp?: SmtpCredentials): Promise<void> {
  try {
    if (!to || !body) {
      throw new Error(`Invalid email or body: to=${to}, body=${body}`);
    }

    const transport = smtp ? userTransport(smtp) : defaultTransport;

    await transport.sendMail({
      from: smtp ? smtp.user : DEFAULT_FROM,
      sender: "Trigr",
      to,
      subject: "Your Trigr workflow has run",
      text: body,
    });

    console.log(`Email sent to ${to}${smtp ? ` via ${smtp.user}` : ""}`);
  } catch (err) {
    console.error(`Failed to send email to ${to}:`, err);
    throw err;
  }
}
