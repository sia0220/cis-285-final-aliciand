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

## Step 4 - Testing and Delivery
