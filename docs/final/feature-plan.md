# Feature plan: Close a Group

## 1. Existing system (Part A)

The existing Spliit application uses Next.js App Router pages and React components for its browser interface; interactive components send queries and mutations through the tRPC client and `/api/trpc` route to router procedures, while server pages and components can call shared `src/lib/` functions directly. Those procedures and shared functions use common validation and application logic, with Prisma Client and its PostgreSQL adapter persisting data in PostgreSQL; Prisma CLI configuration supplies the database connection for migrations. The current architecture is shown in the [component diagram](../../design/final/architecture.puml).

The existing data model stores groups, participants, expenses, categories, expense shares and documents, recurring expense links, and activity records, with the schema’s optional relations, foreign keys, and enums shown in the [data model diagram](../../design/final/data-model.puml).

### Add Expense request trace

In `src/app/groups/[groupId]/expenses/expense-form.tsx`, `ExpenseForm` validates input with `expenseFormSchema` through `zodResolver`, converts monetary values to minor units, and calls its `onSubmit`; `src/app/groups/[groupId]/expenses/create-expense-form.tsx` implements that callback using `trpc.groups.expenses.create.useMutation()`. The tRPC client in `src/trpc/client.tsx` sends the mutation over HTTP to `src/app/api/trpc/[trpc]/route.ts`, which dispatches it to `appRouter` (`src/trpc/routers/_app.ts`) and `createGroupExpenseProcedure` (`src/trpc/routers/groups/expenses/create.procedure.ts`). The procedure validates `groupId`, `expenseFormValues` with `expenseFormSchema` from `src/lib/schemas.ts`, and the optional participant and expense IDs, then calls `createExpense` in `src/lib/api.ts`. That function checks the group and participant IDs, writes a `CREATE_EXPENSE` activity via `logActivity`, then calls `prisma.expense.create` with nested paid-for shares, documents, and an optional recurring-expense link; `src/lib/prisma.ts` supplies Prisma Client with the `PrismaPg` adapter, which persists these writes in PostgreSQL.

## 2. Existing code I will change

- `prisma/schema.prisma` — add the persisted `isClosed` field to `Group` so all clients can read the status.
- `prisma/migrations/<timestamp>_add_group_is_closed/migration.sql` — add the new migration that creates `Group.isClosed` with a false default for existing groups.
- `src/lib/api.ts` — add the shared close/reopen database operation; the existing `getGroup` function will return the new status field for the server-side checks.
- `src/trpc/routers/groups/index.ts` — expose the new close/reopen mutation through the existing groups router; its procedure will follow the current `*.procedure.ts` convention in `src/trpc/routers/groups/`.
- `src/trpc/routers/groups/expenses/create.procedure.ts` — reject create requests after reading the persisted group status when the group is closed.
- `src/trpc/routers/groups/expenses/update.procedure.ts` — reject edit requests when the persisted group is closed.
- `src/trpc/routers/groups/expenses/delete.procedure.ts` — reject delete requests when the persisted group is closed.
- `src/components/group-form.tsx` — add Close group / Reopen group controls in the existing group settings form, beside its group-level actions.
- `src/app/groups/[groupId]/layout.client.tsx` — display a Closed banner from the group data already loaded for the shared group layout.

## 3. Requirements

**FR-01: A user can close an open group, and a Closed banner is displayed.**  
Given an open group, when the user selects Close group and the update succeeds, then the persisted group becomes closed and a Closed banner appears.

**FR-02: The server rejects attempts to create an expense in a closed group.**  
Given a closed group, when a create expense request reaches the server, then the server rejects it and creates no expense.

**FR-03: The server rejects attempts to edit an expense in a closed group.**  
Given a closed group, when an edit expense request reaches the server, then the server rejects it and leaves the expense unchanged.

**FR-04: The server rejects attempts to delete an expense in a closed group.**  
Given a closed group, when a delete expense request reaches the server, then the server rejects it and leaves the expense intact.

**FR-05: A user can reopen a closed group, restoring normal expense operations.**  
Given a closed group, when the user selects Reopen group and the update succeeds, then the persisted group becomes open, the Closed banner disappears, and expense creation, editing, and deletion work normally again.

**NFR-01:** Existing application functionality continues to work after the feature is implemented. Acceptance: for an open group, group editing, expense operations, balances, activities, and statistics retain their current behavior.

**Out of scope:** New permissions or roles for closing and reopening groups, notifications about group status changes, and automatic group closure.

## 4. Design

### Database

Add `isClosed Boolean @default(false)` to the existing `Group` model. Add a Prisma migration named `add_group_is_closed`; its migration folder follows the repository timestamp convention (`<timestamp>_add_group_is_closed`). Existing groups therefore remain open after migration.

### API

Add a groups tRPC mutation that accepts `groupId: z.string().min(1)` and `isClosed: z.boolean()` in a `z.object`, matching the validation style in the existing group procedures. The Boolean supports both closing and reopening. The mutation delegates persistence to shared application logic and updates the existing Group row.

The existing `createGroupExpenseProcedure`, `updateGroupExpenseProcedure`, and `deleteGroupExpenseProcedure` will each call the existing `getGroup` function in `src/lib/api.ts` before invoking `createExpense`, `updateExpense`, or `deleteExpense`. If the persisted `isClosed` value is true, the procedure returns a forbidden tRPC error and performs no expense write; if false, the current operation proceeds. This server-side guard also covers requests that bypass or outlive the UI state.

### UI

Place Close group and Reopen group controls in the existing group settings area of `src/components/group-form.tsx`, where the current group-level delete action is presented. In `src/app/groups/[groupId]/layout.client.tsx`, show a Closed banner when the loaded group has `isClosed` set; this shared layout covers the group’s expense, balance, activity, and settings pages.

```text
┌──────────────────────────────────────┐
│ Group: Weekend trip                  │
│ [Expenses] [Balances] [Activity]     │
├──────────────────────────────────────┤
│ CLOSED — Expense changes are paused. │  ← closed groups only
├──────────────────────────────────────┤
│ Settings                             │
│ [Reopen group]                       │  ← [Close group] while open
└──────────────────────────────────────┘
```

### Sequence diagram

The sequence covers closing a group, rejecting an expense change after checking the stored status, and reopening the group: [Close a Group sequence diagram](../../design/final/sequence.puml).

## Test results

| Requirement | Test | Pass/fail |
|---|---|---|
| FR-01 | Manual: close an open group from settings and verify the Closed banner appears | Pass |
| FR-02 | `closed-group.test.ts`: create mutation rejects a closed group before shared create logic | Pass |
| FR-03 | `closed-group.test.ts`: update mutation rejects a closed group before shared update logic | Pass |
| FR-04 | `closed-group.test.ts`: delete mutation rejects a closed group before shared delete logic | Pass |
| FR-05 | Manual: reopen a group, verify the banner disappears, and confirm expense operations are available | Pass |
| NFR-01 | `npm test -- --runInBand` — 44 suites, 518 tests | Pass |
| NFR-01 | `npm run check-types` | Pass |
| Database | `npx prisma migrate dev --name add_group_is_closed` | Pass |
| Demo seed | `npm run seed:demo` twice — both runs reported an open group with 3 participants and 3 expenses | Pass |
