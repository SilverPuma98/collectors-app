"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import CollectorCard from "@/components/CollectorCard";
import Link from "next/link";
import {
  Search,
  X,
  Tag,
  Repeat,
  Package,
  Clock,
  Gavel,
  Crown,
  BadgeCheck,
  User,
  SlidersHorizontal,
} from "lucide-react";

function MercadoSkeleton() {
  return (
    <main className="min-h-screen bg-canvas pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 md:pt-12 space-y-8">
        <div className="max-w-xl mx-auto space-y-3 text-center">
          <div className="h-10 w-64 mx-auto bg-surface-muted rounded-xl animate-pulse" />
          <div className="h-4 w-80 mx-auto bg-surface-muted rounded-lg animate-pulse" />
        </div>
        <div className="h-36 bg-surface border border-line rounded-3xl animate-pulse" />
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

function BadgesMercado({ p }: { p: any }) {
  return (
    <>
      {/* Lado izquierdo: Lote / Cambio (evita chocar con badge Custom) */}
      <div className="absolute top-2.5 left-2.5 z-20 flex flex-col gap-1 items-start pointer-events-none">
        {p.es_lote && !p.es_custom && (
          <span className="inline-flex items-center gap-1 bg-hw-blue text-white text-[9px] font-extrabold px-2 py-0.5 rounded-full shadow-sm uppercase tracking-wider">
            <Package className="w-2.5 h-2.5" />
            Lote
          </span>
        )}
        {p.para_cambio && !p.es_custom && (
          <span className="inline-flex items-center gap-1 bg-hw-blue-soft text-hw-blue border border-hw-blue/25 text-[9px] font-extrabold px-2 py-0.5 rounded-full shadow-sm uppercase tracking-wider">
            <Repeat className="w-2.5 h-2.5" />
            Cambio
          </span>
        )}
      </div>

      {/* Lado derecho: Venta / Preventa / Subasta */}
      <div className="absolute top-2.5 right-2.5 z-20 flex flex-col gap-1 items-end pointer-events-none">
        {p.es_subasta ? (
          <span className="inline-flex items-center gap-1.5 bg-hw-flame text-white text-[9px] font-extrabold px-2 py-0.5 rounded-full shadow-sm uppercase tracking-wider">
            <span className="relative flex h-1.5 w-1.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75" />
              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-white" />
            </span>
            <Gavel className="w-2.5 h-2.5" />
            Subasta
          </span>
        ) : p.es_preventa ? (
          <span className="inline-flex items-center gap-1 bg-hw-track text-white text-[9px] font-extrabold px-2 py-0.5 rounded-full shadow-sm uppercase tracking-wider">
            <Clock className="w-2.5 h-2.5" />
            Preventa
          </span>
        ) : p.para_venta ? (
          <span className="inline-flex items-center gap-1 bg-ink text-white border border-gold/40 text-[9px] font-extrabold px-2 py-0.5 rounded-full shadow-sm uppercase tracking-wider">
            <Tag className="w-2.5 h-2.5 text-gold" />
            En Venta
          </span>
        ) : null}
      </div>
    </>
  );
}

export default function MarketplacePage() {
  const [piezas, setPiezas] = useState<any[]>([]);
  const [cargando, setCargando] = useState(true);

  const [tabActiva, setTabActiva] = useState<"venta" | "cambio">("venta");
  const [busqueda, setBusqueda] = useState("");
  const [precioMin, setPrecioMin] = useState("");
  const [precioMax, setPrecioMax] = useState("");

  useEffect(() => {
    cargarMercado();
  }, []);

  const cargarMercado = async () => {
    const { data } = await supabase
      .from("carro")
      .select(
        "*, fabricante(fabricante), marca(marca), presentacion(presentacion), usuario(nombre_usuario, link_img_perf, rol, es_fundador), carro_custom(*)"
      )
      .eq("estado_aprobacion", "APROBADO")
      .or("para_venta.eq.true,para_cambio.eq.true")
      .order("id_carro", { ascending: false });

    if (data) setPiezas(data);
    setCargando(false);
  };

  const piezasFiltradas = piezas.filter((p) => {
    const coincideTab = tabActiva === "venta" ? p.para_venta : p.para_cambio;

    const datosCustom = p.carro_custom?.[0] || {};
    const fabRel = Array.isArray(p.fabricante) ? p.fabricante[0] : p.fabricante;
    const nombreFabricante =
      p.es_custom && datosCustom.fabricante
        ? datosCustom.fabricante
        : fabRel?.fabricante || "";
    const nombreMarca =
      p.es_custom && datosCustom.marca ? datosCustom.marca : p.marca?.marca;
    const nombreRareza =
      p.es_custom && datosCustom.rareza ? datosCustom.rareza : p.rareza;

    const termino = busqueda.toLowerCase();
    const coincideBusqueda =
      (p.modelo || "").toLowerCase().includes(termino) ||
      (nombreMarca || "").toLowerCase().includes(termino) ||
      (nombreFabricante || "").toLowerCase().includes(termino) ||
      (nombreRareza || "").toLowerCase().includes(termino);

    const min = precioMin ? parseFloat(precioMin) : 0;
    const max = precioMax ? parseFloat(precioMax) : Infinity;
    const coincidePrecio =
      tabActiva === "venta" ? p.valor >= min && p.valor <= max : true;

    return coincideTab && coincideBusqueda && coincidePrecio;
  });

  const hayFiltros = Boolean(busqueda || precioMin || precioMax);

  const limpiarFiltros = () => {
    setBusqueda("");
    setPrecioMin("");
    setPrecioMax("");
  };

  if (cargando) return <MercadoSkeleton />;

  return (
    <main className="min-h-screen bg-canvas pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 md:pt-12">
        {/* ENCABEZADO */}
        <header className="text-center mb-8 md:mb-10">
          <div className="h-[3px] w-16 mx-auto rounded-full hw-blister-strip mb-4" aria-hidden="true" />
          <h1 className="font-display text-4xl sm:text-5xl md:text-6xl font-extrabold text-ink tracking-tight uppercase leading-none mb-3">
            El Gran <span className="text-hw-blue">Tianguis</span>
          </h1>
          <p className="text-ink-muted text-sm md:text-base max-w-xl mx-auto">
            Explora el catálogo global. Encuentra esa pieza que te falta o negocia el intercambio ideal con otros coleccionistas.
          </p>
        </header>

        {/* PANEL DE FILTROS */}
        <section className="bg-surface border border-line rounded-3xl p-4 sm:p-5 mb-8 shadow-sm flex flex-col gap-4">
          {/* Tabs */}
          <div className="grid grid-cols-2 bg-canvas p-1.5 rounded-2xl border border-line gap-1.5">
            <button
              onClick={() => setTabActiva("venta")}
              className={`flex items-center justify-center gap-2 py-2.5 rounded-xl font-bold text-sm pressable ${
                tabActiva === "venta"
                  ? "bg-ink text-white shadow-sm"
                  : "text-ink-muted hover:text-ink"
              }`}
            >
              <Tag className={`w-4 h-4 ${tabActiva === "venta" ? "text-gold" : ""}`} />
              En Venta
            </button>
            <button
              onClick={() => setTabActiva("cambio")}
              className={`flex items-center justify-center gap-2 py-2.5 rounded-xl font-bold text-sm pressable ${
                tabActiva === "cambio"
                  ? "bg-hw-blue text-white shadow-sm"
                  : "text-ink-muted hover:text-hw-blue"
              }`}
            >
              <Repeat className="w-4 h-4" />
              Para Cambio
            </button>
          </div>

          {/* Buscador y rango de precios */}
          <div className="flex flex-col lg:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-ink-muted absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                placeholder="Buscar modelo, marca, fabricante o rareza..."
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                className="w-full bg-canvas border border-line-strong text-ink rounded-xl pl-11 pr-10 py-3 text-sm focus:bg-surface focus:border-gold focus:ring-4 focus:ring-gold-soft outline-none transition-all placeholder:text-ink-muted/70"
              />
              {busqueda && (
                <button
                  type="button"
                  onClick={() => setBusqueda("")}
                  aria-label="Borrar búsqueda"
                  className="p-1 text-ink-muted hover:text-ink absolute right-3 top-1/2 -translate-y-1/2"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {tabActiva === "venta" && (
              <div className="flex items-center gap-2 w-full lg:w-80 shrink-0">
                <input
                  type="number"
                  min="0"
                  placeholder="Mín $"
                  value={precioMin}
                  onChange={(e) => setPrecioMin(e.target.value)}
                  className="w-1/2 bg-canvas border border-line-strong text-ink font-semibold rounded-xl px-3 py-3 text-sm focus:bg-surface focus:border-gold outline-none placeholder:text-ink-muted/70 placeholder:font-normal text-center tabular-nums"
                />
                <span className="text-ink-muted font-bold">–</span>
                <input
                  type="number"
                  min="0"
                  placeholder="Máx $"
                  value={precioMax}
                  onChange={(e) => setPrecioMax(e.target.value)}
                  className="w-1/2 bg-canvas border border-line-strong text-ink font-semibold rounded-xl px-3 py-3 text-sm focus:bg-surface focus:border-gold outline-none placeholder:text-ink-muted/70 placeholder:font-normal text-center tabular-nums"
                />
              </div>
            )}
          </div>

          {/* Barra de conteo */}
          <div className="flex items-center justify-between text-xs text-ink-muted px-1">
            <span className="flex items-center gap-1.5 font-medium">
              <SlidersHorizontal className="w-3.5 h-3.5 text-gold-deep" />
              {piezasFiltradas.length}{" "}
              {piezasFiltradas.length === 1 ? "pieza disponible" : "piezas disponibles"}
            </span>
            {hayFiltros && (
              <button
                onClick={limpiarFiltros}
                className="font-bold text-hw-blue hover:underline"
              >
                Limpiar filtros
              </button>
            )}
          </div>
        </section>

        {/* RESULTADOS */}
        {piezasFiltradas.length === 0 ? (
          <div className="text-center py-16 px-4 bg-surface border border-line border-dashed rounded-3xl">
            <Search className="w-10 h-10 text-line-strong mx-auto mb-3" />
            <p className="text-ink font-bold text-base">
              No encontramos piezas con esos filtros.
            </p>
            <p className="text-ink-muted text-sm mt-1">
              Intenta con otros términos o amplía el rango de precio.
            </p>
            {hayFiltros && (
              <button
                onClick={limpiarFiltros}
                className="mt-4 bg-ink text-white text-xs font-bold px-5 py-2.5 rounded-xl pressable"
              >
                Restablecer filtros
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-x-4 gap-y-6 md:gap-x-5 md:gap-y-7">
            {piezasFiltradas.map((p) => {
              const datosCustom = p.carro_custom?.[0] || {};
              const fabRel = Array.isArray(p.fabricante)
                ? p.fabricante[0]
                : p.fabricante;
              const nombreFabricante =
                p.es_custom && datosCustom.fabricante
                  ? datosCustom.fabricante
                  : fabRel?.fabricante || "";
              const nombreMarca =
                p.es_custom && datosCustom.marca
                  ? datosCustom.marca
                  : p.marca?.marca || "Desconocida";
              const nombrePres =
                p.es_custom && datosCustom.presentacion
                  ? datosCustom.presentacion
                  : p.presentacion?.presentacion;
              const nombreRareza =
                p.es_custom && datosCustom.rareza
                  ? datosCustom.rareza
                  : p.rareza || "Estándar";

              const headerVendedor = (
                <Link
                  href={`/perfil/${p.usuario?.nombre_usuario}`}
                  className="flex items-center gap-2 min-w-0 group/owner"
                >
                  <div
                    className={`w-6 h-6 rounded-full overflow-hidden shrink-0 border bg-surface-muted ${
                      p.usuario?.es_fundador
                        ? "border-gold"
                        : p.usuario?.rol === "VENDEDOR"
                        ? "border-gold-border"
                        : "border-line-strong"
                    }`}
                  >
                    {p.usuario?.link_img_perf ? (
                      <img
                        src={p.usuario.link_img_perf}
                        alt={p.usuario.nombre_usuario}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <User className="w-full h-full p-1 text-ink-muted" />
                    )}
                  </div>
                  <span className="text-[11px] font-bold text-ink group-hover/owner:text-hw-blue transition-colors truncate flex items-center gap-1">
                    <span className="truncate">
                      @{p.usuario?.nombre_usuario || "Anónimo"}
                    </span>
                    {p.usuario?.rol === "VENDEDOR" && !p.usuario?.es_fundador && (
                      <BadgeCheck className="w-3 h-3 text-hw-blue shrink-0" />
                    )}
                    {p.usuario?.es_fundador && (
                      <Crown className="w-3 h-3 text-gold shrink-0" />
                    )}
                  </span>
                </Link>
              );

              return (
                <div key={p.id_carro} className="h-full">
                  <CollectorCard
                    modelo={p.modelo}
                    marca={nombreMarca}
                    fabricante={nombreFabricante}
                    rareza={nombreRareza}
                    presentacion={nombrePres}
                    valor={p.valor}
                    valorCalculado={p.valor_calculado}
                    imagenUrl={p.imagen_url}
                    esCustom={p.es_custom}
                    href={`/pieza/${p.id_carro}`}
                    header={headerVendedor}
                    badges={<BadgesMercado p={p} />}
                  />
                </div>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}