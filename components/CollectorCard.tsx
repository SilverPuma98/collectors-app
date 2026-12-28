import React, { useId } from 'react';
import Link from 'next/link';
import { Package, Palette, ImageIcon, Flame } from 'lucide-react';

interface CollectorCardProps {
  modelo: string;
  marca: string;
  fabricante?: string;
  rareza: string;
  presentacion?: string;
  valor: number;
  valorCalculado?: number;
  imagenUrl?: string;
  esCustom?: boolean;
  header?: React.ReactNode;
  badges?: React.ReactNode;
  href?: string;
  destacado?: boolean;
}

type TemaFabricante = 'hotwheels' | 'matchbox' | 'default';

function detectarTemaFabricante(fabricante?: string, marca?: string): TemaFabricante {
  const texto = `${fabricante || ''} ${marca || ''}`;
  if (/hot\s*wheels/i.test(texto)) return 'hotwheels';
  if (/matchbox|\bmbx\b/i.test(texto)) return 'matchbox';
  return 'default';
}

function getRarezaStyle(rareza: string, tema: TemaFabricante): string {
  const r = (rareza || '').toLowerCase();

  if (
    r.includes('super treasure') ||
    r.includes('súper treasure') ||
    r.includes('sth') ||
    r.includes('chase') ||
    r.includes('rlc') ||
    r.includes('raw')
  ) {
    return 'bg-gold-soft text-gold-deep border-gold-border font-bold';
  }

  if (r.includes('treasure hunt') || r.includes('red edition') || r === 'th') {
    return 'bg-hw-flame-soft text-hw-flame border-hw-flame/25 font-bold';
  }

  if (r.includes('exclusiv') || r.includes('zamac') || r.includes('premium') || r.includes('moving parts')) {
    return 'bg-hw-blue-soft text-hw-blue border-hw-blue/25 font-semibold';
  }

  if (tema === 'hotwheels') {
    return 'bg-[#EDF6FF] text-[#0A4D8C] border-[#B8DCFF] font-medium';
  }

  if (tema === 'matchbox') {
    return 'bg-[#FFF2E8] text-[#9A3412] border-[#FFCBB0] font-medium';
  }

  return 'bg-surface-muted text-ink-muted border-line font-medium';
}

