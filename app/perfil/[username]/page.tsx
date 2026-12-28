import React from 'react';
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import CollectorCard from '@/components/CollectorCard';
import Link from 'next/link';

import { calcularNivel } from '@/lib/levelEngine';
import SeccionResenas from '@/components/SeccionResenas';

import {
  FaCar,
  FaMoneyBillWave,
  FaTrophy,
  FaWrench,
  FaGlobe,
  FaStar,
  FaInfinity,
  FaGem,
  FaTachometerAlt,
  FaFire,
  FaBox,
  FaTools,
  FaCrown,
  FaGhost,
  FaClock,
  FaHandshake,
  FaStore,
  FaMedal,
  FaCarCrash,
  FaBolt,
} from 'react-icons/fa';
import { GiRaceCar, GiSteeringWheel, GiCarKey, GiCheckeredFlag } from 'react-icons/gi';
import {
  MapPin,
  BadgeCheck,
  Lock,
  Package,
  Clock,
  Gavel,
  Repeat,
  Tag,
  User,
  ExternalLink,
  MessageCircle,
  Sparkles,
} from 'lucide-react';

export const revalidate = 60;

const getIconForAchievement = (logro: any) => {
  const code = logro.codigo_regla || '';

  const iconMap: Record<string, React.ReactNode> = {
    CREADOR_SUPREMO: <FaInfinity className="w-4 h-4" />,
    CAZADOR_NOCTURNO: <FaGhost className="w-4 h-4" />,
    EARLY_BIRD: <FaClock className="w-4 h-4" />,
    CENA_POLLO: <FaCrown className="w-4 h-4" />,
    LA_VUELTA_MUNDO: <FaGlobe className="w-4 h-4" />,
    PRIMER_REGISTRO: <GiCarKey className="w-4 h-4" />,
    DIVERSIDAD_5: <GiCheckeredFlag className="w-4 h-4" />,
    DIVERSIDAD_10: <GiCheckeredFlag className="w-4 h-4" />,
  };

  if (iconMap[code]) return iconMap[code];

  if (code.includes('HW_')) return <FaFire className="w-4 h-4" />;
  if (code.includes('MBX_')) return <FaBox className="w-4 h-4" />;
  if (code.includes('M2_') || code.includes('GL_')) return <FaTools className="w-4 h-4" />;
  if (code.includes('FERRARI_') || code.includes('PORSCHE_') || code.includes('LAMBO_'))
    return <GiSteeringWheel className="w-4 h-4" />;
  if (code.includes('JDM_') || code.includes('MGT_')) return <FaTachometerAlt className="w-4 h-4" />;
  if (code.includes('MUSCLE_')) return <FaBolt className="w-4 h-4" />;
  if (code.includes('EURO_')) return <GiRaceCar className="w-4 h-4" />;
  if (code.includes('VALOR_') || code.includes('TOP_')) return <FaMoneyBillWave className="w-4 h-4" />;
  if (code.includes('VENTA_')) return <FaStore className="w-4 h-4" />;
  if (code.includes('CAMBIO_')) return <FaHandshake className="w-4 h-4" />;
  if (code.includes('STH_') || code.includes('CHASE_')) return <FaGem className="w-4 h-4" />;
  if (code.includes('TH_')) return <FaStar className="w-4 h-4" />;
  if (code.includes('RLC_') || code.includes('PREMIUM_')) return <FaCrown className="w-4 h-4" />;
  if (code.includes('MINT_') || code.includes('EXHIBICION_')) return <FaStar className="w-4 h-4" />;
  if (code.includes('LOOSE_')) return <FaCarCrash className="w-4 h-4" />;
  if (code.includes('JUNK_')) return <FaWrench className="w-4 h-4" />;
  if (
    code.includes('D70S_') ||
    code.includes('D80S_') ||
    code.includes('D90S_') ||
    code.includes('D00S_')
  )
    return <FaClock className="w-4 h-4" />;
  if (code.includes('CARROS_')) {
    if (logro.rareza_logro === 'Oro' || logro.rareza_logro === 'Legendario')
      return <FaTrophy className="w-4 h-4" />;
    return <FaCar className="w-4 h-4" />;
  }
  return <FaMedal className="w-4 h-4" />;
};

