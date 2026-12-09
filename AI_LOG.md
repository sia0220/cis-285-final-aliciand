# AI Log - CIS 285 Final Project

**Name:** Alicia Anderson
**Feature:** F1 - Close a Group

## Step 2 - Existing System and Feature Planning

### Architecture Diagram

**Prompt:** Analyze the existing Spliit source code and generate
a PlantUML component diagram showing the browser, Next.js,
tRPC, shared logic, Prisma, PostgreSQL, and their dependencies.

**Output:** The AI generated design/final/architecture.puml
and added an explanation of the existing architecture to
docs/final/feature-plan.md.

### Data Model Diagram

**Prompt:** Read prisma/schema.prisma and generate a PlantUML
class diagram containing all existing models, fields, enums,
relationships, and multiplicities.

**Output:** The AI generated design/final/data-model.puml
and added an explanation of the existing database model to
docs/final/feature-plan.md.

### Add Expense Request Trace

**Prompt:** Trace the existing Add Expense request from the
React form through tRPC, validation, shared logic, and Prisma,
identifying the actual source files.

**Output:** The AI inspected the existing implementation
and documented the request flow in Section 1 of
docs/final/feature-plan.md.

### Feature Plan and Sequence Diagram

**Prompt:** Complete the feature plan for F1, Close a Group,
using the required outline, including affected files,
functional requirements, acceptance criteria, a nonfunctional
requirement, database changes, API design, UI design,
and a PlantUML sequence diagram.

**Output:** The AI completed docs/final/feature-plan.md
and generated design/final/sequence.puml. The proposed
design uses an isClosed Boolean field, a group status
mutation, and server-side validation of expense operations.

### Feature Plan Review

**Prompt:** Review the feature plan and UML diagrams against
the existing Spliit source code and final project requirements.
Identify and correct any inaccuracies or missing requirements.

**Output:** Codex reviewed the feature plan and all three
PlantUML diagrams against the existing Prisma schema,
expense form, tRPC procedures, shared API functions, and
group components.

**Review findings and corrections:**

- Updated the architecture diagram to show the browser's
  direct use of shared calculation helpers and Zod schemas.
- Updated the sequence diagram to explicitly show the create,
  update, and delete expense procedures checking the stored
  group status and rejecting requests before database writes.
- Clarified the use of the existing getGroup function for
  the planned server-side status checks.
- Added an acceptance measure for NFR-01.

Codex confirmed that the Add Expense request trace matches
the existing code and that the data model diagram matches
the current Prisma schema. No corrections to the data
model diagram were necessary.

Only planning documents were modified. No application
code was changed.

## Step 3 - Implementation

### Feature Implementation

**Prompt:** Read the feature plan and implement F1, Close a
Group, following the existing Spliit conventions. Add the
Prisma migration, tRPC functionality, server-side validation,
UI controls, at least three Jest unit tests, and an
idempotent demo seed script.

**Output:** Codex implemented the Close a Group feature
on the feature/aliciand-final branch.

The implementation included:

- Added the isClosed Boolean field to the Group model.
- Created and applied the Prisma migration
  20261209213940_add_group_is_closed.
- Added a Zod-validated tRPC mutation for closing and
  reopening a group.
- Added the Close/Reopen toggle to the group settings form.
- Added a Closed banner to the shared group layout.
- Updated the expense creation, editing, and deletion
  procedures to check the persisted group status and return
  a FORBIDDEN error before performing database writes.
- Created closed-group.test.ts for testing the new logic.
- Added an idempotent seed:demo script that creates the
  final-demo group with three participants and three expenses.
- Added a test results table to the feature plan.

**Automated verification:**

| Command | Result |
|---|---|
| npm test -- --runInBand | Pass - 44 test suites, 518 tests |
| npm run check-types | Pass |
| npx prisma migrate dev --name add_group_is_closed | Pass |
| npm run seed:demo | Pass |

The demo seed script was executed twice and produced the
same group, participant, and expense counts both times,
confirming idempotency.

Manual verification of the Close group button, Closed banner,
and Reopen group functionality is pending.

No commits or pushes were made by Codex.

## Step 4 - Testing and Delivery

### Testing and Verification

**Prompt:** Implement and run Jest unit tests covering the
closed-group expense restrictions and verify the application
using npm test and npm run check-types.

**Output:** Codex created closed-group.test.ts to verify
the server-side restrictions for expense creation, editing,
and deletion when a group is closed.

**Test results:**

| Test | Result |
|---|---|
| npm test | Pass |
| npm run check-types | Pass |
| FR-01: Close group and display Closed banner | Pass |
| FR-02: Reject expense creation while closed | Pass |
| FR-03: Reject expense editing while closed | Pass |
| FR-04: Reject expense deletion while closed | Pass |
| FR-05: Reopen group and restore expense operations | Pass |
| Demo seed script | Pass |
| Demo seed idempotency | Pass |

All automated checks and manual feature tests were
completed successfully. The group status persisted after
refreshing the page, and normal expense functionality
was restored after reopening the group.

The test results were recorded in
docs/final/feature-plan.md.
