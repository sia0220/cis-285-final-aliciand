import 'dotenv/config'
import {
  PrismaClient,
  RecurrenceRule,
  SplitMode,
} from '@/generated/prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'

const connectionString =
  process.env.POSTGRES_URL_NON_POOLING ?? process.env.POSTGRES_PRISMA_URL
if (!connectionString) {
  throw new Error(
    'POSTGRES_URL_NON_POOLING or POSTGRES_PRISMA_URL is required.',
  )
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString }),
})

const groupId = 'final-demo'
const participants = [
  { id: 'final-demo-alicia', name: 'Alicia' },
  { id: 'final-demo-alex', name: 'Alex' },
  { id: 'final-demo-jordan', name: 'Jordan' },
]

const expenses = [
  {
    id: 'final-demo-expense-cabin',
    title: 'Cabin for the weekend',
    amount: 36000,
    categoryId: 32,
    paidById: 'final-demo-alicia',
    expenseDate: new Date('2026-12-01T00:00:00.000Z'),
  },
  {
    id: 'final-demo-expense-groceries',
    title: 'Groceries',
    amount: 12500,
    categoryId: 9,
    paidById: 'final-demo-alex',
    expenseDate: new Date('2026-12-02T00:00:00.000Z'),
  },
  {
    id: 'final-demo-expense-train',
    title: 'Train tickets',
    amount: 8400,
    categoryId: 29,
    paidById: 'final-demo-jordan',
    expenseDate: new Date('2026-12-03T00:00:00.000Z'),
  },
]

async function main() {
  await prisma.group.upsert({
    where: { id: groupId },
    create: {
      id: groupId,
      name: 'Final Demo Group',
      currency: '$',
      currencyCode: 'USD',
      isClosed: false,
      participants: { create: participants },
    },
    update: { name: 'Final Demo Group', currency: '$', currencyCode: 'USD' },
  })

  for (const participant of participants) {
    await prisma.participant.upsert({
      where: { id: participant.id },
      create: { ...participant, groupId },
      update: { ...participant, groupId },
    })
  }

  for (const expense of expenses) {
    await prisma.expense.upsert({
      where: { id: expense.id },
      create: {
        ...expense,
        groupId,
        splitMode: SplitMode.EVENLY,
        recurrenceRule: RecurrenceRule.NONE,
        paidFor: {
          createMany: {
            data: participants.map(({ id }) => ({
              participantId: id,
              shares: 1,
            })),
          },
        },
      },
      update: {},
    })
  }

  const [group, participantCount, expenseCount] = await Promise.all([
    prisma.group.findUnique({
      where: { id: groupId },
      select: { name: true, isClosed: true },
    }),
    prisma.participant.count({ where: { groupId } }),
    prisma.expense.count({ where: { groupId } }),
  ])
  console.log(
    `Seeded ${group?.name} (${group?.isClosed ? 'closed' : 'open'}): ${participantCount} participants, ${expenseCount} expenses.`,
  )
}

main()
  .catch((error) => {
    console.error('Could not seed demo group.', error)
    process.exitCode = 1
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
