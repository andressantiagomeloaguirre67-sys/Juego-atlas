"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { getResults, deleteGame } from "@/actions/game";

type ResultsData = Awaited<ReturnType<typeof getResults>>;

export default function ResultadosPage() {
  const router = useRouter();
  const [data, setData] = useState<ResultsData>(null);

  const fetchResults = useCallback(async () => {
    const r = await getResults();
    setData(r);
  }, []);

  useEffect(() => {
    fetchResults();
  }, [fetchResults]);

  async function handleResetAndNewGame() {
    if (confirm("¿Estás seguro de que deseas iniciar un nuevo juego? Se borrarán todos los registros de la partida actual.")) {
      await deleteGame();
      router.push("/crear");
    }
  }

  if (!data) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-950 via-purple-950 to-slate-900">
        <div className="animate-spin w-8 h-8 border-2 border-indigo-400 border-t-transparent rounded-full" />
      </main>
    );
  }

  // Ordenar los grupos de mayor a menor puntaje
  const sorted = [...data.groups].sort((a, b) => b.score - a.score);
  const winner = sorted[0];
  const loser = sorted.length > 1 ? sorted[sorted.length - 1] : null;
  const totalQuestions = data.questions.length;

  return (
    <main className="min-h-screen p-6 max-w-3xl mx-auto flex flex-col justify-center animate-fadeIn">
      <div className="w-full">
        <div className="text-center mb-10">
          <div className="text-6xl mb-4">🏆</div>
          <h1 className="text-4xl font-extrabold mb-2 bg-gradient-to-r from-yellow-400 via-orange-400 to-red-400 bg-clip-text text-transparent">
            Resultados Finales
          </h1>
          <p className="text-slate-300 text-lg">
            ¡El desafío ha terminado! Conoce las puntuaciones de cada equipo.
          </p>
        </div>

        {/* CARTA DE GANADOR */}
        {winner && (() => {
          const correctas = winner.answers.filter((a) => a.isCorrect).length;
          return (
            <div className="text-center mb-6 p-8 bg-gradient-to-r from-yellow-600/20 to-orange-600/20 rounded-3xl border border-yellow-500/30 shadow-xl shadow-yellow-600/10 animate-slideUp relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-yellow-500/5 rounded-full blur-3xl" />
              <div className="text-5xl mb-3 animate-bounce">👑</div>
              <h2 className="text-3xl font-extrabold text-yellow-300 mb-2">
                ¡Felicidades, {winner.name}!
              </h2>
              <p className="text-xl text-slate-200 mb-2">
                Se coronaron como el equipo ganador con <span className="text-yellow-400 font-black">{winner.score} puntos</span>
              </p>
              <p className="text-slate-400 text-sm">
                Respondieron correctamente <span className="text-emerald-400 font-bold">{correctas}</span> de {totalQuestions} preguntas
                {totalQuestions > 0 && (
                  <span> ({Math.round((correctas / totalQuestions) * 100)}% de acierto)</span>
                )}
              </p>
            </div>
          );
        })()}

        {/* CARTA DE PERDEDOR (PENITENCIA) */}
        {loser && loser.id !== winner?.id && (() => {
          const correctas = loser.answers.filter((a) => a.isCorrect).length;
          return (
            <div className="text-center mb-8 p-8 bg-gradient-to-r from-red-600/20 to-rose-600/20 rounded-3xl border border-red-500/30 shadow-xl shadow-red-600/10 animate-slideUp relative overflow-hidden">
              <div className="absolute bottom-0 left-0 w-32 h-32 bg-red-500/5 rounded-full blur-3xl" />
              <div className="text-5xl mb-3">😈</div>
              <h2 className="text-2xl font-extrabold text-red-300 mb-2">
                {loser.name} quedaron de últimos
              </h2>
              <p className="text-lg text-slate-200 mb-4">
                Solo consiguieron <span className="text-red-400 font-bold">{loser.score} puntos</span> ({correctas} aciertos)
              </p>
              <p className="text-slate-400 text-sm font-semibold uppercase tracking-wider mb-2">🧹 Penitencia obligatoria:</p>
              <div className="inline-block bg-white/5 rounded-2xl px-6 py-4 border border-red-500/20 backdrop-blur-sm">
                <p className="text-md text-red-200 font-bold leading-relaxed">
                  Cantar el himno del SENA frente a todos los compañeros 🎤
                </p>
              </div>
            </div>
          );
        })()}

        {/* TABLA DE POSICIONES GENERAL */}
        <div className="bg-white/5 rounded-3xl p-6 md:p-8 border border-white/10 backdrop-blur-md shadow-2xl mb-8">
          <h3 className="text-xl font-bold mb-6 text-indigo-300 border-b border-white/10 pb-3">
            Tabla de Posiciones
          </h3>

          <div className="space-y-4">
            {sorted.map((g, i) => {
              const correctAnswers = g.answers.filter((a) => a.isCorrect).length;
              const percentage = totalQuestions > 0 ? Math.round((correctAnswers / totalQuestions) * 100) : 0;

              let medal = "";
              let gradient = "";
              let textHighlight = "text-white";
              
              if (i === 0) { 
                medal = "🥇"; 
                gradient = "from-yellow-500/10 via-yellow-500/5 to-transparent border-yellow-500/30"; 
                textHighlight = "text-yellow-300";
              }
              else if (i === 1) { 
                medal = "🥈"; 
                gradient = "from-slate-400/10 via-slate-400/5 to-transparent border-slate-400/20"; 
                textHighlight = "text-slate-300";
              }
              else if (i === 2) { 
                medal = "🥉"; 
                gradient = "from-amber-700/10 via-amber-700/5 to-transparent border-amber-700/20"; 
                textHighlight = "text-amber-500";
              }
              else { 
                gradient = "from-white/5 to-transparent border-white/5"; 
              }

              return (
                <div
                  key={g.id}
                  className={`bg-gradient-to-r ${gradient} rounded-2xl p-5 border flex items-center gap-4 hover:scale-[1.01] transition-all duration-300 animate-slideUp`}
                  style={{ animationDelay: `${i * 0.1}s` }}
                >
                  <div className="text-3xl w-10 text-center font-bold">{medal || `#${i + 1}`}</div>
                  <div className="flex-1">
                    <div className="flex justify-between items-center mb-2">
                      <span className={`font-bold text-lg ${textHighlight}`}>{g.name}</span>
                      <span className="text-xl font-extrabold text-indigo-400">{g.score} pts</span>
                    </div>
                    
                    <div className="flex items-center gap-3">
                      <div className="flex-1 bg-white/10 rounded-full h-2 overflow-hidden">
                        <div
                          className="bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 h-full rounded-full transition-all duration-500"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                      <span className="text-xs text-slate-400 w-16 text-right font-mono font-bold">
                        {correctAnswers}/{totalQuestions} aciertos
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {sorted.length === 0 && (
            <div className="text-center text-slate-500 py-12">
              No hay grupos registrados
            </div>
          )}
        </div>

        {/* Botones de acción */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center mt-10">
          <button
            onClick={() => router.push("/")}
            className="px-8 py-4 bg-white/10 rounded-xl border border-white/10 hover:bg-white/20 transition-all text-slate-300 hover:text-white cursor-pointer font-bold text-center"
          >
            Volver al inicio
          </button>
          <button
            onClick={handleResetAndNewGame}
            className="px-8 py-4 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-xl font-bold hover:scale-105 transition-all text-white shadow-lg shadow-indigo-600/25 cursor-pointer text-center"
          >
            🔄 Jugar de Nuevo
          </button>
        </div>
      </div>
    </main>
  );
}
