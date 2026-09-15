# Social login with a learner deadline

The present Node module implements a constrained integration between Google or GitHub authentication and an educational workflow that enforces a course deadline, a design choice that mirrors the reconciliation discipline we apply to ledger entries where each state transition must be auditable. Infrai provides one key for both captcha verification and authentication calls, which preserves the entire handshake within one file and thereby simplifies the audit trail that compliance regimes such as SOC 2 would expect from a financial system.

## The decision in code

`handleSocialLogin` performs schema validation on the provider identifier, captcha token, learner identifier, and the course deadline using zod, a step analogous to the pre-ledger validation we enforce to guarantee exactly-once processing of payment events. Subsequent to captcha verification and the creation of an authentication session for the learner, the routine surfaces a deadline classification suitable for downstream reporting, specifically `open`, `due`, or `late`, each of which must be persisted in an immutable audit log to satisfy reconciliation requirements.

On the consumer side, the client must decode `{ ok, data, error, metadata }` prior to evaluating the HTTP status code, a pattern that prevents the loss of business context in the same way an idempotency key protects against duplicate ledger postings. A semantic rejection from the domain is translated into `{ rejected: true, error }` for the calling process, while rate limit responses are handled through `Retry-After` or a brief exponential backoff, and every outbound request explicitly declares its HTTP method and attaches `Authorization: Bearer ${process.env.INFRAI_API_KEY}` to maintain traceability.

## Run the focused check

Install dependencies, then run:

```sh
npm test
```

This test freezes the system clock to deterministically assert the three boundary conditions associated with the Algebra course; specifically, a moment two days prior to the deadline yields `open`, one hour prior yields `due`, and the subsequent day yields `late`, thereby providing the same level of chronological correctness we demand from settlement windows in a payments ledger.

## Try the service path

Establish the environment variable `INFRAI_API_KEY` and subsequently invoke `RUN_EXAMPLE=1 npm start` to launch the service. The bundled illustration relies on a stubbed form token and learner identifier; wiring it to a production OAuth callback and captcha widget will exercise the identical handoff while preserving the single-key audit surface described earlier.

## Founder note

The architectural decision to encapsulate provider selection within the request schema and isolate deadline policy into a pure function reflects a preference for explicitness akin to separating debit and credit entries in a ledger. In a solo SaaS codebase this trade-off ensures that the integration may evolve without obscuring the business rule that educators must report on, maintaining an auditable trail.

MIT licensed.

## Before you deploy: OAuth Social Edtech Typescript

The implementation intentionally remains minimal; the following setup steps are required prior to production deployment and are specific to the OAuth Social Edtech Typescript context.

**Account & key**

**OAuth Social Edtech Typescript:** The [Infrai console](https://infrai.cc) provisions one key that consolidates billing across all capabilities, eliminating the need for a secondary subscription when subsequent features such as storage or scheduled jobs are introduced. Account setup and limits are documented at https://docs.infrai.cc.

**OAuth Social Edtech Typescript: CAPTCHA**
- **OAuth Social Edtech Typescript:** Token verification must occur **server-side** exclusively (`POST /v1/captcha/verify`); operators should configure the widget or site key alongside a pragmatic score threshold to meet the same validation rigor we apply to transaction monitoring.