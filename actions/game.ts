"use server";

import { prisma } from "@/lib/prisma";

const defaultQuestions = [
  { text: "¿Cuál es el problema principal que resuelve ATLAS?", type: "MULTIPLE_CHOICE", options: ["Falta de presupuesto", "Información dispersa y roles difusos", "Pocos desarrolladores", "Falta de servidores"], correctAnswer: "Información dispersa y roles difusos" },
  { text: "ATLAS es el centro de control de proyectos que organiza personas, tareas, plazos y avance en un solo lugar.", type: "TRUE_FALSE", options: ["Verdadero", "Falso"], correctAnswer: "Verdadero" },
  { text: "¿Qué rol define el 'qué' se construye en ATLAS?", type: "MULTIPLE_CHOICE", options: ["Scrum Master", "Developer", "Product Owner", "Instructor"], correctAnswer: "Product Owner" },
  { text: "¿Qué rol se encarga de eliminar obstáculos y asegurar recursos?", type: "MULTIPLE_CHOICE", options: ["Product Owner", "Scrum Master", "Developer", "Estudiante"], correctAnswer: "Scrum Master" },
  { text: "El Instructor es quien define la metodología y supervisa el progreso.", type: "TRUE_FALSE", options: ["Verdadero", "Falso"], correctAnswer: "Verdadero" },
  { text: "¿Cuál es la jerarquía correcta de Work Items en ATLAS?", type: "MULTIPLE_CHOICE", options: ["Tarea → Historia → Feature → Épica", "Épica → Feature → Historia → Tarea", "Feature → Épica → Tarea → Historia", "Historia → Tarea → Épica → Feature"], correctAnswer: "Épica → Feature → Historia → Tarea" },
  { text: "¿Cuánto dura un Sprint en ATLAS?", type: "MULTIPLE_CHOICE", options: ["1 día", "1-4 semanas", "1-2 meses", "3 meses"], correctAnswer: "1-4 semanas" },
  { text: "¿Cuáles son las columnas del tablero Kanban en ATLAS?", type: "MULTIPLE_CHOICE", options: ["Pendiente → En curso → Terminado", "Por hacer → En progreso → En revisión → Completado", "Inicio → Desarrollo → Fin", "Backlog → Doing → Done"], correctAnswer: "Por hacer → En progreso → En revisión → Completado" },
  { text: "¿Cuál es el primer paso del ciclo de trabajo en ATLAS?", type: "MULTIPLE_CHOICE", options: ["Planificar el sprint", "Crear los equipos", "El Instructor configura", "Trabajar y actualizar"], correctAnswer: "El Instructor configura" },
  { text: "Según la presentación, ¿qué cambia con ATLAS respecto a la información del proyecto?", type: "MULTIPLE_CHOICE", options: ["Sigue dispersa en mil lugares", "Todo se centraliza en un solo lugar", "Se elimina la información", "Solo el líder tiene acceso"], correctAnswer: "Todo se centraliza en un solo lugar" },
  { text: "Con ATLAS, el tablero muestra el estado del proyecto al instante, eliminando la necesidad de reuniones solo para saber el estado.", type: "TRUE_FALSE", options: ["Verdadero", "Falso"], correctAnswer: "Verdadero" },
  { text: "¿Qué necesita un usuario para acceder a ATLAS?", type: "MULTIPLE_CHOICE", options: ["Instalar un software", "Un navegador web y conexión a internet", "Conocimientos de programación", "Un servidor dedicado"], correctAnswer: "Un navegador web y conexión a internet" },
];

export async function createGame(groupNames: string[]) {
  // Eliminar juego existente si lo hay para permitir reiniciar y jugar múltiples veces
  const existing = await prisma.game.findFirst();
  if (existing) {
    await prisma.game.delete({ where: { id: existing.id } });
  }

  const game = await prisma.game.create({
    data: {
      groupCount: groupNames.length,
      questions: {
        create: defaultQuestions.map((q, i) => ({
          text: q.text,
          type: q.type,
          options: JSON.stringify(q.options),
          correctAnswer: q.correctAnswer,
          order: i,
        })),
      },
      groups: {
        create: groupNames.map((name) => ({ name, score: 0 })),
      },
    },
    include: { groups: true, questions: { orderBy: { order: "asc" } } },
  });

  return { gameId: game.id, groups: game.groups, questions: game.questions };
}

export async function getGame() {
  return prisma.game.findFirst({
    include: {
      groups: {
        include: { answers: true },
      },
      questions: { orderBy: { order: "asc" } },
    },
  });
}

export async function submitGroupAnswer(
  groupId: string,
  questionId: string,
  answer: string
) {
  const question = await prisma.question.findUnique({ where: { id: questionId } });
  if (!question) throw new Error("Pregunta no encontrada");

  const isCorrect =
    question.correctAnswer.toLowerCase().trim() === answer.toLowerCase().trim();

  const existing = await prisma.groupAnswer.findUnique({
    where: { groupId_questionId: { groupId, questionId } },
  });
  if (existing) return { alreadyAnswered: true, isCorrect };

  await prisma.groupAnswer.create({
    data: { groupId, questionId, answer, isCorrect },
  });

  if (isCorrect) {
    await prisma.group.update({
      where: { id: groupId },
      data: { score: { increment: 100 } },
    });
  }

  return {
    alreadyAnswered: false,
    isCorrect,
    correctAnswer: question.correctAnswer,
  };
}

export async function finishGame() {
  const game = await prisma.game.findFirst();
  if (!game) throw new Error("No hay juego activo");
  await prisma.game.update({
    where: { id: game.id },
    data: { status: "FINISHED" },
  });
}

export async function getResults() {
  return prisma.game.findFirst({
    include: {
      questions: { orderBy: { order: "asc" } },
      groups: {
        orderBy: { score: "desc" },
        include: { answers: true },
      },
    },
  });
}

export async function deleteGame() {
  const existing = await prisma.game.findFirst();
  if (existing) {
    await prisma.game.delete({ where: { id: existing.id } });
  }
}
