import { deleteExpense } from '@/lib/api'
import { baseProcedure } from '@/trpc/init'
import { assertGroupIsOpen } from '@/trpc/routers/groups/expenses/group-status'
import { z } from 'zod'

export const deleteGroupExpenseProcedure = baseProcedure
  .input(
    z.object({
      expenseId: z.string().min(1),
      groupId: z.string().min(1),
      participantId: z.string().optional(),
    }),
  )
  .mutation(async ({ input: { expenseId, groupId, participantId } }) => {
    await assertGroupIsOpen(groupId)
    await deleteExpense(groupId, expenseId, participantId)
    return {}
  })