function BadgesPerfil({ carro }: { carro: any }) {
  return (
    <>
      <div className="absolute top-2.5 left-2.5 z-20 flex flex-col gap-1 items-start pointer-events-none">
        {carro.es_lote && !carro.es_custom && (
          <span className="inline-flex items-center gap-1 bg-hw-blue text-white text-[9px] font-extrabold px-2 py-0.5 rounded-full shadow-sm uppercase tracking-wider">
            <Package className="w-2.5 h-2.5" />
            Lote
          </span>
        )}
        {!carro.para_venta && carro.para_cambio && !carro.es_custom && (
          <span className="inline-flex items-center gap-1 bg-hw-blue-soft text-hw-blue border border-hw-blue/25 text-[9px] font-extrabold px-2 py-0.5 rounded-full shadow-sm uppercase tracking-wider">
            <Repeat className="w-2.5 h-2.5" />
            Cambio
          </span>
        )}
      </div>

      <div className="absolute top-2.5 right-2.5 z-20 flex flex-col gap-1 items-end pointer-events-none">
        {carro.es_subasta ? (
          <span className="inline-flex items-center gap-1.5 bg-hw-flame text-white text-[9px] font-extrabold px-2 py-0.5 rounded-full shadow-sm uppercase tracking-wider">
            <span className="relative flex h-1.5 w-1.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75" />
              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-white" />
            </span>
            <Gavel className="w-2.5 h-2.5" />
            Subasta
          </span>
        ) : carro.es_preventa ? (
          <span className="inline-flex items-center gap-1 bg-hw-track text-white text-[9px] font-extrabold px-2 py-0.5 rounded-full shadow-sm uppercase tracking-wider">
            <Clock className="w-2.5 h-2.5" />
            Preventa
          </span>
        ) : carro.para_venta ? (
          <span className="inline-flex items-center gap-1 bg-ink text-white border border-gold/40 text-[9px] font-extrabold px-2 py-0.5 rounded-full shadow-sm uppercase tracking-wider">
            <Tag className="w-2.5 h-2.5 text-gold" />
            Venta
          </span>
        ) : null}
      </div>
    </>
  );
}

