const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

const QUESTIONS = [
  {
    type: "qcm_single",
    content: "Donner la notation scientifique sur R de : 0.0004567",
    options: [
      { id: "a", text: "4.567e-04" },
      { id: "b", text: "4.567e+04" },
      { id: "c", text: "0.4567e-03" },
      { id: "d", text: "4.567e-03" },
      { id: "e", text: "0.004567e-01" },
    ],
    correctAnswer: { selected: "a" },
    difficulty: 1,
    bloomLevel: "memorization",
    tags: ["bases_R", "notation_scientifique"],
    estimatedTimeSec: 45,
    explanation:
      "En notation scientifique sur R, 0.0004567 s’écrit 4.567e-04 (4.567 × 10^-4).",
  },
  {
    type: "qcm_single",
    content: "Sur R, quelle est la valeur de l’expression : 2 + 3^2 * 2 ?",
    options: [
      { id: "a", text: "20" },
      { id: "b", text: "50" },
      { id: "c", text: "22" },
      { id: "d", text: "10" },
      { id: "e", text: "18" },
    ],
    correctAnswer: { selected: "a" },
    difficulty: 1,
    bloomLevel: "comprehension",
    tags: ["bases_R", "priorite_operateurs"],
    estimatedTimeSec: 45,
    explanation:
      "Sur R, l’opérateur ^ est évalué avant *, puis +. On a 3^2 = 9, puis 9*2 = 18, puis 2 + 18 = 20.",
  },
  {
    type: "qcm_single",
    content:
      "Donner le type et les résultats de : (4 >= 4) & (7 < 3) ; (4 > 1) | (7 < 3) ; !(4 > 1).",
    options: [
      {
        id: "a",
        text: "Type : logical. Résultats : FALSE ; TRUE ; FALSE",
      },
      {
        id: "b",
        text: "Type : numeric. Résultats : 0 ; 1 ; 0",
      },
      {
        id: "c",
        text: "Type : logical. Résultats : TRUE ; TRUE ; TRUE",
      },
      {
        id: "d",
        text: 'Type : character. Résultats : "FALSE" ; "TRUE" ; "FALSE"',
      },
    ],
    correctAnswer: { selected: "a" },
    difficulty: 2,
    bloomLevel: "comprehension",
    tags: ["bases_R", "operateurs_logiques"],
    estimatedTimeSec: 60,
    explanation:
      "(4 >= 4) est TRUE et (7 < 3) est FALSE donc TRUE & FALSE = FALSE ; (4 > 1) est TRUE donc TRUE | FALSE = TRUE ; !(4 > 1) inverse TRUE en FALSE. Le type est logical.",
  },
  {
    type: "qcm_single",
    content:
      "Parmi les variables suivantes, laquelle est quantitative continue ?",
    options: [
      {
        id: "a",
        text: "La taille d’une personne en centimètres",
      },
      {
        id: "b",
        text: "Le nombre d’enfants dans une famille",
      },
      {
        id: "c",
        text: "La couleur des yeux (bleu, marron, vert…)",
      },
      {
        id: "d",
        text: "Le niveau de satisfaction (faible, moyen, élevé)",
      },
      {
        id: "e",
        text: "Le type de contrat (CDI, CDD, stage)",
      },
    ],
    correctAnswer: { selected: "a" },
    difficulty: 1,
    bloomLevel: "memorization",
    tags: ["statistiques", "types_variables"],
    estimatedTimeSec: 45,
    explanation:
      "Une variable quantitative continue peut prendre une infinité de valeurs sur un intervalle ; la taille en centimètres est un exemple typique.",
  },
  {
    type: "qcm_single",
    content:
      'Quelle est la classe R de l’objet suivant : sexe <- factor(c("H", "F", "H")) ?',
    options: [
      { id: "a", text: "factor" },
      { id: "b", text: "character" },
      { id: "c", text: "logical" },
      { id: "d", text: "numeric" },
      { id: "e", text: "integer" },
    ],
    correctAnswer: { selected: "a" },
    difficulty: 1,
    bloomLevel: "memorization",
    tags: ["bases_R", "types_R"],
    estimatedTimeSec: 30,
    explanation:
      "La fonction factor() crée un facteur ; la classe de l’objet est donc factor, même si les valeurs d’origine sont des chaînes de caractères.",
  },
  {
    type: "qcm_single",
    content: "Créer un vecteur x contenant la suite : 5, 7, 9, 11, 13.",
    options: [
      { id: "a", text: "x <- seq(5, 13, by = 2)" },
      { id: "b", text: "x <- seq(13, 5, by = 2)" },
      { id: "c", text: "x <- seq(5, 13, by = -2)" },
      { id: "d", text: "x <- seq(5, 15, by = 2)" },
      { id: "e", text: "x <- seq(7, 13, by = 2)" },
    ],
    correctAnswer: { selected: "a" },
    difficulty: 1,
    bloomLevel: "application",
    tags: ["bases_R", "vecteurs", "seq"],
    estimatedTimeSec: 45,
    explanation:
      "seq(5, 13, by = 2) génère 5, 7, 9, 11, 13. Les autres bornes ou pas ne donnent pas la suite demandée.",
  },
  {
    type: "qcm_single",
    content:
      'Avec v <- c("A", "B"), quelle commande produit : "A" "A" "B" "B" "B" ?',
    options: [
      { id: "a", text: "rep(v, times = c(2, 3))" },
      { id: "b", text: "rep(v, each = 2)" },
      { id: "c", text: "rep(v, times = 2)" },
      { id: "d", text: "rep(v, each = c(2, 3))" },
      { id: "e", text: 'rep("A", 2, "B", 3)' },
    ],
    correctAnswer: { selected: "a" },
    difficulty: 2,
    bloomLevel: "application",
    tags: ["bases_R", "vecteurs", "rep"],
    estimatedTimeSec: 60,
    explanation:
      'rep(v, times = c(2, 3)) répète A deux fois puis B trois fois, ce qui donne "A" "A" "B" "B" "B".',
  },
  {
    type: "qcm_single",
    content:
      'On a satisfaction <- c("mauvais", "bon", "excellent", "mauvais"). On veut un facteur ordonné du plus faible au plus élevé : mauvais < bon < excellent. Quelle commande convient ?',
    options: [
      {
        id: "a",
        text: 'satisfaction <- factor(satisfaction, levels = c("mauvais", "bon", "excellent"), ordered = TRUE)',
      },
      {
        id: "b",
        text: 'satisfaction <- factor(satisfaction, labels = c("mauvais", "bon", "excellent"), ordered = TRUE)',
      },
      {
        id: "c",
        text: "satisfaction <- factor(satisfaction, ordered = TRUE)",
      },
      {
        id: "d",
        text: 'satisfaction <- factor(levels = c("mauvais", "bon", "excellent"), ordered = TRUE)',
      },
      { id: "e", text: "satisfaction <- ordered(satisfaction)" },
    ],
    correctAnswer: { selected: "a" },
    difficulty: 2,
    bloomLevel: "application",
    tags: ["bases_R", "facteurs"],
    estimatedTimeSec: 60,
    explanation:
      "Pour fixer l’ordre des modalités, il faut spécifier levels dans factor() et mettre ordered = TRUE. Les labels ne contrôlent pas l’ordre.",
  },
  {
    type: "qcm_single",
    content:
      "Avec notes <- c(12, 8, 15, 9, 18), donner les résultats de : notes[notes >= 10] et notes[c(2, 4)].",
    options: [
      {
        id: "a",
        text: "notes[notes >= 10] : 12 15 18 ; notes[c(2, 4)] : 8 9",
      },
      {
        id: "b",
        text: "notes[notes >= 10] : 15 18 ; notes[c(2, 4)] : 12 9",
      },
      {
        id: "c",
        text: "notes[notes >= 10] : 12 15 ; notes[c(2, 4)] : 8 18",
      },
      {
        id: "d",
        text: "notes[notes >= 10] : 10 12 15 18 ; notes[c(2, 4)] : 9 18",
      },
    ],
    correctAnswer: { selected: "a" },
    difficulty: 2,
    bloomLevel: "application",
    tags: ["bases_R", "indexation_vecteurs"],
    estimatedTimeSec: 60,
    explanation:
      "notes >= 10 renvoie TRUE pour 12, 15, 18 ; l’indexation par vecteur logique garde 12, 15, 18. L’indexation par positions c(2, 4) garde les 2e et 4e valeurs : 8 et 9.",
  },
  {
    type: "qcm_single",
    content:
      "Soit la matrice B (3×4) :\\n[1,] 1  2  3  4\\n[2,] 5  6  7  8\\n[3,] 9 10 11 12\\nDonnez les résultats de : B[2,] et B[,c(1,4)].",
    options: [
      {
        id: "a",
        text: "B[2,] : 5 6 7 8 ; B[,c(1,4)] : colonne 1 = 1 5 9, colonne 4 = 4 8 12",
      },
      {
        id: "b",
        text: "B[2,] : 1 2 3 4 ; B[,c(1,4)] : 5 6 7 8",
      },
      {
        id: "c",
        text: "B[2,] : 5 6 7 8 ; B[,c(1,4)] : 1 4 7 10",
      },
      {
        id: "d",
        text: "B[2,] : 9 10 11 12 ; B[,c(1,4)] : 1 2 3 4",
      },
    ],
    correctAnswer: { selected: "a" },
    difficulty: 2,
    bloomLevel: "application",
    tags: ["bases_R", "matrices", "indexation_matrices"],
    estimatedTimeSec: 60,
    explanation:
      "B[2,] sélectionne la 2e ligne : 5 6 7 8. B[,c(1,4)] sélectionne les colonnes 1 et 4 : (1,5,9) et (4,8,12).",
  },
];

