import { getGroup } from '@/lib/api'
import { TRPCError } from '@trpc/server'

export async function assertGroupIsOpen(groupId: string) {
  const group = await getGroup(groupId)
  if (!group) {
    throw new TRPCError({
      code: 'NOT_FOUND',
      message: 'Group not found.',
    })
  }
  if (group.isClosed) {
    throw new TRPCError({
      code: 'FORBIDDEN',
      message: 'Expenses cannot be changed while the group is closed.',
    })
  }
}
