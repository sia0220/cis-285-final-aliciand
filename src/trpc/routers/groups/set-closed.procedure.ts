import { setGroupClosed } from '@/lib/api'
import { baseProcedure } from '@/trpc/init'
import { z } from 'zod'

export const setGroupClosedProcedure = baseProcedure
  .input(
    z.object({
      groupId: z.string().min(1),
      isClosed: z.boolean(),
    }),
  )
  .mutation(async ({ input: { groupId, isClosed } }) => {
    await setGroupClosed(groupId, isClosed)
  })