async function main() {
  const teacher = await prisma.user.findFirst({
    where: { email: "enseignant@demo.rstateval.fr" },
  });

  if (!teacher) {
    throw new Error("Enseignant démo introuvable. Lancez d’abord prisma/seed.js.");
  }

  let bank = await prisma.questionBank.findFirst({
    where: { teacherId: teacher.id, name: "Fondamentaux R" },
  });

  if (!bank) {
    bank = await prisma.questionBank.create({
      data: { name: "Fondamentaux R", teacherId: teacher.id },
    });
  }

  for (const q of QUESTIONS) {
    const created = await prisma.question.create({
      data: {
        type: q.type,
        content: q.content,
        rCodeSnippet: q.rCodeSnippet ?? undefined,
        options: q.options,
        correctAnswer: q.correctAnswer,
        difficulty: q.difficulty,
        bloomLevel: q.bloomLevel,
        tags: q.tags ?? [],
        estimatedTimeSec: q.estimatedTimeSec ?? undefined,
        explanation: q.explanation ?? undefined,
      },
    });

    await prisma.questionBankQuestion
      .upsert({
        where: {
          questionBankId_questionId: {
            questionBankId: bank.id,
            questionId: created.id,
          },
        },
        update: {},
        create: { questionBankId: bank.id, questionId: created.id },
      })
      .catch(() => {});
  }

  console.log("Import des questions PRD terminé.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());

