# AI_USAGE.md

## AI Tool Usage Disclosure

AI tools were used in this assessment.

Use focused on implementation guidance, NestJs validation patterns, MongoDB aggregation reasoning, Nestjs test scaffolding, and documentation support.

All outputs were reviewed and adjusted against the actual requirements and expected API behavior.

---

## Tools Used

- Tool name: ChatGPT and Claude sonnet
- Version / model: GPT-5.4 Thinking / model: Claude sonnet 4.6
- How frequently used: heavy

---

## What AI Was Used For

AI was used for the following:

- Code scaffolding
  - Scaffold NestJS controller, service, DTO, and schema examples
  - Scaffold NestJs test examples for controller and route-level testing

- Debugging ideas
  - Explained why validation was not triggering using NestJS validator
  - Explained why after fixing concurrency issue some data were lost 

- Architecture reasoning
  - Clarified NestJS module responsibilities
  - Clarified the difference between model name and collection name
  - Explained feature module boundaries versus root module responsibilities
  - Explained fixed time-bucket aggregation semantics

- Other
  - Helped explain MongoDB bucketing logic and aggregation windows
  - Helped interpret acceptance criteria and edge-case handling requirements
---

## Verification Process

AI-generated output was verified through:

- Manual reasoning
  - Reviewed all suggested controller, DTO, and service structures against the requested API contract
  - Checked that route shapes, validation rules, and response shapes matched the stated requirements
  - Reviewed aggregation semantics, especially time bucket alignment and interval handling

- Correction through iteration
  - Refined earlier suggestions when requirements became clearer
  - Adjusted validation, and aggregation explanations based on follow-up questions

- Behavior validation by examples
  - Used concrete timestamp and bucket examples to verify interval behavior
  - Checked expected output examples against the aggregation design

---

## Corrections Made to AI Output

Several AI outputs required correction or refinement during the conversation:

- Validation assumptions
  - Clarified that DTOs alone do not enforce validation without `ValidationPipe`
  - Clarified that TypeScript types alone do not validate runtime input

- MongoDB aggregation structure
  - Clarified that raw field assignment such as `ts: '$ts'` is invalid inside `$group`
  - Corrected the approach to compute the bucket key in `_id` and project it later into `ts`

- Bucket semantics
  - Clarified that bucket start times are aligned to interval boundaries, not automatically anchored to the request `from` value

No AI-generated output was accepted as final without review. AI was used to accelerate scaffolding, reasoning, and test setup, while implementation details, correctness, and requirement alignment were manually verified and refined before submission.