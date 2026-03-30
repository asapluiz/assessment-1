# AI Code Summary

<!-- 
This file tracks all AI-generated or AI-assisted code in this project.
Fill in entries as you use AI tools during development.

Format per entry:
## [Date] - [Feature/Fix Description]
- **Tool used:** (e.g., GitHub Copilot, ChatGPT-4, Claude)
- **What was generated:** (brief description)
- **Modifications made:** (what you changed from the AI output)
- **Files affected:** (list of files)
-->

## 2026-03-28 — Add missing @nestjs/testing dev dependency

- **Files changed:** `package.json`, `yarn.lock`
- **What changed:**
  - Added `@nestjs/testing` to `devDependencies` via `yarn add --dev @nestjs/testing`
- **Why:**
  - `device.controller.spec.ts` imports from `@nestjs/testing` but the package was absent, causing a TypeScript module resolution error at compile/test time
- **Verified:**
  - Run `yarn test` to confirm the import resolves and the controller test passes


## 2026-03-29T00:00:00Z
- **Files changed**
  - `apps/api/src/device/deviceHistory.dto.ts`
- **What changed**
  - Added `@IsNotEmpty()` to optional `sensor` query field.
  - Added `@MaxLength(100)` to `sensor` query field.
- **Why**
  - Prevent empty/invalid sensor filters from being treated as valid input.
  - Keep validation behavior consistent with bounded string inputs used elsewhere in DTOs.
- **How verified**
  - Static review only.
  - Please run API/unit tests locally to confirm (`npm test` / project-specific test command).


## 2026-03-29
- **Files changed:** `apps/api/src/__tests__/device.controller.spec.ts`
- Updated the second test case to assert that invalid query params (`'t'` for numeric fields) cause the controller to throw, rather than succeed
- Added `rejects.toThrow()` assertion and verified service is not called on invalid input
- **Why:** The original test incorrectly expected success with invalid input; the test should prove validation rejects bad params
- **Verification:** Test suite to be run with `npm test` / `pnpm test`


## 2026-03-29
- **Files changed:** `apps/api/src/__tests__/device.controller.spec.ts`
- Replaced `rejects.toThrow()` approach with direct DTO validation using `plainToInstance` + `validate()` from `class-validator`
- **Why:** `ValidationPipe` does not run in NestJS unit tests; the controller was resolving instead of rejecting, causing the test to fail
- **Verification:** Test asserts `errors.length > 0` for invalid input and confirms `getDeviceHistory` is never called


## 2026-03-29
- **Files changed:** `apps/api/src/__tests__/device.controller.spec.ts`
- Added param validation unit test using `plainToInstance` + `validate()` for missing `deviceId`
- Added query param validation unit test for invalid types (`'t'` strings for numeric fields)
- **Why:** `ValidationPipe` does not run in NestJS unit tests; direct DTO validation is needed to prove decorators are correctly defined
- **Verification:** Both tests assert `errors.length > 0` and confirm `getDeviceHistory` is never called on invalid input


## 2026-03-29
- **Files changed:** `apps/api/src/__tests__/integration/deviceAggregate.integration.test.ts`
- Fixed field names in `EXPECTED_5_MIN_1000_TO_3000_INTERVAL_DATA` and `EXPECTED_5_MIN_1000_TO_1500_INTERVAL` from `minValue/maxValue/avgValue` to `min/max/avg`
- **Why:** API response uses `min/max/avg`; test constants used wrong field names causing `objectContaining` to fail
- **Verification:** Integration tests should now pass with correct field name matching


## Audit Trail
**Date:** 2026-03-30

### Scope
This document records implementation decisions and notable implementation changes for the NestJS + MongoDB API in this assessment.

### Decisions

#### 1. MongoDB integration
- `MongooseModule.forRoot(...)` is used in `AppModule` to establish the database connection.
- Connection lifecycle logging is attached through `onConnectionCreate`.

#### 2. Model registration
- `MongooseModule.forFeature([{ name, schema }])` is used inside the feature module.
- `name` is the Mongoose model name, not the collection name.
- The device schema is explicitly bound to the collection `devices.history`.

#### 3. Validation
- Request validation is enforced through NestJS `ValidationPipe`.
- `class-validator` and `class-transformer` are required.
- `transform: true` is required for numeric query conversion.
- DTOs are used for both route params and query params.

#### 4. Testing
- Unit tests and long-running route or database tests are separated.
- Fast tests use standard `*.spec.ts` files.
- Slower integration or end-to-end tests use separate patterns such as `*.e2e-spec.ts`.
- Route-level testing uses `supertest`.
- Database-backed tests should use a dedicated test database or in-memory MongoDB.

#### 5. Time bucketing
- Aggregation is based on fixed time buckets, not rolling windows.
- Supported intervals discussed:
  - `1m`
  - `5m`
  - `1h`
  - `1d`
- Interval mapping:
  - `1m` → 60
  - `5m` → 300
  - `1h` → 3600
  - `1d` → 86400
- Bucket timestamps represent the bucket start time.

#### 6. Bucket alignment
- Buckets are aligned to global interval boundaries.
- They do not start from the request `from` value.
- Example:
  - with a 5-minute interval, `ts = 1000` belongs to bucket `900`

#### 7. Numeric-only aggregation
- Aggregation applies only to numeric sensor values.
- Non-numeric, null, empty, or missing `value` fields are excluded before grouping.

#### 8. Aggregation pipeline
- Recommended stage order:
  1. `$match`
  2. `$group`
  3. `$project`
  4. `$sort`
- Bucket grouping uses:
  - `$subtract` with `$mod` to round timestamps down to the nearest interval boundary
- The bucket key is computed in `_id` and then projected into `ts`.
