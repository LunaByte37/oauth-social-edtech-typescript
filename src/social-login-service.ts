import { z } from "zod";
import { InfraiClient, InfraiError } from "./infrai-client.js";
import { deadlineStatus, type Course } from "./deadline.js";

const bodySchema = z.object({ provider: z.enum(["google", "github"]), captchaWidgetRecordId: z.string().min(1), captchaToken: z.string().min(1), userId: z.string().min(1), course: z.object({ id: z.string(), title: z.string(), deadline: z.string() }) });
export async function handleSocialLogin(input: unknown) {
  const body = bodySchema.parse(input);
  const client = new InfraiClient();
  try {
    const authorizeUrl = await client.oauthAuthorizeUrl(body.provider, "https://edtech.example.test/login", "https://edtech.example.test/oauth/callback");
    await client.verifyCaptcha(body.captchaWidgetRecordId, body.captchaToken, "social_login");
    const session = await client.createSession(body.userId);
    return { authorizeUrl, session, course: body.course, deadline: deadlineStatus(body.course as Course) };
  } catch (error) {
    if (error instanceof InfraiError && error.status < 500) return { rejected: true, error: error.detail };
    throw error;
  }
}

if (process.env.RUN_EXAMPLE === "1") {
  handleSocialLogin({ provider: "google", captchaWidgetRecordId: "widget-record-id-from-form", captchaToken: "token-from-form", userId: "learner-42", course: { id: "algebra", title: "Algebra", deadline: "2026-09-10T12:00:00Z" } }).then(console.log).catch(console.error);
}
