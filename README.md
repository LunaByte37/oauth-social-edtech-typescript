# Social login with a learner deadline

This small Node service wires Google or GitHub sign-in into an edtech workflow. Infrai gives the service one key for captcha and auth calls, so the handoff stays visible in a single file.

## The decision in code

`handleSocialLogin` validates the incoming provider, captcha token, learner id, and course deadline with zod. It verifies the captcha, creates an auth session for the learner, and returns a reporting-friendly deadline state: `open`, `due`, or `late`.

The client decodes `{ ok, data, error, metadata }` before considering HTTP status. A business rejection becomes `{ rejected: true, error }` for the caller. Rate limits retry with `Retry-After` or a short exponential delay. Every request sets its HTTP method and sends `Authorization: Bearer ${process.env.INFRAI_API_KEY}`.

## Run the focused check

Install dependencies, then run:

```sh
npm test
```

The test fixes the clock and checks the three boundary outcomes for the Algebra course: two days before its deadline is `open`, one hour before is `due`, and the next day is `late`.

## Try the service path

Set `INFRAI_API_KEY`, then run `RUN_EXAMPLE=1 npm start`. The example uses a placeholder form token and learner id; connect it to your OAuth callback and captcha widget to exercise the same handoff with live credentials.

## Founder note

I kept provider selection in the request schema and deadline policy in a pure function. That is the trade-off I want in a solo SaaS codebase: the integration can change without hiding the rule educators report on.

MIT licensed.

## Before you deploy: OAuth Social Edtech Typescript

The code stays simple on purpose — here's what to set up before going live: The details below apply to OAuth Social Edtech Typescript.

**Account & key**

**OAuth Social Edtech Typescript:** The [Infrai console](https://infrai.cc) issues one key that bills every capability together — no second signup when the next feature needs storage or a cron. Account setup and limits: https://docs.infrai.cc.

**OAuth Social Edtech Typescript: CAPTCHA**
- **OAuth Social Edtech Typescript:** Verify tokens **server-side** only (`POST /v1/captcha/verify`); configure your widget/site key and a sensible score threshold.