export default function CollectorCard({
  modelo,
  marca,
  fabricante,
  rareza,
  presentacion,
  valor,
  valorCalculado,
  imagenUrl,
  esCustom,
  header,
  badges,
  href,
  destacado,
}: CollectorCardProps) {
  const uid = useId().replace(/:/g, '');
  const tema = detectarTemaFabricante(fabricante, marca);
  const esHW = tema === 'hotwheels';
  const esMBX = tema === 'matchbox';

  const mostrarPresentacion =
    Boolean(presentacion) && presentacion !== 'Individual Básico' && presentacion !== '';

  const stageBgClass = esHW
    ? 'border-[#0095FF]/25 bg-gradient-to-br from-[#009EFF] via-[#5AC8FF] to-white'
    : esMBX
    ? 'border-[#FFD600]/70 bg-gradient-to-b from-[#FF5412] via-[#FF8642] to-white'
    : 'border-line/70 bg-white';

  const infoBgClass = esHW
    ? 'bg-gradient-to-b from-white via-white to-[#F2F9FF]'
    : esMBX
    ? 'bg-gradient-to-b from-white via-white to-[#FFF6F0]'
    : '';

  const brandTextClass = esCustom
    ? 'text-hw-track'
    : esHW
    ? 'text-[#0066CC]'
    : esMBX
    ? 'text-[#C93B00]'
    : 'text-gold-deep';

  const titleTextClass = esHW
    ? 'text-[#0A1F3C] group-hover/body:text-[#0066CC]'
    : esMBX
    ? 'text-[#1C1410] group-hover/body:text-[#D93D00]'
    : 'text-ink group-hover/body:text-hw-blue';

  const footerBorderClass = esHW
    ? 'border-[#0095FF]/15'
    : esMBX
    ? 'border-[#FF5412]/15'
    : 'border-line/70';

  const iaBadgeClass = esHW
    ? 'bg-[#FFF8D6] text-[#8A5A00] border-[#F2C94C]'
    : esMBX
    ? 'bg-[#FFF8CC] text-[#7A3E00] border-[#F6C90E]'
    : 'bg-gold-soft text-gold-deep border-gold-border';

  const cardBorderClass = destacado
    ? 'border-gold ring-2 ring-gold/30 shadow-[0_4px_16px_rgba(197,155,39,0.14)]'
    : esHW
    ? 'border-[#0095FF]/40 shadow-[0_2px_8px_rgba(0,119,230,0.08)] hover:border-[#0077E6] hover:shadow-[0_12px_28px_rgba(0,119,230,0.16)]'
    : esMBX
    ? 'border-[#FF5412]/45 shadow-[0_2px_8px_rgba(242,76,0,0.08)] hover:border-[#E64400] hover:shadow-[0_12px_28px_rgba(242,76,0,0.16)]'
    : esCustom
    ? 'border-line shadow-[0_1px_2px_rgba(20,22,25,0.04)] hover:border-hw-track/50 hover:shadow-[0_10px_28px_rgba(20,22,25,0.08)]'
    : 'border-line shadow-[0_1px_2px_rgba(20,22,25,0.04)] hover:border-gold-border hover:shadow-[0_10px_28px_rgba(20,22,25,0.08)]';

  const headerBgClass = esHW
    ? 'bg-gradient-to-r from-[#EAF5FF] to-[#F5FAFF] border-[#0095FF]/20'
    : esMBX
    ? 'bg-gradient-to-r from-[#FFF2EA] to-[#FFF9F0] border-[#FF5412]/20'
    : 'bg-canvas/50 border-line/70';

  const cuerpoTarjeta = (
    <>
      {/* Escenario de foto */}
      <div
        className={`relative w-full aspect-[4/3] border-b flex items-center justify-center p-3 overflow-hidden ${stageBgClass}`}
      >
        {/* Fondo gráfico estilo blíster Hot Wheels */}
        {esHW && (
          <>
            <svg
              aria-hidden="true"
              viewBox="0 0 400 300"
              preserveAspectRatio="none"
              className="absolute inset-0 w-full h-full pointer-events-none select-none"
            >
              <defs>
                <radialGradient id={`hwGlow-${uid}`} cx="76%" cy="82%" r="68%">
                  <stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
                  <stop offset="55%" stopColor="#E6F6FF" stopOpacity="0.92" />
                  <stop offset="100%" stopColor="#009EFF" stopOpacity="0" />
                </radialGradient>
              </defs>

              <path
                d="M -20 40 Q 110 -15 245 48 T 420 20 L 420 120 Q 260 140 160 85 T -20 115 Z"
                fill="#0074E0"
                opacity="0.28"
              />
              <path
                d="M 180 15 Q 290 70 420 55 L 420 135 Q 275 125 190 60 Z"
                fill="#005CC8"
                opacity="0.22"
              />
              <g stroke="#0057BA" strokeWidth="6" fill="none" opacity="0.22">
                <circle cx="72" cy="46" r="24" />
                <circle cx="88" cy="48" r="22" />
              </g>
              <rect width="400" height="300" fill={`url(#hwGlow-${uid})`} />
            </svg>

            <div
              aria-hidden="true"
              className="absolute top-0 inset-x-0 h-[3px] bg-gradient-to-r from-[#E61919] via-[#FF7A00] to-[#FFD600] z-10"
            />
          </>
        )}

        {/* Fondo gráfico estilo blíster Matchbox */}
        {esMBX && (
          <>
            <svg
              aria-hidden="true"
              viewBox="0 0 400 300"
              preserveAspectRatio="none"
              className="absolute inset-0 w-full h-full pointer-events-none select-none"
            >
              <defs>
                <radialGradient id={`mbxGlow-${uid}`} cx="50%" cy="76%" r="68%">
                  <stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
                  <stop offset="58%" stopColor="#FFF7F0" stopOpacity="0.94" />
                  <stop offset="100%" stopColor="#FF5412" stopOpacity="0" />
                </radialGradient>
              </defs>

              {/* Curva sutil de carretera/arco en naranja profundo */}
              <path
                d="M -10 92 Q 110 38 220 68 T 410 42 L 410 0 L -10 0 Z"
                fill="#E64400"
                opacity="0.32"
              />

              {/* Cápsula sutil superior evocando el óvalo Matchbox */}
              <rect
                x="76"
                y="18"
                width="248"
                height="42"
                rx="21"
                fill="none"
                stroke="#FFD600"
                strokeWidth="3"
                opacity="0.32"
              />

              {/* Líneas punteadas laterales características del cartón Matchbox */}
              <line
                x1="18"
                y1="14"
                x2="18"
                y2="70"
                stroke="#FFFFFF"
                strokeWidth="2"
                strokeDasharray="4 4"
                opacity="0.55"
              />
              <line
                x1="382"
                y1="14"
                x2="382"
                y2="70"
                stroke="#FFFFFF"
                strokeWidth="2"
                strokeDasharray="4 4"
                opacity="0.55"
              />

              {/* Brillo blanco limpio detrás de la foto */}
              <rect width="400" height="300" fill={`url(#mbxGlow-${uid})`} />
            </svg>

            {/* Línea superior naranja-amarillo estilo empaque */}
            <div
              aria-hidden="true"
              className="absolute top-0 inset-x-0 h-[3px] bg-gradient-to-r from-[#FF5412] via-[#FFD600] to-[#FF5412] z-10"
            />
          </>
        )}

        {esCustom && (
          <div className="absolute top-2.5 left-2.5 z-20 bg-surface/95 backdrop-blur-sm text-hw-track text-[10px] font-extrabold tracking-wider px-2.5 py-1 rounded-full shadow-sm border border-hw-track/30 flex items-center gap-1 uppercase pointer-events-none">
            <Palette className="w-3 h-3" />
            Custom
          </div>
        )}

        {badges}

        {imagenUrl ? (
          <img
            src={imagenUrl}
            alt={modelo}
            loading="lazy"
            decoding="async"
            className={`relative z-10 w-full h-full object-contain transition-transform duration-300 ease-out group-hover/body:scale-[1.04] ${
              esMBX
                ? 'drop-shadow-[0_6px_12px_rgba(140,42,0,0.16)]'
                : 'drop-shadow-[0_6px_12px_rgba(0,45,95,0.16)]'
            }`}
          />
        ) : (
          <div className="relative z-10 flex flex-col items-center justify-center text-line-strong gap-1">
            <ImageIcon className="w-10 h-10" strokeWidth={1.5} />
          </div>
        )}
      </div>

      {/* Información de la pieza */}
      <div
        className={`relative p-3.5 md:p-4 flex flex-col flex-1 justify-between gap-3 overflow-hidden ${infoBgClass}`}
      >
        {/* Detalle geométrico sutil en esquina inferior izquierda */}
        {esHW && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-5 -left-5 w-14 h-14 rounded-full bg-[#009EFF]/14 border border-[#009EFF]/20"
          />
        )}
        {esMBX && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 inset-x-0 h-[3px] bg-gradient-to-r from-[#FF5412] via-[#FFD600] to-[#FF5412] opacity-85"
          />
        )}

        <div className="relative z-10">
          <div className="flex items-center justify-between gap-1.5 mb-1">
            <p
              className={`text-[10px] font-extrabold uppercase tracking-[0.14em] truncate ${brandTextClass}`}
            >
              {marca}
            </p>

            {esHW && (
              <span className="inline-flex items-center gap-0.5 bg-gradient-to-r from-[#E61919] to-[#F77F00] text-white text-[8px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded-full shrink-0 shadow-xs">
                <Flame className="w-2.5 h-2.5 fill-[#FFD600] text-[#FFD600]" />
                HW
              </span>
            )}

            {esMBX && (
              <span className="inline-flex items-center bg-white text-[#18181B] text-[8px] font-black italic tracking-wider px-2 py-0.5 rounded-full shrink-0 border-2 border-[#FFD600] ring-1 ring-[#FF5412] leading-none shadow-xs">
                MBX
              </span>
            )}
          </div>

          <h3
            className={`text-xs md:text-sm font-bold leading-snug line-clamp-2 transition-colors ${titleTextClass}`}
          >
            {modelo}
          </h3>
        </div>

        {/* Pie de tarjeta: metadatos + precios */}
        <div
          className={`relative z-10 flex justify-between items-end mt-auto pt-3 border-t gap-2 ${footerBorderClass}`}
        >
          <div className="flex flex-col gap-1 min-w-0 flex-1">
            {mostrarPresentacion && (
              <span
                className={`inline-flex items-center gap-1 text-[9px] font-semibold border px-1.5 py-0.5 rounded-md w-fit max-w-full truncate ${
                  esMBX
                    ? 'bg-[#FFF0E6] text-[#C93B00] border-[#FF5412]/25'
                    : 'bg-hw-blue-soft text-hw-blue border-hw-blue/20'
                }`}
              >
                <Package className="w-2.5 h-2.5 shrink-0" />
                <span className="truncate">{presentacion}</span>
              </span>
            )}
            <span
              className={`text-[10px] border px-2 py-0.5 rounded-md w-fit max-w-full truncate ${getRarezaStyle(
                rareza,
                tema
              )}`}
            >
              {rareza}
            </span>
          </div>

          <div className="flex flex-col items-end gap-1 shrink-0">
            <span
              className={`font-display font-extrabold text-base md:text-lg leading-none tabular-nums ${
                esHW ? 'text-[#0A1F3C]' : esMBX ? 'text-[#1C1410]' : 'text-ink'
              }`}
            >
              ${valor ? valor.toLocaleString('es-MX') : '0'}
            </span>

            {valorCalculado !== undefined && valorCalculado > 0 && (
              <span
                className={`font-bold text-[10px] leading-none flex items-center gap-0.5 px-1.5 py-0.5 rounded border tabular-nums ${iaBadgeClass}`}
              >
                {esCustom ? 'BASE ' : 'IA '}${valorCalculado.toLocaleString('es-MX')}
              </span>
            )}
          </div>
        </div>
      </div>
    </>
  );

  return (
    <article
      className={`group bg-surface border rounded-2xl overflow-hidden transition-all duration-200 w-full flex flex-col h-full relative ${cardBorderClass}`}
    >
      {/* Franja superior cuando no hay cabecera de usuario */}
      {esHW && !header && (
        <div
          aria-hidden="true"
          className="h-1.5 w-full bg-gradient-to-r from-[#0077E6] via-[#00A3FF] to-[#E61919]"
        />
      )}
      {esMBX && !header && (
        <div
          aria-hidden="true"
          className="h-1.5 w-full bg-gradient-to-r from-[#FF5412] via-[#FFD600] to-[#FF5412]"
        />
      )}

      {/* Cabecera opcional del propietario dentro de la tarjeta */}
      {header && (
        <div className={`px-3 py-2 border-b ${headerBgClass}`}>{header}</div>
      )}

      {href ? (
        <Link href={href} className="group/body flex flex-col flex-1 pressable">
          {cuerpoTarjeta}
        </Link>
      ) : (
        <div className="group/body flex flex-col flex-1">{cuerpoTarjeta}</div>
      )}
    </article>
  );
}