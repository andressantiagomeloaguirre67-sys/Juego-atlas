"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getGame, submitGroupAnswer, finishGame } from "@/actions/game";

type GameData = Awaited<ReturnType<typeof getGame>>;

export default function JugarPage() {
  const router = useRouter();
  const [game, setGame] = useState<GameData>(null);
  const [activeGroupId, setActiveGroupId] = useState<string | null>(null);
  const [currentQIdx, setCurrentQIdx] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [transitioning, setTransitioning] = useState(false);

  const fetchGameData = () => {
    getGame().then(setGame);
  };

  useEffect(() => {
    fetchGameData();
  }, []);

  if (!game) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-950 via-purple-950 to-slate-900">
        <div className="animate-spin w-8 h-8 border-2 border-indigo-400 border-t-transparent rounded-full" />
      </main>
    );
  }

  const groups = game.groups;
  const questions = game.questions;
  const totalQuestions = questions.length;

  // Encontrar el grupo activo
  const activeGroup = groups.find((g) => g.id === activeGroupId);
  const question = questions[currentQIdx];

  // Comprobar si todos los grupos han terminado todas las preguntas
  const everyGroupFinished = groups.every(
    (g) => g.answers.length === totalQuestions
  );

  function resetQuestionState() {
    setSelectedAnswer("");
    setSubmitted(false);
  }

  function handleStartTurn(group: typeof groups[0]) {
    // Buscar la primera pregunta no respondida por este grupo
    const unansweredIdx = questions.findIndex(
      (q) => !group.answers.some((a) => a.questionId === q.id)
    );
    const startIdx = unansweredIdx !== -1 ? unansweredIdx : 0;
    
    setCurrentQIdx(startIdx);
    resetQuestionState();
    setActiveGroupId(group.id);
  }

  async function handleSubmitAnswer(answer: string) {
    if (!activeGroup || submitted) return;
    setSelectedAnswer(answer);
    setSubmitted(true);

    try {
      // Registrar la respuesta en la base de datos
      await submitGroupAnswer(activeGroup.id, question.id, answer);
      
      // Auto-avanzar automáticamente tras 600ms
      setTimeout(() => {
        setTransitioning(true);
        setTimeout(() => {
          const isLastQuestion = currentQIdx === totalQuestions - 1;
          if (isLastQuestion) {
            // El grupo ha finalizado todas las preguntas. Volver al lobby.
            setActiveGroupId(null);
            fetchGameData(); // Refrescar el lobby
            resetQuestionState();
          } else {
            // Avanzar a la siguiente pregunta de este grupo
            setCurrentQIdx((i) => i + 1);
            resetQuestionState();
          }
          setTransitioning(false);
        }, 250);
      }, 600);
    } catch {
      setSubmitted(false);
    }
  }

  async function handleFinishGame() {
    await finishGame();
    router.push("/resultados");
  }

  // RENDERIZADO DEL LOBBY DE SELECCIÓN DE GRUPO
  if (!activeGroupId) {
    return (
      <main className="min-h-screen p-6 md:p-8 max-w-4xl mx-auto flex flex-col justify-center animate-fadeIn">
        <div className="w-full">
          <div className="text-center mb-10">
            <div className="text-6xl mb-4">🎮</div>
            <h1 className="text-4xl font-extrabold mb-2 bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              Lobby de Turnos
            </h1>
            <p className="text-slate-300 text-lg">
              Selecciona el grupo que va a comenzar a responder sus preguntas
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            {groups.map((g) => {
              const answersCount = g.answers.length;
              const isFinished = answersCount === totalQuestions;

              return (
                <div
                  key={g.id}
                  className={`bg-white/5 rounded-3xl p-6 border backdrop-blur-md transition-all duration-300 flex flex-col justify-between ${
                    isFinished
                      ? "border-emerald-500/20 bg-emerald-500/5 opacity-80"
                      : "border-white/10 hover:border-indigo-500/30 hover:scale-[1.02] shadow-lg"
                  }`}
                >
                  <div>
                    <div className="flex justify-between items-start mb-4">
                      <h2 className="text-2xl font-bold text-white">{g.name}</h2>
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                          isFinished
                            ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                            : "bg-amber-500/10 text-amber-300 border border-amber-500/20 animate-pulse"
                        }`}
                      >
                        {isFinished ? "Completado ✅" : "Pendiente ⏳"}
                      </span>
                    </div>

                    <div className="mb-6">
                      <div className="flex justify-between text-sm text-slate-400 mb-2 font-medium">
                        <span>Preguntas respondidas:</span>
                        <span>{answersCount} de {totalQuestions}</span>
                      </div>
                      <div className="w-full bg-white/10 rounded-full h-2 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            isFinished ? "bg-emerald-500" : "bg-indigo-500"
                          }`}
                          style={{
                            width: `${(answersCount / totalQuestions) * 100}%`,
                          }}
                        />
                      </div>
                    </div>
                  </div>

                  {!isFinished ? (
                    <button
                      onClick={() => handleStartTurn(g)}
                      className="w-full py-3.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white rounded-2xl font-bold text-base transition-all cursor-pointer text-center active:scale-95 shadow-md shadow-indigo-600/25"
                    >
                      ▶️ Iniciar Turno
                    </button>
                  ) : (
                    <div className="py-3.5 text-center text-slate-500 font-bold border border-white/5 bg-white/5 rounded-2xl select-none uppercase tracking-wider text-xs">
                      🔒 Turno Cerrado
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex justify-center mt-10">
            {everyGroupFinished ? (
              <button
                onClick={handleFinishGame}
                className="px-12 py-5 bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-400 hover:to-emerald-400 text-white rounded-2xl font-extrabold text-xl transition-all shadow-xl shadow-green-500/30 cursor-pointer text-center animate-bounce"
              >
                📊 Finalizar y Ver Resultados
              </button>
            ) : (
              <button
                disabled
                className="px-12 py-5 bg-white/5 border border-white/10 text-slate-500 rounded-2xl font-extrabold text-xl select-none text-center cursor-not-allowed"
              >
                Completa todos los grupos para finalizar
              </button>
            )}
          </div>
        </div>
      </main>
    );
  }

  // RENDERIZADO DEL JUEGO DE PREGUNTAS (CUANDO UN GRUPO ESTÁ ACTIVO)
  return (
    <main className="min-h-screen p-4 md:p-8 max-w-3xl mx-auto flex flex-col justify-center animate-fadeIn">
      <div className="w-full">
        {/* barra de progreso del grupo activo */}
        <div className="flex justify-between items-center mb-3">
          <span className="text-indigo-300 text-sm font-bold uppercase tracking-wider">
            Jugando: {activeGroup?.name}
          </span>
          <span className="text-slate-400 text-sm font-semibold">
            Pregunta {currentQIdx + 1} de {totalQuestions}
          </span>
        </div>

        {/* barra de progreso individual */}
        <div className="w-full bg-white/10 rounded-full h-2.5 mb-6 overflow-hidden">
          <div
            className="bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 h-full rounded-full transition-all duration-500 shadow-[0_0_10px_rgba(168,85,247,0.5)]"
            style={{
              width: `${(currentQIdx / totalQuestions) * 100}%`,
            }}
          />
        </div>

        <div className={`transition-all duration-300 ${transitioning ? "opacity-0 scale-95" : "opacity-100 scale-100"}`}>
          <div className="bg-white/5 rounded-3xl p-6 md:p-8 border border-white/10 backdrop-blur-md shadow-2xl relative overflow-hidden">
            {/* fondos decorativos difusos */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full blur-3xl" />
            <div className="absolute bottom-0 left-0 w-32 h-32 bg-pink-500/5 rounded-full blur-3xl" />

            <div className="text-center mb-8">
              <span className="px-4 py-1.5 bg-indigo-500/10 border border-indigo-400/20 text-indigo-300 rounded-full text-xs font-bold tracking-widest uppercase animate-pulse">
                Turno: {activeGroup?.name}
              </span>
              <h2 className="text-2xl md:text-3xl font-extrabold mt-4 leading-snug text-white">
                {question.text}
              </h2>
            </div>

            {/* Opciones de respuesta */}
            <div className="min-h-[160px] flex flex-col justify-center">
              {question.type === "TRUE_FALSE" && (
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  {["Verdadero", "Falso"].map((opt) => {
                    const isSelected = selectedAnswer === opt;
                    let bg = "bg-white/5 hover:bg-white/10 hover:border-white/20 border-white/10 text-white";
                    if (isSelected) {
                      bg = "bg-gradient-to-r from-indigo-600 to-purple-600 border-indigo-400 text-white shadow-lg shadow-indigo-600/25";
                    }
                    return (
                      <button
                        key={opt}
                        onClick={() => handleSubmitAnswer(opt)}
                        disabled={submitted}
                        className={`flex-1 py-6 rounded-2xl border-2 text-xl font-bold transition-all duration-300 hover:scale-[1.02] active:scale-95 disabled:scale-100 disabled:hover:scale-100 disabled:cursor-not-allowed cursor-pointer ${bg}`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              )}

              {question.type === "MULTIPLE_CHOICE" && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {(JSON.parse(question.options) as string[]).map((opt) => {
                    const isSelected = selectedAnswer === opt;
                    let bg = "bg-white/5 hover:bg-white/10 hover:border-white/20 border-white/10 text-slate-200";
                    if (isSelected) {
                      bg = "bg-gradient-to-r from-indigo-600 to-purple-600 border-indigo-400 text-white shadow-lg shadow-indigo-600/25";
                    }
                    return (
                      <button
                        key={opt}
                        onClick={() => handleSubmitAnswer(opt)}
                        disabled={submitted}
                        className={`p-5 rounded-2xl border-2 text-left text-base font-semibold transition-all duration-300 hover:scale-[1.02] active:scale-95 disabled:scale-100 disabled:hover:scale-100 disabled:cursor-not-allowed cursor-pointer ${bg}`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              )}

              {question.type === "FILL_BLANK" && (
                <div className="flex flex-col items-center gap-4">
                  <input
                    type="text"
                    placeholder="Escribe tu respuesta..."
                    value={selectedAnswer}
                    onChange={(e) => setSelectedAnswer(e.target.value)}
                    disabled={submitted}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && selectedAnswer.trim()) {
                        handleSubmitAnswer(selectedAnswer.trim());
                      }
                    }}
                    className="w-full max-w-md bg-white/10 hover:bg-white/15 rounded-2xl px-6 py-4 text-xl text-center text-white placeholder-slate-500 border border-white/10 focus:border-indigo-500 outline-none transition-all disabled:opacity-50"
                  />
                  {!submitted && (
                    <button
                      onClick={() => {
                        if (selectedAnswer.trim()) handleSubmitAnswer(selectedAnswer.trim());
                      }}
                      disabled={!selectedAnswer.trim()}
                      className="px-10 py-4 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-xl font-bold text-lg hover:scale-105 transition-all text-white disabled:opacity-50 cursor-pointer shadow-lg shadow-indigo-600/20"
                    >
                      Enviar Respuesta
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Mensaje de guardado */}
            {submitted && (
              <div className="mt-8 text-center animate-pulse">
                <span className="px-4 py-2 bg-indigo-500/10 border border-indigo-400/20 rounded-full text-indigo-300 font-bold text-sm">
                  💾 Respuesta guardada. Cargando...
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
