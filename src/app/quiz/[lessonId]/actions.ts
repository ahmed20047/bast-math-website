"use server";

import { db } from "@/lib/db";
import { requireStudent } from "@/lib/auth";
import { canWatch } from "@/lib/access";
import { awardPoints } from "@/lib/points";

export type ReviewRow = {
  text: string;
  options: string[];
  picked: number | null;
  correctIndex: number;
  earned: number;
  points: number;
};

export type QuizResult = {
  score: number;
  maxScore: number;
  attemptNumber: 1 | 2;
  canRetake: boolean;
  wrongPositions: number[];
  /** full review (with correct answers) — only after the 2nd attempt */
  review: ReviewRow[] | null;
  isBest: boolean;
};

function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

type Response = { questionId: string; pick: number };

/**
 * Attempts rule: 1st attempt = full marks, 2nd (final) = half marks.
 * The answer key is only revealed after the 2nd attempt.
 * Grading happens server-side — answers never reach the browser before submit.
 */
export async function submitQuizAction(
  lessonId: string,
  responses: Response[]
): Promise<QuizResult | { error: string }> {
  const student = await requireStudent();
  const lesson = await db.lesson.findUnique({
    where: { id: lessonId },
    include: { quiz: { include: { questions: true } } },
  });
  if (!lesson?.quiz || lesson.quiz.questions.length === 0) {
    return { error: "الاختبار مش متاح" };
  }

  const access = await canWatch(student, lesson);
  if (!access.canWatch) return { error: "لازم تكون مشترك في الصف ده" };

  const previousAttempts = await db.quizAttempt.findMany({
    where: { quizId: lesson.quiz.id, studentId: student.id },
    orderBy: { createdAt: "asc" },
  });
  if (previousAttempts.length >= 2) {
    return { error: "خلصت المحاولتين — الحل ظاهر عندك في النتيجة" };
  }

  const attemptNumber: 1 | 2 = previousAttempts.length === 0 ? 1 : 2;
  // 2nd attempt: every question is worth half its points
  const multiplier = attemptNumber === 1 ? 1 : 0.5;

  const byId = new Map(lesson.quiz.questions.map((q) => [q.id, q]));
  let score = 0;
  let maxScore = 0;
  const wrongPositions: number[] = [];
  const review: ReviewRow[] = [];

  responses.forEach((response, position) => {
    const question = byId.get(response.questionId);
    if (!question) return;
    const options: string[] = JSON.parse(question.options);
    const points = Math.round(question.points * multiplier);
    maxScore += points;

    const correct = response.pick === question.correctIndex;
    if (correct) score += points;
    else wrongPositions.push(position);

    // answer key is included only after the final attempt
    if (attemptNumber === 2) {
      review.push({
        text: question.text,
        options,
        picked: response.pick,
        correctIndex: question.correctIndex,
        earned: correct ? points : 0,
        points,
      });
    }
  });

  const best = previousAttempts.reduce((max, a) => Math.max(max, a.score), 0);
  const isBest = score > best;
  if (previousAttempts.length === 0) {
    await db.quizAttempt.create({
      data: {
        quizId: lesson.quiz.id,
        studentId: student.id,
        attemptNumber,
        score,
        maxScore,
      },
    });

    // نقاط: حل الاختبار +١٠ — وأول من يحله +٥ bonus
    const { awardPoints } = await import("@/lib/points");
    await awardPoints(student.id, 10, `quiz:${lesson.quiz.id}`);
    const othersSolved = await db.quizAttempt.count({
      where: { quizId: lesson.quiz.id, studentId: { not: student.id } },
    });
    if (othersSolved === 0) {
      await awardPoints(student.id, 5, `quiz-first:${lesson.quiz.id}`);
    }
  } else if (isBest) {
    await db.quizAttempt.update({
      where: { id: previousAttempts[0].id },
      data: { score, maxScore },
    });
  }

  return {
    score,
    maxScore,
    attemptNumber,
    canRetake: attemptNumber === 1 && wrongPositions.length > 0,
    wrongPositions,
    review: attemptNumber === 2 ? review : null,
    isBest,
  };
}

/** shuffled questions without the answer key — different order every attempt */
export async function getQuizAttemptStateAction(lessonId: string) {
  const student = await requireStudent();
  const lesson = await db.lesson.findUnique({
    where: { id: lessonId },
    include: { quiz: { include: { questions: true } } },
  });
  if (!lesson?.quiz || lesson.quiz.questions.length === 0) return null;

  const attempts = await db.quizAttempt.findMany({
    where: { quizId: lesson.quiz.id, studentId: student.id },
  });

  const questions = shuffle(lesson.quiz.questions).map((q) => ({
    id: q.id,
    text: q.text,
    options: JSON.parse(q.options) as string[],
    points: q.points,
  }));
  const maxScore = questions.reduce((sum, q) => sum + q.points, 0);

  return {
    questions,
    maxScore,
    attemptsUsed: attempts.length,
    bestScore: attempts.reduce((max, a) => Math.max(max, a.score), 0) || null,
  };
}
