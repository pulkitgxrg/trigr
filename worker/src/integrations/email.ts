import nodemailer from "nodemailer";
import { required } from "./context";
import type { ActionHandler } from "./types";

export type SmtpCredentials = { user: string; pass: string; host?: string };

const SMTP_PORT = 587;
const DEFAULT_HOST = "smtp.gmail.com";
const DEFAULT_FROM = "project.pulkitgarg@gmail.com";
const SUBJECT = "Your Trigr workflow has run";

const defaultTransport = nodemailer.createTransport({
  host: process.env.SMTP_ENDPOINT || DEFAULT_HOST,
  port: SMTP_PORT,
  auth: { user: process.env.SMTP_USERNAME, pass: process.env.SMTP_PASSWORD },
});

const userTransport = (smtp: SmtpCredentials) =>
  nodemailer.createTransport({
    host: smtp.host || DEFAULT_HOST,
    port: SMTP_PORT,
    auth: { user: smtp.user, pass: smtp.pass },
  });

export async function sendEmail(to: string, body: string, smtp?: SmtpCredentials) {
  const transport = smtp ? userTransport(smtp) : defaultTransport;
  await transport.sendMail({
    from: smtp ? smtp.user : DEFAULT_FROM,
    sender: "Trigr",
    to,
    subject: SUBJECT,
    text: body,
  });
}

export const emailAction: ActionHandler = async (ctx) => {
  const to = required(ctx.text("email"), "Recipient");
  const body = required(ctx.text("body"), "Email body");
  const user = ctx.field("smtpUser").trim();
  const pass = user ? await ctx.secret("smtpPassword") : "";
  const smtp = user && pass ? { user, pass, host: ctx.field("smtpHost").trim() || undefined } : undefined;
  await sendEmail(to, body, smtp);
  return { summary: `Email sent to ${to}${smtp ? ` from ${smtp.user}` : ""}` };
};
