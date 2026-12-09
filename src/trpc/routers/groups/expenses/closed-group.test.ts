import type { ZodType } from 'zod'
import {
  createExpense,
  deleteExpense,
  getGroup,
  setGroupClosed,
  updateExpense,
} from '../../../../lib/api'
import { setGroupClosedProcedure } from '../set-closed.procedure'
import { createGroupExpenseProcedure } from './create.procedure'
import { deleteGroupExpenseProcedure } from './delete.procedure'
import { updateGroupExpenseProcedure } from './update.procedure'

jest.mock('../../../../lib/api', () => ({
  createExpense: jest.fn(),
  deleteExpense: jest.fn(),
  getGroup: jest.fn(),
  setGroupClosed: jest.fn(),
  updateExpense: jest.fn(),
}))

jest.mock('../../../init', () => ({
  baseProcedure: {
    input: (inputSchema: ZodType) => ({
      mutation: (resolver: (options: { input: unknown }) => unknown) => ({
        inputSchema,
        resolver,
      }),
    }),
  },
}))

type ProcedureForTest = {
  inputSchema: ZodType
  resolver: (options: { input: unknown }) => Promise<unknown>
}

async function invoke(procedure: unknown, input: unknown) {
  const { inputSchema, resolver } = procedure as ProcedureForTest
  return resolver({ input: inputSchema.parse(input) })
}

const expenseFormValues = {
  expenseDate: new Date('2026-01-01T00:00:00.000Z'),
  title: 'Dinner',
  category: 0,
  amount: 1000,
  paidBy: 'participant-1',
  paidFor: [{ participant: 'participant-1', shares: '1' }],
  splitMode: 'EVENLY' as const,
  saveDefaultSplittingOptions: false,
  isReimbursement: false,
  documents: [],
  recurrenceRule: 'NONE' as const,
}

beforeEach(() => {
  jest.clearAllMocks()
  jest.mocked(getGroup).mockResolvedValue({
    id: 'group-1',
    isClosed: true,
  } as never)
})

describe('closed group server-side behavior', () => {
  it('rejects expense creation before calling shared create logic', async () => {
    await expect(
      invoke(createGroupExpenseProcedure, {
        groupId: 'group-1',
        expenseFormValues,
        expenseId: 'abcdefghijklmnopqrstu',
      }),
    ).rejects.toMatchObject({ code: 'FORBIDDEN' })

    expect(createExpense).not.toHaveBeenCalled()
  })

  it('rejects expense editing before calling shared update logic', async () => {
    await expect(
      invoke(updateGroupExpenseProcedure, {
        groupId: 'group-1',
        expenseId: 'expense-1',
        expenseFormValues,
      }),
    ).rejects.toMatchObject({ code: 'FORBIDDEN' })

    expect(updateExpense).not.toHaveBeenCalled()
  })

  it('rejects expense deletion before calling shared delete logic', async () => {
    await expect(
      invoke(deleteGroupExpenseProcedure, {
        groupId: 'group-1',
        expenseId: 'expense-1',
      }),
    ).rejects.toMatchObject({ code: 'FORBIDDEN' })

    expect(deleteExpense).not.toHaveBeenCalled()
  })

  it('validates and persists both close and reopen values', async () => {
    await invoke(setGroupClosedProcedure, {
      groupId: 'group-1',
      isClosed: true,
    })
    await invoke(setGroupClosedProcedure, {
      groupId: 'group-1',
      isClosed: false,
    })

    expect(setGroupClosed).toHaveBeenNthCalledWith(1, 'group-1', true)
    expect(setGroupClosed).toHaveBeenNthCalledWith(2, 'group-1', false)
    await expect(
      invoke(setGroupClosedProcedure, { groupId: '', isClosed: true }),
    ).rejects.toThrow()
    await expect(
      invoke(setGroupClosedProcedure, {
        groupId: 'group-1',
        isClosed: 'false',
      }),
    ).rejects.toThrow()
  })
})