export default async function PerfilUsuario({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const resolvedParams = await params;
  const usernameDecoded = decodeURIComponent(resolvedParams.username);
  const cookieStore = await cookies();

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return cookieStore.get(name)?.value;
        },
      },
    }
  );

  // 1. Perfil del usuario/tienda con Estado y Municipio
  const { data: perfil } = await supabase
    .from('usuario')
    .select(
      `
      *,
      municipio (municipio, estado (estado))
    `
    )
    .ilike('nombre_usuario', usernameDecoded)
    .single();

  if (!perfil) {
    return (
      <main className="min-h-screen bg-canvas flex flex-col items-center justify-center p-6 text-center">
        <span className="font-display text-7xl font-extrabold text-ink leading-none mb-3">
          404
        </span>
        <h1 className="text-xl font-bold text-ink-muted mb-6">
          Coleccionista no encontrado en el radar
        </h1>
        <Link
          href="/"
          className="bg-ink hover:bg-ink/90 text-white border border-gold/40 px-7 py-3 rounded-xl font-bold shadow-sm pressable text-sm"
        >
          Volver al Inicio
        </Link>
      </main>
    );
  }

  // 2. Autos aprobados incluyendo fabricante(fabricante) para detección Hot Wheels
  const { data: carros } = await supabase
    .from('carro')
    .select(
      '*, fabricante(fabricante), marca(marca), presentacion(presentacion), rareza(rareza), carro_custom(*)'
    )
    .eq('id_usuario', perfil.id_usuario)
    .eq('estado_aprobacion', 'APROBADO')
    .order('id_carro', { ascending: false });

  // 3. Trofeos desbloqueados
  const { data: logrosData } = await supabase
    .from('usuario_logro')
    .select('logro(*)')
    .eq('id_usuario', perfil.id_usuario);

  const trofeos = logrosData?.map((l) => l.logro) || [];
  const infoNivel = calcularNivel(trofeos.length);

  // Reseñas del vendedor
  const { data: reseñas } = await supabase
    .from('review_vendedor')
    .select('calificacion')
    .eq('id_vendedor', perfil.id_usuario);
  const promedioEstrellas =
    reseñas && reseñas.length > 0
      ? (reseñas.reduce((acc, curr) => acc + curr.calificacion, 0) / reseñas.length).toFixed(1)
      : '0.0';
  const totalReseñas = reseñas ? reseñas.length : 0;

  // 4. Sesión del visitante y estado de seguimiento
  const {
    data: { session },
  } = await supabase.auth.getSession();
  let miIdUsuario = null;
  let yaLoSigo = false;
  let sonMutuos = false;
  let miNombreUsuario = '';

  if (session?.user?.email) {
    const { data: miPerfil } = await supabase
      .from('usuario')
      .select('id_usuario, nombre_usuario')
      .eq('correo', session.user.email)
      .single();
    if (miPerfil) {
      miIdUsuario = miPerfil.id_usuario;
      miNombreUsuario = miPerfil.nombre_usuario;

      const { data: follow } = await supabase
        .from('seguidor')
        .select('*')
        .eq('seguidor_id', miIdUsuario)
        .eq('seguido_id', perfil.id_usuario)
        .single();
      if (follow) yaLoSigo = true;

      const { data: meSigue } = await supabase
        .from('seguidor')
        .select('*')
        .eq('seguidor_id', perfil.id_usuario)
        .eq('seguido_id', miIdUsuario)
        .single();
      if (follow && meSigue) sonMutuos = true;
    }
  }

  // 5. Conteo de seguidores y siguiendo
  const [resSeguidores, resSiguiendo] = await Promise.all([
    supabase
      .from('seguidor')
      .select('*', { count: 'exact', head: true })
      .eq('seguido_id', perfil.id_usuario),
    supabase
      .from('seguidor')
      .select('*', { count: 'exact', head: true })
      .eq('seguidor_id', perfil.id_usuario),
  ]);

  const totalSeguidores = resSeguidores.count || 0;
  const totalSiguiendo = resSiguiendo.count || 0;

  const totalAutos = carros ? carros.length : 0;
  const valorTotalUsuario = carros ? carros.reduce((acc, curr) => acc + (curr.valor || 0), 0) : 0;
  const valorTotalIA = carros
    ? carros.reduce((acc, curr) => acc + (curr.valor_calculado || 0), 0)
    : 0;

  const esMio = miIdUsuario === perfil.id_usuario;
  const esVendedor = perfil.rol === 'VENDEDOR' || perfil.rol === 'SUPER_ADMIN';
  const mostrarContacto = esVendedor || sonMutuos || esMio;

  const mensajeWhatsApp = miNombreUsuario
    ? `Hola, vengo de Collectors. Soy el usuario @${miNombreUsuario} y me interesa hacer un trato contigo.`
    : `Hola, vengo de Collectors y me interesa hacer un trato contigo.`;
  const enlaceWhatsApp = perfil.whatsapp
    ? `https://wa.me/${perfil.whatsapp}?text=${encodeURIComponent(mensajeWhatsApp)}`
    : null;
  const enlaceFacebook = perfil.facebook
    ? perfil.facebook.startsWith('http')
      ? perfil.facebook
      : `https://${perfil.facebook}`
    : null;
  const enlaceMaps = perfil.link_maps
    ? perfil.link_maps.startsWith('http')
      ? perfil.link_maps
      : `https://${perfil.link_maps}`
    : null;

  const nombreMunicipio = perfil.municipio?.municipio || '';
  const nombreEstado = perfil.municipio?.estado?.estado || '';
  const ubicacion =
    nombreMunicipio && nombreEstado
      ? `${nombreMunicipio}, ${nombreEstado}`
      : nombreEstado || 'Ubicación no registrada';

  const getMiniRarezaColor = (rareza: string) => {
    switch (rareza?.toLowerCase()) {
      case 'mítico':
        return 'border-hw-blue/40 bg-hw-blue-soft text-hw-blue';
      case 'legendario':
        return 'border-purple-300 bg-purple-50 text-purple-600';
      case 'oro':
        return 'border-gold-border bg-gold-soft text-gold-deep';
      case 'plata':
        return 'border-line-strong bg-surface-muted text-ink-muted';
      case 'bronce':
        return 'border-hw-track/30 bg-hw-track-soft text-hw-track';
      default:
        return 'border-line bg-canvas text-ink-muted';
    }
  };

  return (
    <main className="min-h-screen bg-canvas pb-20">
      {/* HEADER DEL PERFIL */}
      <section className="bg-surface border-b border-line relative overflow-hidden">
        {perfil.es_fundador && (
          <div
            aria-hidden="true"
            className="h-1 w-full bg-gradient-to-r from-gold via-[#F2D16B] to-gold"
          />
        )}

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-10 flex flex-col md:flex-row items-center md:items-start gap-6 md:gap-10">
          {/* Avatar, Nivel y Calificación */}
          <div className="flex flex-col items-center gap-3 shrink-0">
            <div
              className={`relative w-28 h-28 sm:w-32 sm:h-32 md:w-36 md:h-36 rounded-full border-4 shadow-md bg-surface-muted overflow-hidden ${
                perfil.es_fundador
                  ? 'border-gold ring-4 ring-gold-soft'
                  : esVendedor
                  ? 'border-hw-blue/70'
                  : 'border-line-strong'
              }`}
            >
              {perfil.link_img_perf ? (
                <img
                  src={perfil.link_img_perf}
                  alt={perfil.nombre_usuario}
                  decoding="async"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-ink-muted">
                  <User className="w-14 h-14" strokeWidth={1.5} />
                </div>
              )}

              {esVendedor && !perfil.es_fundador && (
                <div className="absolute bottom-0 w-full bg-ink/90 text-gold text-[9px] font-extrabold text-center py-1 tracking-[0.16em] uppercase">
                  Tienda PRO
                </div>
              )}
              {perfil.es_fundador && (
                <div className="absolute bottom-0 w-full bg-gradient-to-r from-gold-deep via-gold to-gold-deep text-white text-[9px] font-extrabold text-center py-1 tracking-[0.16em] uppercase">
                  Fundador
                </div>
              )}
            </div>

            <div
              className={`inline-flex items-center justify-center gap-1.5 ${infoNivel.bg} ${infoNivel.text} px-3.5 py-1 rounded-full border ${infoNivel.border} shadow-xs w-fit`}
            >
              <span className="text-xs">{infoNivel.icon}</span>
              <span className="text-[10px] font-extrabold tracking-widest uppercase">
                Nvl {infoNivel.nivel}: {infoNivel.titulo}
              </span>
            </div>

            {esVendedor && (
              <div className="inline-flex items-center gap-1.5 text-gold-deep text-xs font-extrabold bg-gold-soft border border-gold-border px-3 py-1 rounded-full">
                <FaStar className="w-3.5 h-3.5 text-gold" />
                <span className="tabular-nums">{promedioEstrellas}</span>
                <span className="text-ink-muted font-semibold text-[11px]">
                  ({totalReseñas})
                </span>
              </div>
            )}
          </div>

          {/* Información Principal */}
          <div className="flex-1 min-w-0 text-center md:text-left flex flex-col">
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-2.5 mb-1.5">
              <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-ink uppercase tracking-wide leading-none">
                {perfil.nombre_usuario}
              </h1>

              {esVendedor && !perfil.es_fundador && (
                <BadgeCheck className="w-6 h-6 text-hw-blue shrink-0" />
              )}

              {perfil.es_fundador && (
                <span className="inline-flex items-center gap-1 bg-gold-soft text-gold-deep text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full border border-gold-border">
                  <FaCrown className="w-3 h-3 text-gold" />
                  Miembro Fundador
                </span>
              )}
            </div>

            <p className="text-xs sm:text-sm font-medium text-ink-muted mb-4 flex items-center justify-center md:justify-start gap-1.5">
              <MapPin className="w-4 h-4 text-gold-deep shrink-0" />
              {ubicacion}
            </p>

            {/* Seguidores / Siguiendo */}
            <div className="flex justify-center md:justify-start gap-6 mb-5">
              <div className="flex items-baseline gap-1.5">
                <span className="font-display text-xl font-extrabold text-ink tabular-nums">
                  {totalSeguidores}
                </span>
                <span className="text-xs font-semibold text-ink-muted">Seguidores</span>
              </div>
              <div className="flex items-baseline gap-1.5">
                <span className="font-display text-xl font-extrabold text-ink tabular-nums">
                  {totalSiguiendo}
                </span>
                <span className="text-xs font-semibold text-ink-muted">Siguiendo</span>
              </div>
            </div>

            {/* Vitrina de trofeos */}
            {trofeos.length > 0 && (
              <div className="flex flex-wrap justify-center md:justify-start gap-2 mb-5">
                {trofeos.map((t: any) => (
                  <div
                    key={t.id_logro}
                    className={`w-9 h-9 rounded-full border flex items-center justify-center relative group cursor-help transition-transform hover:scale-110 shadow-xs ${getMiniRarezaColor(
                      t.rareza_logro
                    )}`}
                  >
                    {getIconForAchievement(t)}
                    <div className="absolute bottom-full mb-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none z-20 whitespace-nowrap bg-ink text-white text-[10px] font-bold px-2.5 py-1 rounded-lg shadow-lg">
                      {t.nombre}
                      <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-ink" />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Métricas de bóveda */}
            <div className="grid grid-cols-3 sm:flex sm:flex-wrap justify-center md:justify-start gap-2.5 sm:gap-3 mb-6">
              <div className="bg-canvas border border-line px-3.5 py-2.5 rounded-2xl text-center sm:min-w-[110px]">
                <p className="font-display text-2xl font-extrabold text-ink leading-none tabular-nums">
                  {totalAutos}
                </p>
                <p className="text-[10px] uppercase font-bold tracking-wider text-ink-muted mt-1">
                  Piezas
                </p>
              </div>

              <div className="bg-canvas border border-line px-3.5 py-2.5 rounded-2xl text-center sm:min-w-[130px]">
                <p className="font-display text-2xl font-extrabold text-ink leading-none tabular-nums">
                  ${valorTotalUsuario.toLocaleString('es-MX')}
                </p>
                <p className="text-[10px] uppercase font-bold tracking-wider text-ink-muted mt-1">
                  Valor Declarado
                </p>
              </div>

              <div className="bg-gold-soft border border-gold-border px-3.5 py-2.5 rounded-2xl text-center sm:min-w-[140px] relative group cursor-help">
                <p className="font-display text-2xl font-extrabold text-gold-deep leading-none tabular-nums">
                  ${valorTotalIA.toLocaleString('es-MX')}
                </p>
                <p className="text-[10px] uppercase font-bold tracking-wider text-gold-deep mt-1 flex items-center justify-center gap-1">
                  <Sparkles className="w-2.5 h-2.5 text-gold shrink-0" />
                  Valuación IA
                </p>
                <div className="absolute bottom-full mb-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none z-20 w-52 text-center bg-ink text-white text-[10px] font-medium px-3 py-2 rounded-xl shadow-xl left-1/2 -translate-x-1/2">
                  Suma del valor estimado de mercado calculado por nuestro algoritmo.
                  <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-ink" />
                </div>
              </div>
            </div>

            {/* Acciones principales */}
            <div className="flex flex-wrap justify-center md:justify-start gap-2.5 w-full">
              {!esMio && miIdUsuario && (
                <form action="/api/follow" method="POST" className="w-full sm:w-auto">
                  <input type="hidden" name="seguidor_id" value={miIdUsuario} />
                  <input type="hidden" name="seguido_id" value={perfil.id_usuario} />
                  <input
                    type="hidden"
                    name="accion"
                    value={yaLoSigo ? 'unfollow' : 'follow'}
                  />
                  <button
                    type="submit"
                    className={`w-full sm:w-auto px-7 py-2.5 rounded-xl font-bold text-sm pressable shadow-xs ${
                      yaLoSigo
                        ? 'bg-surface text-ink border border-line-strong hover:bg-surface-muted'
                        : 'bg-ink text-white border border-gold/40 hover:bg-ink/90'
                    }`}
                  >
                    {yaLoSigo ? 'Siguiendo' : 'Seguir Coleccionista'}
                  </button>
                </form>
              )}

              {esMio && (
                <Link
                  href="/mi-panel"
                  className="px-7 py-2.5 rounded-xl font-bold text-sm bg-ink text-white border border-gold/40 hover:bg-ink/90 pressable shadow-xs"
                >
                  Editar mi Perfil
                </Link>
              )}

              {mostrarContacto && enlaceMaps && (
                <a
                  href={enlaceMaps}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2.5 rounded-xl font-bold text-sm bg-hw-flame-soft hover:bg-hw-flame/15 text-hw-flame border border-hw-flame/20 pressable inline-flex items-center gap-1.5"
                >
                  <MapPin className="w-4 h-4" />
                  Abrir Maps
                </a>
              )}

              {mostrarContacto && enlaceWhatsApp && (
                <a
                  href={enlaceWhatsApp}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2.5 rounded-xl font-bold text-sm bg-[#25D366]/10 text-[#15803D] border border-[#25D366]/30 hover:bg-[#25D366]/20 pressable inline-flex items-center gap-1.5"
                >
                  <MessageCircle className="w-4 h-4" />
                  WhatsApp
                </a>
              )}

              {mostrarContacto && enlaceFacebook && (
                <a
                  href={enlaceFacebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2.5 rounded-xl font-bold text-sm bg-hw-blue-soft text-hw-blue border border-hw-blue/20 hover:bg-hw-blue/15 pressable inline-flex items-center gap-1.5"
                >
                  <ExternalLink className="w-4 h-4" />
                  Facebook
                </a>
              )}
            </div>

            {!esVendedor && !esMio && !sonMutuos && (
              <p className="text-xs text-gold-deep font-medium mt-4 bg-gold-soft py-2 px-3.5 rounded-xl border border-gold-border w-fit mx-auto md:mx-0 inline-flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-gold-deep shrink-0" />
                Síguelo para desbloquear sus datos de contacto mutuo.
              </p>
            )}
          </div>
        </div>
      </section>

      {/* VITRINA DE AUTOS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2.5">
            <span className="w-1.5 h-6 rounded-full bg-gold" aria-hidden="true" />
            <h2 className="font-display text-2xl font-extrabold text-ink uppercase tracking-wide">
              {esVendedor ? 'Catálogo de Tienda' : 'Bóveda de Exhibición'}
            </h2>
          </div>
          <span className="text-xs font-semibold text-ink-muted tabular-nums">
            {totalAutos} {totalAutos === 1 ? 'pieza' : 'piezas'}
          </span>
        </div>

        {!carros || carros.length === 0 ? (
          <div className="text-center py-16 bg-surface border border-line border-dashed rounded-3xl">
            <p className="text-ink-muted font-medium text-sm">
              Aún no hay piezas aprobadas en esta vitrina.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 md:gap-5">
            {carros.map((carro) => {
              const datosCustom = carro.carro_custom?.[0] || {};

              const fabRel = Array.isArray(carro.fabricante)
                ? carro.fabricante[0]
                : carro.fabricante;
              const nombreFabricante =
                carro.es_custom && datosCustom.fabricante
                  ? datosCustom.fabricante
                  : fabRel?.fabricante || '';

              const marcaRel = Array.isArray(carro.marca) ? carro.marca[0] : carro.marca;
              const nombreMarca =
                carro.es_custom && datosCustom.marca
                  ? datosCustom.marca
                  : marcaRel?.marca || 'Desconocida';

              const presRel = Array.isArray(carro.presentacion)
                ? carro.presentacion[0]
                : carro.presentacion;
              const nombrePres =
                carro.es_custom && datosCustom.presentacion
                  ? datosCustom.presentacion
                  : presRel?.presentacion;

              const rRaw =
                carro.es_custom && datosCustom.rareza ? datosCustom.rareza : carro.rareza;
              const nombreRareza =
                typeof rRaw === 'object' ? rRaw?.rareza || 'Común' : rRaw || 'Común';

              return (
                <div key={carro.id_carro} className="h-full">
                  <CollectorCard
                    modelo={carro.modelo}
                    marca={nombreMarca}
                    fabricante={nombreFabricante}
                    rareza={String(nombreRareza)}
                    presentacion={nombrePres}
                    valor={carro.valor}
                    valorCalculado={carro.valor_calculado}
                    imagenUrl={carro.imagen_url}
                    esCustom={carro.es_custom}
                    href={`/pieza/${carro.id_carro}`}
                    badges={<BadgesPerfil carro={carro} />}
                  />
                </div>
              );
            })}
          </div>
        )}

        {esVendedor && (
          <div className="mt-12">
            <SeccionResenas
              idVendedor={perfil.id_usuario}
              miIdUsuario={miIdUsuario}
              esVendedor={esMio}
            />
          </div>
        )}
      </section>
    </main>
  );
}