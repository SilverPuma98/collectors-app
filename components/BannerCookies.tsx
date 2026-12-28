"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Cookie } from 'lucide-react';

export default function BannerCookies() {
  const [mostrar, setMostrar] = useState(false);

  useEffect(() => {
    const cookiesAceptadas = localStorage.getItem('collectors_cookies_aceptadas');
    if (!cookiesAceptadas) {
      const timer = setTimeout(() => setMostrar(true), 1000);
      return () => clearTimeout(timer);
    }
  }, []);

  const aceptarCookies = () => {
    localStorage.setItem('collectors_cookies_aceptadas', 'true');
    setMostrar(false);
  };

  if (!mostrar) return null;

  return (
    <div className="fixed bottom-0 left-0 w-full z-[100] p-3 sm:p-5 pointer-events-none">
      <div className="max-w-3xl mx-auto bg-surface/95 backdrop-blur-xl border border-line shadow-[0_12px_40px_rgba(20,22,25,0.12)] rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pointer-events-auto">
        <div className="flex items-start sm:items-center gap-3.5">
          <div className="p-2.5 rounded-xl bg-gold-soft border border-gold-border text-gold-deep shrink-0">
            <Cookie className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-ink font-bold text-sm mb-0.5">
              Usamos cookies para mantener tu bóveda segura
            </h4>
            <p className="text-xs text-ink-muted leading-relaxed">
              Collectors utiliza cookies técnicas esenciales para conservar tu sesión activa y garantizar el funcionamiento del sitio.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto shrink-0">
          <Link
            href="/privacidad"
            className="text-xs font-semibold text-ink-muted hover:text-hw-blue transition-colors whitespace-nowrap px-2 py-2"
          >
            Leer Políticas
          </Link>
          <button
            onClick={aceptarCookies}
            className="flex-1 sm:flex-none bg-ink hover:bg-ink/90 text-white border border-gold/30 text-xs font-bold px-5 py-2.5 rounded-xl pressable uppercase tracking-wider"
          >
            Entendido
          </button>
        </div>
      </div>
    </div>
  );
}