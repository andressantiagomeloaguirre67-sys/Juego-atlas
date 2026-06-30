"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getGame, deleteGame } from "@/actions/game";

export default function Home() {
  const [game, setGame] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getGame().then((res) => {
      setGame(res);
      setLoading(false);
    });
  }, []);

  async function handleReset() {
    if (confirm("¿Estás seguro de que deseas reiniciar el juego? Se perderán todos los puntajes y respuestas actuales.")) {
      setLoading(true);
      await deleteGame();
      setGame(null);
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-6">
      <div className="animate-fadeIn text-center max-w-2xl w-full">
        <div className="text-6xl mb-6">🚀</div>
        <h1 className="text-5xl font-bold mb-3 bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent animate-pulse">
          ATLAS Quiz
        </h1>
        <p className="text-lg text-slate-300 mb-12">
          Pon a prueba tus conocimientos sobre el proyecto ATLAS
        </p>

        {loading ? (
          <div className="flex justify-center">
            <div className="animate-spin w-8 h-8 border-2 border-indigo-400 border-t-transparent rounded-full" />
          </div>
        ) : game ? (
          <div className="space-y-6">
            <div className="bg-white/5 rounded-2xl p-8 border border-white/10 max-w-md mx-auto mb-6 backdrop-blur-md shadow-2xl">
              <h2 className="text-2xl font-bold mb-2 text-indigo-300">Partida Detectada</h2>
              <p className="text-slate-300 text-sm mb-6 leading-relaxed">
                {game.status === "PLAYING"
                  ? `Actualmente hay una partida en progreso con ${game.groups.length} grupos.`
                  : `La partida anterior ha finalizado. Puedes ver las puntuaciones finales.`}
              </p>
              <div className="flex flex-col gap-3">
                {game.status === "PLAYING" ? (
                  <Link
                    href="/jugar"
                    className="px-8 py-4 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-xl font-semibold text-lg hover:scale-105 transition-all shadow-lg shadow-indigo-600/25 text-white text-center"
                  >
                    🎮 Continuar Partida
                  </Link>
                ) : (
                  <Link
                    href="/resultados"
                    className="px-8 py-4 bg-gradient-to-r from-yellow-600 to-orange-600 rounded-xl font-semibold text-lg hover:scale-105 transition-all shadow-lg shadow-yellow-600/25 text-white text-center"
                  >
                    📊 Ver Resultados
                  </Link>
                )}
                
                <button
                  onClick={handleReset}
                  className="px-8 py-3.5 bg-red-600/10 hover:bg-red-600/25 text-red-300 border border-red-500/20 hover:border-red-500/40 rounded-xl font-semibold transition-all hover:scale-105 cursor-pointer mt-2"
                >
                  🔄 Reiniciar y Nuevo Juego
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/crear"
              className="px-12 py-5 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-xl font-bold text-xl hover:scale-105 transition-all shadow-xl shadow-indigo-600/30 text-white text-center"
            >
              🎮 Nuevo Juego
            </Link>
          </div>
        )}
      </div>
    </main>
  );
}
