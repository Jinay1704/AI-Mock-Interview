import { db } from "@/drizzle/db"
import { JobInfoTable, QuestionTable } from "@/drizzle/schema"
import { hasPermission } from "@/services/clerk/lib/hasPermission"
import { count, eq } from "drizzle-orm"

export async function canCreateQuestion(userId: string) {
  return await Promise.any([
    hasPermission("unlimited_questions").then(bool => bool || Promise.reject()),
   getQuestionCount(userId).then(c => {
      if (c < 5) return true
      return Promise.reject()
    }),
  ]).catch(() => false)
}


async function getQuestionCount(userId: string) {
  const [{ count: c }] = await db
    .select({ count: count() })
    .from(QuestionTable)
    .innerJoin(JobInfoTable, eq(QuestionTable.jobInfoId, JobInfoTable.id))
    .where(eq(JobInfoTable.userId, userId))

  return c
}
