"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createGame } from "@/actions/game";

export default function CrearPage() {
  const router = useRouter();
  const [step, setStep] = useState(1); // Paso 1: Escoger cantidad, Paso 2: Nombres
  const [count, setCount] = useState(4);
  const [names, setNames] = useState<string[]>(["Grupo 1", "Grupo 2", "Grupo 3", "Grupo 4"]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function handleCountChange(val: number) {
    const c = Math.max(2, Math.min(10, val));
    setCount(c);
    setNames((prev) => {
      const copy = [...prev];
      while (copy.length < c) copy.push(`Grupo ${copy.length + 1}`);
      while (copy.length > c) copy.pop();
      return copy;
    });
  }

  function handleNameChange(i: number, value: string) {
    const copy = [...names];
    copy[i] = value;
    setNames(copy);
  }

  async function handleSubmit() {
    const valid = names.every((n) => n.trim());
    if (!valid) {
      setError("Todos los grupos deben tener un nombre");
      return;
    }
    setLoading(true);
    setError("");

    try {
      const { gameId } = await createGame(names);
      router.push(`/jugar?gameId=${gameId}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al crear el juego");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen p-4 md:p-8 max-w-2xl mx-auto flex flex-col justify-center">
      <div className="animate-fadeIn w-full">
        <button
          onClick={() => {
            if (step === 2) {
              setStep(1);
            } else {
              router.push("/");
            }
          }}
          className="text-slate-400 hover:text-white mb-6 flex items-center gap-2 cursor-pointer transition-colors font-semibold"
        >
          ← {step === 2 ? "Atrás" : "Volver al Inicio"}
        </button>

        <h1 className="text-4xl font-extrabold mb-2 bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
          Configurar Juego
        </h1>
        <p className="text-slate-400 mb-8 font-medium">
          {step === 1 ? "Define cuántos equipos participarán en la partida" : "Asigna un nombre a cada uno de los grupos"}
        </p>

        {step === 1 ? (
          <div className="bg-white/5 rounded-3xl p-8 border border-white/10 backdrop-blur-md shadow-2xl animate-slideUp">
            <label className="text-lg text-slate-300 block mb-6 text-center font-bold">
              ¿Cuántos grupos van a jugar?
            </label>
            
            <div className="flex items-center justify-center gap-6 mb-8">
              <button
                onClick={() => handleCountChange(count - 1)}
                disabled={count <= 2}
                className="w-14 h-14 rounded-2xl bg-white/10 hover:bg-white/20 disabled:opacity-40 transition-all text-3xl font-extrabold flex items-center justify-center cursor-pointer select-none active:scale-95"
              >
                -
              </button>
              <span className="text-6xl font-black text-indigo-400 w-24 text-center select-none drop-shadow-[0_0_15px_rgba(99,102,241,0.4)]">
                {count}
              </span>
              <button
                onClick={() => handleCountChange(count + 1)}
                disabled={count >= 10}
                className="w-14 h-14 rounded-2xl bg-white/10 hover:bg-white/20 disabled:opacity-40 transition-all text-3xl font-extrabold flex items-center justify-center cursor-pointer select-none active:scale-95"
              >
                +
              </button>
            </div>

            <button
              onClick={() => setStep(2)}
              className="w-full py-4.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:scale-[1.02] active:scale-95 text-white rounded-2xl font-bold text-lg transition-all shadow-lg shadow-indigo-600/30 cursor-pointer text-center"
            >
              Siguiente: Configurar Nombres →
            </button>
          </div>
        ) : (
          <div className="bg-white/5 rounded-3xl p-8 border border-white/10 backdrop-blur-md shadow-2xl animate-slideUp">
            <label className="text-lg text-slate-300 block mb-6 text-center font-bold">
              Ingresa los nombres de los grupos
            </label>

            <div className="space-y-4 mb-8 max-h-[350px] overflow-y-auto pr-2 custom-scrollbar">
              {names.map((name, i) => (
                <div
                  key={i}
                  className="bg-white/5 rounded-2xl p-4 border border-white/5 hover:border-white/15 flex items-center gap-3 transition-all duration-300"
                >
                  <span className="text-indigo-400 font-mono font-bold w-8 text-center text-lg bg-indigo-500/10 rounded-lg py-1">
                    {i + 1}
                  </span>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => handleNameChange(i, e.target.value)}
                    placeholder={`Nombre del Grupo ${i + 1}`}
                    className="flex-1 bg-white/10 rounded-xl px-4 py-3 text-white placeholder-slate-500 border border-white/5 focus:border-indigo-500 outline-none transition-all"
                  />
                </div>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
              <button
                onClick={() => setStep(1)}
                className="flex-1 py-4 bg-white/10 hover:bg-white/15 border border-white/10 hover:border-white/20 text-slate-300 hover:text-white rounded-2xl font-bold text-lg transition-all cursor-pointer text-center"
              >
                Atrás
              </button>
              
              <button
                onClick={handleSubmit}
                disabled={loading}
                className="flex-2 py-4 bg-gradient-to-r from-indigo-600 to-purple-600 hover:scale-[1.02] active:scale-95 text-white rounded-2xl font-bold text-lg transition-all shadow-lg shadow-indigo-600/30 disabled:opacity-50 cursor-pointer text-center"
              >
                {loading ? "Creando..." : "🚀 ¡Comenzar Juego!"}
              </button>
            </div>

            {error && <p className="text-red-400 mt-4 text-center font-semibold">{error}</p>}
          </div>
        )}
      </div>
    </main>
  );
}
