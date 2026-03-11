const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

async function main() {
  const hash = await bcrypt.hash("teacher123", 10);

  const teacher = await prisma.user.upsert({
    where: { email: "enseignant@demo.rstateval.fr" },
    update: { name: "Enseignant Principal" },
    create: {
      email: "enseignant@demo.rstateval.fr",
      name: "Enseignant Principal",
      passwordHash: hash,
      role: "teacher",
    },
  });

  let bank = await prisma.questionBank.findFirst({
    where: { teacherId: teacher.id, name: "Fondamentaux R" },
  });
  if (!bank) {
    bank = await prisma.questionBank.create({
      data: { name: "Fondamentaux R", teacherId: teacher.id },
    });
  }

  let q1 = await prisma.question.findFirst({
    where: {
      type: "qcm_single",
      content: { contains: "moyenne" },
    },
  });
  if (!q1) {
    q1 = await prisma.question.create({
      data: {
        type: "qcm_single",
        content: "Quelle fonction R permet de calculer la moyenne d'un vecteur ?",
        options: [
          { id: "a", text: "`mean()`" },
          { id: "b", text: "`average()`" },
          { id: "c", text: "`median()`" },
          { id: "d", text: "`sum() / length()`" },
        ],
        correctAnswer: { selected: "a" },
        difficulty: 1,
        bloomLevel: "memorization",
        tags: ["bases_R"],
        estimatedTimeSec: 30,
        explanation: "`mean()` est la fonction de base R pour la moyenne arithmétique.",
      },
    });
  }

  let q2 = await prisma.question.findFirst({
    where: {
      type: "code_complete",
      content: { contains: "vecteur des entiers" },
    },
  });
  if (!q2) {
    q2 = await prisma.question.create({
      data: {
        type: "code_complete",
        content: "Complétez le code pour créer un vecteur des entiers de 1 à 10.",
        rCodeSnippet: "x <- ___(1, 10)",
        correctAnswer: { blanks: ["seq"] },
        difficulty: 1,
        bloomLevel: "application",
        tags: ["bases_R", "structures de données"],
        estimatedTimeSec: 45,
        explanation: "`seq(from, to)` génère une séquence. Ici `seq(1, 10)` donne 1,2,...,10.",
      },
    });
  }

  await prisma.questionBankQuestion.upsert({
    where: {
      questionBankId_questionId: { questionBankId: bank.id, questionId: q1.id },
    },
    update: {},
    create: { questionBankId: bank.id, questionId: q1.id },
  }).catch(() => {});
  await prisma.questionBankQuestion.upsert({
    where: {
      questionBankId_questionId: { questionBankId: bank.id, questionId: q2.id },
    },
    update: {},
    create: { questionBankId: bank.id, questionId: q2.id },
  }).catch(() => {});

  const accessCode = "DEMO42";
  const eval_ = await prisma.evaluation.upsert({
    where: { accessCode },
    update: {},
    create: {
      title: "Évaluation démo — Bases R",
      description: "Quelques questions pour tester la plateforme.",
      teacherId: teacher.id,
      durationMin: 15,
      settings: {
        mode: "linear",
        randomizeOrder: true,
        randomizeOptions: true,
        feedback: "deferred",
        showResults: "score_and_feedback",
      },
      status: "draft",
      accessCode,
      startAt: new Date(),
      endAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    },
  });

  await prisma.evaluationQuestion.upsert({
    where: {
      evaluationId_questionId: { evaluationId: eval_.id, questionId: q1.id },
    },
    update: { order: 0 },
    create: { evaluationId: eval_.id, questionId: q1.id, order: 0 },
  }).catch(() => {});
  await prisma.evaluationQuestion.upsert({
    where: {
      evaluationId_questionId: { evaluationId: eval_.id, questionId: q2.id },
    },
    update: { order: 1 },
    create: { evaluationId: eval_.id, questionId: q2.id, order: 1 },
  }).catch(() => {});

  console.log("Seed OK. Teacher:", teacher.email, "| Code accès démo:", accessCode);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
