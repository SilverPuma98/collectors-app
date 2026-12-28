"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import CollectorCard from "@/components/CollectorCard";
import Link from "next/link";
import {
  Search,
  X,
  Loader2,
  Store,
  Calculator,
  MapPin,
  Crown,
  BadgeCheck,
  Sparkles,
  Flame,
  Package,
  Clock,
  Gavel,
  Repeat,
  Tag,
  User,
} from "lucide-react";

function FeedSkeleton() {
  return (
    <main className="min-h-screen bg-canvas pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 md:pt-8 space-y-8">
        <div className="max-w-2xl mx-auto h-13 bg-surface border border-line rounded-full animate-pulse" />
        <div className="h-44 bg-surface border border-line rounded-3xl animate-pulse" />
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 md:gap-5">
          {Array.from({ length: 10 }).map((_, i) => (
            <div
              key={i}
              className="bg-surface border border-line rounded-2xl overflow-hidden animate-pulse"
            >
              <div className="aspect-[4/3] bg-surface-muted" />
              <div className="p-3.5 space-y-2.5">
                <div className="h-2.5 w-16 bg-surface-muted rounded" />
                <div className="h-4 w-3/4 bg-surface-muted rounded" />
                <div className="pt-2 border-t border-line/60 flex justify-between">
                  <div className="h-5 w-14 bg-surface-muted rounded" />
                  <div className="h-5 w-12 bg-surface-muted rounded" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}

function BadgesPieza({ carro }: { carro: any }) {
  return (
    <>
      {/* Lado izquierdo: Lote / Cambio (si no es custom, para no chocar con su badge) */}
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

      {/* Lado derecho: Venta / Preventa / Subasta */}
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

export default function HomeFeed() {
  const [cargando, setCargando] = useState(true);
  const [miIdUsuario, setMiIdUsuario] = useState<number | null>(null);

  const [feedUnificado, setFeedUnificado] = useState<any[]>([]);
  const [tiendasLocales, setTiendasLocales] = useState<any[]>([]);

  const [query, setQuery] = useState("");
  const [buscando, setBuscando] = useState(false);
  const [usuariosEncontrados, setUsuariosEncontrados] = useState<any[]>([]);
  const [autosEncontrados, setAutosEncontrados] = useState<any[]>([]);

  useEffect(() => {
    cargarFeed();
  }, []);

  const cargarFeed = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    let listaSeguidos: number[] = [];
    let miId = null;
    let idsTiendasLocales: number[] = [];

    if (user) {
      const { data: perfil } = await supabase
        .from("usuario")
        .select("*")
        .eq("correo", user.email)
        .single();
      if (perfil) {
        miId = perfil.id_usuario;
        setMiIdUsuario(miId);

        const { data: follows } = await supabase
          .from("seguidor")
          .select("seguido_id")
          .eq("seguidor_id", miId);
        if (follows) {
          listaSeguidos = follows.map((f) => f.seguido_id);
        }

        if (perfil.id_mun) {
          const { data: tiendas } = await supabase
            .from("usuario")
            .select("id_usuario, nombre_usuario, link_img_perf, rol, es_fundador")
            .eq("rol", "VENDEDOR")
            .eq("id_mun", perfil.id_mun)
            .neq("id_usuario", miId)
            .limit(10);

          if (tiendas) {
            setTiendasLocales(tiendas);
            idsTiendasLocales = tiendas.map((t) => t.id_usuario);
          }
        }
      }
    }

    const { data: coches } = await supabase
      .from("carro")
      .select(
        `*, fabricante(fabricante), marca(marca), serie(serie), presentacion(presentacion), usuario:id_usuario (nombre_usuario, link_img_perf, rol, es_fundador), carro_custom(*)`
      )
      .eq("estado_aprobacion", "APROBADO")
      .order("id_carro", { ascending: false })
      .limit(100);

    if (coches) {
      const amigos: any[] = [];
      const ventasLocales: any[] = [];
      const comunidad: any[] = [];

      coches.forEach((carro) => {
        if (carro.id_usuario === miId) return;

        if (listaSeguidos.includes(carro.id_usuario)) {
          amigos.push(carro);
        } else if (idsTiendasLocales.includes(carro.id_usuario) && carro.para_venta) {
          ventasLocales.push(carro);
        } else {
          comunidad.push(carro);
        }
      });

      let feedConstruido: any[] = [];
      let i = 0,
        j = 0;

      while (i < amigos.length || j < ventasLocales.length) {
        if (i < amigos.length) feedConstruido.push(amigos[i++]);
        if (i < amigos.length) feedConstruido.push(amigos[i++]);

        if (j < ventasLocales.length) {
          const venta = { ...ventasLocales[j++], isGolden: true };
          feedConstruido.push(venta);
        }
      }

      feedConstruido = [...feedConstruido, ...comunidad];
      setFeedUnificado(feedConstruido);
    }
    setCargando(false);
  };

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      if (query.trim().length > 1) {
        realizarBusqueda(query.trim());
      } else {
        setUsuariosEncontrados([]);
        setAutosEncontrados([]);
      }
    }, 400);

    return () => clearTimeout(delayDebounceFn);
  }, [query]);

  const realizarBusqueda = async (texto: string) => {
    setBuscando(true);
    const [resUsu, resCar] = await Promise.all([
      supabase
        .from("usuario")
        .select("id_usuario, nombre_usuario, link_img_perf, rol, es_fundador")
        .ilike("nombre_usuario", `%${texto}%`)
        .limit(10),
      supabase
        .from("carro")
        .select(
          `*, fabricante(fabricante), marca(marca), serie(serie), presentacion(presentacion), usuario:id_usuario (nombre_usuario, link_img_perf, rol, es_fundador), carro_custom(*)`
        )
        .eq("estado_aprobacion", "APROBADO")
        .or(`modelo.ilike.%${texto}%,rareza.ilike.%${texto}%`)
        .limit(25),
    ]);

    if (resUsu.data) setUsuariosEncontrados(resUsu.data);
    if (resCar.data) setAutosEncontrados(resCar.data);
    setBuscando(false);
  };

  if (cargando) return <FeedSkeleton />;

  const renderTarjetaFeed = (carro: any, key: string) => {
    const datosCustom = carro.carro_custom?.[0] || {};
    const fabRel = Array.isArray(carro.fabricante)
      ? carro.fabricante[0]
      : carro.fabricante;
    const nombreFabricante =
      carro.es_custom && datosCustom.fabricante
        ? datosCustom.fabricante
        : fabRel?.fabricante || "";
    const nombreMarca =
      carro.es_custom && datosCustom.marca
        ? datosCustom.marca
        : carro.marca?.marca || "Sin Marca";
    const nombrePres =
      carro.es_custom && datosCustom.presentacion
        ? datosCustom.presentacion
        : carro.presentacion?.presentacion;
    const nombreRareza =
      carro.es_custom && datosCustom.rareza
        ? datosCustom.rareza
        : carro.rareza || "Común";

    const headerPropietario = (
      <div className="flex items-center justify-between gap-2">
        <Link
          href={`/perfil/${carro.usuario?.nombre_usuario}`}
          className="flex items-center gap-2 min-w-0 group/owner"
        >
          <div
            className={`w-6 h-6 rounded-full overflow-hidden bg-surface-muted shrink-0 border ${
              carro.usuario?.es_fundador
                ? "border-gold"
                : carro.usuario?.rol === "VENDEDOR"
                ? "border-gold-border"
                : "border-line-strong"
            }`}
          >
            {carro.usuario?.link_img_perf ? (
              <img
                src={carro.usuario.link_img_perf}
                alt={carro.usuario.nombre_usuario}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover"
              />
            ) : (
              <User className="w-full h-full text-ink-muted p-1" />
            )}
          </div>
          <span className="text-[11px] font-bold text-ink group-hover/owner:text-hw-blue transition-colors truncate flex items-center gap-1">
            <span className="truncate">{carro.usuario?.nombre_usuario || "Anónimo"}</span>
            {carro.usuario?.rol === "VENDEDOR" && !carro.usuario?.es_fundador && (
              <BadgeCheck className="w-3 h-3 text-hw-blue shrink-0" />
            )}
            {carro.usuario?.es_fundador && (
              <Crown className="w-3 h-3 text-gold shrink-0" />
            )}
          </span>
        </Link>

        {carro.isGolden && (
          <span className="inline-flex items-center gap-0.5 bg-gold-soft text-gold-deep border border-gold-border text-[9px] font-extrabold uppercase tracking-wider px-1.5 py-0.5 rounded-full shrink-0">
            <Flame className="w-2.5 h-2.5 text-hw-track" />
            Local
          </span>
        )}
      </div>
    );

    return (
      <div key={key} className="h-full">
        <CollectorCard
          modelo={carro.modelo}
          marca={nombreMarca}
          fabricante={nombreFabricante}
          rareza={nombreRareza}
          presentacion={nombrePres}
          valor={carro.valor}
          valorCalculado={carro.valor_calculado}
          imagenUrl={carro.imagen_url}
          esCustom={carro.es_custom}
          href={`/pieza/${carro.id_carro}`}
          destacado={Boolean(carro.isGolden)}
          header={headerPropietario}
          badges={<BadgesPieza carro={carro} />}
        />
      </div>
    );
  };

  return (
    <main className="min-h-screen bg-canvas pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 md:pt-8 flex flex-col gap-8">
        {/* BUSCADOR GLOBAL */}
        <div className="max-w-2xl w-full mx-auto relative">
          <Search className="w-5 h-5 text-ink-muted absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="Buscar coleccionistas, tiendas, modelos o rarezas..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full bg-surface border border-line-strong text-ink rounded-full pl-12 pr-11 py-3.5 text-sm md:text-base focus:border-gold focus:ring-4 focus:ring-gold-soft outline-none transition-all placeholder:text-ink-muted/70 shadow-sm"
          />
          {buscando ? (
            <Loader2 className="w-4 h-4 text-gold-deep animate-spin absolute right-4 top-1/2 -translate-y-1/2" />
          ) : query ? (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Limpiar búsqueda"
              className="p-1 text-ink-muted hover:text-ink rounded-full hover:bg-surface-muted absolute right-3 top-1/2 -translate-y-1/2 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          ) : null}
        </div>

        {/* HERO (Visitantes) o ACCESOS RÁPIDOS (Logueados) */}
        {!miIdUsuario && query.trim().length < 2 ? (
          <section className="bg-surface border border-line rounded-3xl p-7 sm:p-10 md:p-12 text-center relative overflow-hidden shadow-sm">
            <div className="h-1 w-24 mx-auto rounded-full hw-blister-strip mb-6" aria-hidden="true" />

            <div className="relative z-10 flex flex-col items-center">
              <span className="inline-flex items-center gap-1.5 bg-gold-soft text-gold-deep text-[11px] font-extrabold uppercase tracking-[0.18em] px-3.5 py-1 rounded-full mb-4 border border-gold-border">
                <Sparkles className="w-3.5 h-3.5 text-gold" />
                El Archivo Definitivo
              </span>

              <h1 className="font-display text-4xl sm:text-5xl md:text-6xl font-extrabold text-ink uppercase tracking-tight leading-[1.02] mb-4">
                Tu Bóveda Digital{" "}
                <span className="text-gold-deep">Te Espera.</span>
              </h1>

              <p className="text-ink-muted text-sm md:text-base max-w-xl mx-auto mb-7 leading-relaxed">
                Registra tu colección, valúa tus piezas con nuestra IA y conecta con la comunidad de coleccionistas en México.
              </p>

              <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto justify-center">
                <Link
                  href="/registro"
                  className="bg-ink hover:bg-ink/90 text-white border border-gold/40 font-bold px-7 py-3.5 rounded-xl pressable shadow-sm text-sm md:text-base text-center"
                >
                  Crear mi Cuenta Gratis
                </Link>
                <Link
                  href="/login"
                  className="bg-surface hover:bg-surface-muted border border-line-strong text-ink font-bold px-7 py-3.5 rounded-xl pressable text-sm md:text-base text-center"
                >
                  Ya tengo cuenta
                </Link>
              </div>
            </div>
          </section>
        ) : (
          query.trim().length < 2 && (
            <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Link
                href="/mercado"
                className="bg-surface hover:border-hw-blue/40 border border-line rounded-2xl p-5 flex items-center gap-4 transition-all group shadow-sm pressable"
              >
                <div className="w-12 h-12 bg-hw-blue-soft border border-hw-blue/15 text-hw-blue rounded-xl flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                  <Store className="w-6 h-6" />
                </div>
                <div className="min-w-0">
                  <h2 className="font-display text-xl font-extrabold text-ink uppercase tracking-wide group-hover:text-hw-blue transition-colors">
                    Explorar el Mercado
                  </h2>
                  <p className="text-xs sm:text-sm text-ink-muted">
                    Compra y negocia intercambios de piezas verificadas.
                  </p>
                </div>
              </Link>

              <Link
                href="/calculadora-pro"
                className="bg-surface hover:border-gold-border border border-line rounded-2xl p-5 flex items-center gap-4 transition-all group shadow-sm pressable"
              >
                <div className="w-12 h-12 bg-gold-soft border border-gold-border text-gold-deep rounded-xl flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                  <Calculator className="w-6 h-6" />
                </div>
                <div className="min-w-0">
                  <h2 className="font-display text-xl font-extrabold text-ink uppercase tracking-wide group-hover:text-gold-deep transition-colors">
                    Calculadora IA PRO
                  </h2>
                  <p className="text-xs sm:text-sm text-ink-muted">
                    Valúa tus autos en tiempo real con nuestra base de datos.
                  </p>
                </div>
              </Link>
            </section>
          )
        )}

        {/* CARRUSEL DE TIENDAS LOCALES */}
        {miIdUsuario && tiendasLocales.length > 0 && query.trim().length < 2 && (
          <section className="bg-surface border border-line rounded-2xl p-4 sm:p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-lg font-extrabold text-ink uppercase tracking-wider flex items-center gap-2">
                <MapPin className="w-4 h-4 text-gold-deep" />
                Tiendas en tu Zona
              </h2>
              <span className="text-[10px] text-gold-deep font-bold uppercase tracking-widest hidden sm:block">
                Comercio local verificado
              </span>
            </div>

            <div className="flex gap-4 overflow-x-auto pb-1 snap-x">
              {tiendasLocales.map((tienda) => (
                <Link
                  key={tienda.id_usuario}
                  href={`/perfil/${tienda.nombre_usuario}`}
                  className="flex flex-col items-center gap-1.5 min-w-[76px] max-w-[76px] group snap-start"
                >
                  <div
                    className={`w-14 h-14 rounded-full border-2 overflow-hidden bg-surface-muted transition-all shrink-0 ${
                      tienda.es_fundador
                        ? "border-gold ring-2 ring-gold-soft"
                        : "border-gold-border group-hover:border-gold"
                    }`}
                  >
                    {tienda.link_img_perf ? (
                      <img
                        src={tienda.link_img_perf}
                        alt={tienda.nombre_usuario}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <User className="w-full h-full text-ink-muted p-3" />
                    )}
                  </div>
                  <span className="text-[11px] text-ink font-semibold truncate w-full text-center group-hover:text-gold-deep transition-colors flex items-center justify-center gap-0.5">
                    <span className="truncate">{tienda.nombre_usuario}</span>
                    {tienda.es_fundador && (
                      <Crown className="w-3 h-3 text-gold shrink-0" />
                    )}
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* RESULTADOS DE BÚSQUEDA */}
        {query.trim().length > 1 ? (
          <div className="flex flex-col gap-10">
            <section>
              <h2 className="text-xs font-extrabold text-ink-muted uppercase tracking-[0.16em] mb-4 border-b border-line pb-2">
                Coleccionistas y Tiendas
              </h2>
              {usuariosEncontrados.length === 0 && !buscando ? (
                <p className="text-ink-muted text-sm">No se encontraron perfiles.</p>
              ) : (
                <div className="flex gap-4 overflow-x-auto pb-2">
                  {usuariosEncontrados.map((user) => (
                    <Link
                      key={user.id_usuario}
                      href={`/perfil/${user.nombre_usuario}`}
                      className="flex flex-col items-center gap-2 min-w-[84px] max-w-[84px] group"
                    >
                      <div
                        className={`w-15 h-15 rounded-full border-2 overflow-hidden bg-surface-muted transition-colors relative ${
                          user.es_fundador
                            ? "border-gold ring-2 ring-gold-soft"
                            : user.rol === "VENDEDOR"
                            ? "border-gold-border"
                            : "border-line-strong group-hover:border-hw-blue"
                        }`}
                      >
                        {user.link_img_perf ? (
                          <img
                            src={user.link_img_perf}
                            alt={user.nombre_usuario}
                            loading="lazy"
                            decoding="async"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <User className="w-full h-full text-ink-muted p-3" />
                        )}
                        {user.rol !== "USUARIO" && (
                          <div className="absolute bottom-0 w-full bg-ink text-gold text-[8px] font-extrabold text-center py-0.5 leading-none uppercase">
                            {user.rol === "VENDEDOR" ? "PRO" : "ADMIN"}
                          </div>
                        )}
                      </div>
                      <span className="text-xs font-semibold text-ink truncate w-full text-center group-hover:text-hw-blue transition-colors flex justify-center items-center gap-0.5">
                        <span className="truncate">{user.nombre_usuario}</span>
                        {user.es_fundador && (
                          <Crown className="w-3 h-3 text-gold shrink-0" />
                        )}
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </section>

            <section>
              <h2 className="text-xs font-extrabold text-ink-muted uppercase tracking-[0.16em] mb-4 border-b border-line pb-2">
                Piezas en Bóvedas ({autosEncontrados.length})
              </h2>
              {autosEncontrados.length === 0 && !buscando ? (
                <p className="text-ink-muted text-sm">
                  No se encontraron piezas con ese nombre o rareza.
                </p>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 md:gap-5">
                  {autosEncontrados.map((carro) =>
                    renderTarjetaFeed(carro, `search-${carro.id_carro}`)
                  )}
                </div>
              )}
            </section>
          </div>
        ) : (
          /* FEED GENERAL */
          <div className="flex flex-col gap-6">
            {miIdUsuario && feedUnificado.length === 0 && (
              <div className="bg-surface border border-line border-dashed rounded-2xl p-8 text-center">
                <h3 className="text-ink font-bold mb-1">Tu radar está tranquilo</h3>
                <p className="text-sm text-ink-muted">
                  Usa el buscador para encontrar coleccionistas o explora el Mercado.
                </p>
              </div>
            )}

            {feedUnificado.length > 0 && (
              <section>
                <div className="flex items-center justify-between mb-5">
                  <div className="flex items-center gap-2.5">
                    <span className="w-1.5 h-6 rounded-full bg-gold" aria-hidden="true" />
                    <h2 className="font-display text-2xl font-extrabold text-ink uppercase tracking-wide">
                      Actividad Reciente
                    </h2>
                  </div>
                  <Link
                    href="/mercado"
                    className="text-xs font-bold text-hw-blue hover:underline"
                  >
                    Ver Mercado →
                  </Link>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-x-4 gap-y-6 md:gap-x-5 md:gap-y-7">
                  {feedUnificado.map((carro, idx) =>
                    renderTarjetaFeed(carro, `${carro.id_carro}-${idx}`)
                  )}
                </div>
              </section>
            )}
          </div>
        )}
      </div>
    </main>
  );
}