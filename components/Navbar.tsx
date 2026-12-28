"use client";

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { useRouter, usePathname } from 'next/navigation';
import {
  Store,
  Calculator,
  LayoutGrid,
  Shield,
  Bell,
  LogOut,
  Menu,
  X,
  UserPlus,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';

const RUTAS_OCULTAS = [
  '/login',
  '/registro',
  '/recuperar',
  '/actualizar-password',
  '/registro-vendedor',
];

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();

  const [menuAbierto, setMenuAbierto] = useState(false);
  const [sesion, setSesion] = useState<any>(null);
  const [rol, setRol] = useState('USUARIO');
  const [usuarioInfo, setUsuarioInfo] = useState<any>(null);

  const [notificaciones, setNotificaciones] = useState<any[]>([]);
  const [mostrarNotifs, setMostrarNotifs] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    verificarSesion();

    const { data: authListener } = supabase.auth.onAuthStateChange(() => {
      verificarSesion();
    });

    const handleClickOutside = (event: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setMostrarNotifs(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);

    return () => {
      authListener.subscription.unsubscribe();
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Cierra menús automáticamente al cambiar de pantalla
  useEffect(() => {
    setMenuAbierto(false);
    setMostrarNotifs(false);
  }, [pathname]);

  const verificarSesion = async () => {
    const {
      data: { session },
    } = await supabase.auth.getSession();
    setSesion(session);

    if (session?.user?.email) {
      const { data: perfil } = await supabase
        .from('usuario')
        .select('*')
        .eq('correo', session.user.email)
        .single();
      if (perfil) {
        setRol(perfil.rol);
        setUsuarioInfo(perfil);
        cargarNotificaciones(perfil.id_usuario);
      }
    } else {
      setRol('USUARIO');
      setUsuarioInfo(null);
      setNotificaciones([]);
    }
  };

  const cargarNotificaciones = async (idUsuario: number) => {
    const { data } = await supabase
      .from('notificacion')
      .select('*')
      .eq('id_usuario', idUsuario)
      .order('created_at', { ascending: false })
      .limit(10);
    if (data) setNotificaciones(data);
  };

  const marcarComoLeidas = async () => {
    const abrir = !mostrarNotifs;
    setMostrarNotifs(abrir);
    if (abrir) setMenuAbierto(false);

    const noLeidas = notificaciones.filter((n) => !n.leida);
    if (abrir && noLeidas.length > 0) {
      const ids = noLeidas.map((n) => n.id_notificacion);
      await supabase
        .from('notificacion')
        .update({ leida: true })
        .in('id_notificacion', ids);
      setNotificaciones(notificaciones.map((n) => ({ ...n, leida: true })));
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setSesion(null);
    setRol('USUARIO');
    setUsuarioInfo(null);
    setMenuAbierto(false);
    setMostrarNotifs(false);
    router.push('/login');
  };

  if (RUTAS_OCULTAS.includes(pathname)) return null;

  const esAdmin = rol === 'SUPER_ADMIN' || rol === 'COLABORADOR';
  const noLeidasCount = notificaciones.filter((n) => !n.leida).length;
  const esActiva = (ruta: string) =>
    ruta === '/' ? pathname === '/' : pathname.startsWith(ruta);

  return (
    <header className="sticky top-0 z-50 w-full bg-surface/92 backdrop-blur-md border-b border-line">
      {/* Detalle superior de 2px: guiño sobrio a colores de empaque Hot Wheels */}
      <div className="h-[2px] w-full hw-blister-strip" aria-hidden="true" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* LOGO */}
          <div className="flex-shrink-0 flex items-center gap-2.5">
            <Link
              href="/"
              className="font-display text-2xl font-extrabold text-ink tracking-wider uppercase flex items-baseline"
            >
              COLLECTORS
              <span className="text-gold ml-0.5">.</span>
            </Link>
            {esAdmin && (
              <span className="bg-gold-soft text-gold-deep border border-gold-border text-[10px] font-bold tracking-wider px-2 py-0.5 rounded-full uppercase">
                Admin
              </span>
            )}
          </div>

          {/* NAVEGACIÓN ESCRITORIO */}
          <nav className="hidden md:flex items-center gap-1" aria-label="Navegación principal">
            <Link
              href="/"
              className={`px-3.5 py-2 rounded-lg text-sm font-semibold transition-colors ${
                esActiva('/')
                  ? 'text-ink bg-surface-muted'
                  : 'text-ink-muted hover:text-ink hover:bg-surface-muted/60'
              }`}
            >
              Inicio
            </Link>

            <Link
              href="/mercado"
              className={`px-3.5 py-2 rounded-lg text-sm font-semibold transition-colors flex items-center gap-1.5 ${
                esActiva('/mercado')
                  ? 'text-hw-blue bg-hw-blue-soft'
                  : 'text-ink-muted hover:text-hw-blue hover:bg-hw-blue-soft/60'
              }`}
            >
              <Store className="w-4 h-4" />
              Mercado
            </Link>

            {sesion ? (
              <>
                <Link
                  href="/calculadora-pro"
                  className={`px-3.5 py-2 rounded-lg text-sm font-semibold transition-colors flex items-center gap-1.5 ${
                    esActiva('/calculadora-pro')
                      ? 'text-gold-deep bg-gold-soft border border-gold-border/70'
                      : 'text-gold-deep hover:bg-gold-soft/70'
                  }`}
                >
                  <Sparkles className="w-4 h-4 text-gold" />
                  Calculadora PRO
                </Link>

                <Link
                  href="/mi-panel"
                  className={`ml-1 px-3.5 py-2 rounded-lg text-sm font-semibold pressable flex items-center gap-1.5 border ${
                    esActiva('/mi-panel')
                      ? 'bg-ink text-white border-ink'
                      : 'bg-surface text-ink border-line-strong hover:border-gold hover:bg-gold-soft/50'
                  }`}
                >
                  <LayoutGrid className="w-4 h-4" />
                  Mi Panel
                </Link>
              </>
            ) : (
              <Link
                href="/calculadora"
                className={`px-3.5 py-2 rounded-lg text-sm font-semibold transition-colors flex items-center gap-1.5 ${
                  esActiva('/calculadora')
                    ? 'text-ink bg-surface-muted'
                    : 'text-ink-muted hover:text-ink hover:bg-surface-muted/60'
                }`}
              >
                <Calculator className="w-4 h-4 text-gold-deep" />
                Calculadora
              </Link>
            )}

            {esAdmin && (
              <Link
                href="/admin"
                className={`ml-1 px-3 py-2 rounded-lg text-sm font-semibold transition-colors flex items-center gap-1.5 ${
                  esActiva('/admin')
                    ? 'bg-gold-soft text-gold-deep border border-gold-border'
                    : 'text-ink-muted hover:text-ink hover:bg-surface-muted/60'
                }`}
              >
                <Shield className="w-4 h-4" />
                Panel
              </Link>
            )}
          </nav>

          {/* ACCIONES ESCRITORIO */}
          <div className="hidden md:flex items-center gap-3">
            {sesion ? (
              <>
                {/* Notificaciones */}
                <div className="relative" ref={notifRef}>
                  <button
                    onClick={marcarComoLeidas}
                    aria-label="Notificaciones"
                    className="relative p-2 rounded-lg text-ink-muted hover:text-ink hover:bg-surface-muted transition-colors pressable"
                  >
                    <Bell className="w-5 h-5" />
                    {noLeidasCount > 0 && (
                      <span className="absolute top-1.5 right-1.5 flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-hw-flame opacity-75" />
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-hw-flame" />
                      </span>
                    )}
                  </button>

                  {mostrarNotifs && (
                    <div className="absolute right-0 top-12 w-80 bg-surface rounded-2xl shadow-xl border border-line overflow-hidden z-50">
                      <div className="bg-canvas px-4 py-3 border-b border-line flex justify-between items-center">
                        <h3 className="font-bold text-ink text-sm">Notificaciones</h3>
                        {usuarioInfo?.nombre_usuario && (
                          <span className="text-[11px] text-ink-muted font-medium">
                            @{usuarioInfo.nombre_usuario}
                          </span>
                        )}
                      </div>
                      <div className="max-h-80 overflow-y-auto divide-y divide-line/60">
                        {notificaciones.length === 0 ? (
                          <div className="p-6 text-center text-ink-muted text-sm">
                            No tienes alertas por ahora.
                          </div>
                        ) : (
                          notificaciones.map((n) => (
                            <div
                              key={n.id_notificacion}
                              className={`px-4 py-3 flex gap-3 items-start ${
                                n.leida ? 'bg-surface opacity-75' : 'bg-gold-soft/50'
                              }`}
                            >
                              <div className="mt-0.5 bg-gold-soft text-gold-deep p-1.5 rounded-full shrink-0 border border-gold-border">
                                {n.tipo === 'SEGUIDOR' ? (
                                  <UserPlus className="w-3.5 h-3.5" />
                                ) : (
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                )}
                              </div>
                              <div>
                                <p className="text-xs text-ink font-medium leading-relaxed">
                                  {n.mensaje}
                                </p>
                                <p className="text-[10px] text-ink-muted mt-1 font-semibold uppercase tracking-wide">
                                  {new Date(n.created_at).toLocaleDateString('es-MX')}
                                </p>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  )}
                </div>

                <button
                  onClick={handleLogout}
                  className="text-xs font-semibold text-ink-muted hover:text-hw-flame border border-line hover:border-hw-flame/30 hover:bg-hw-flame-soft px-3 py-2 rounded-lg pressable flex items-center gap-1.5"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Salir
                </button>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  href="/login"
                  className="text-sm font-semibold text-ink-muted hover:text-ink px-3.5 py-2 rounded-lg transition-colors"
                >
                  Ingresar
                </Link>
                <Link
                  href="/registro"
                  className="text-sm font-bold text-white bg-ink hover:bg-ink/90 border border-gold/40 px-4 py-2 rounded-full pressable shadow-sm"
                >
                  Crear Cuenta
                </Link>
              </div>
            )}
          </div>

          {/* CONTROLES MÓVIL */}
          <div className="md:hidden flex items-center gap-2">
            {sesion && (
              <button
                onClick={marcarComoLeidas}
                aria-label="Notificaciones"
                className="relative p-2 rounded-lg text-ink-muted hover:text-ink hover:bg-surface-muted"
              >
                <Bell className="w-5 h-5" />
                {noLeidasCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-hw-flame opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-hw-flame" />
                  </span>
                )}
              </button>
            )}

            <button
              onClick={() => {
                setMenuAbierto(!menuAbierto);
                if (!menuAbierto) setMostrarNotifs(false);
              }}
              aria-label={menuAbierto ? 'Cerrar menú' : 'Abrir menú'}
              className="p-2 rounded-lg text-ink hover:bg-surface-muted transition-colors"
            >
              {menuAbierto ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* PANEL DE NOTIFICACIONES MÓVIL (independiente del menú) */}
      {mostrarNotifs && (
        <div className="md:hidden border-t border-line bg-surface shadow-lg">
          <div className="px-4 py-3 bg-canvas border-b border-line flex justify-between items-center">
            <span className="text-xs font-bold uppercase tracking-wider text-ink-muted">
              Notificaciones
            </span>
            <button
              onClick={() => setMostrarNotifs(false)}
              className="text-xs font-semibold text-gold-deep"
            >
              Cerrar
            </button>
          </div>
          <div className="max-h-64 overflow-y-auto divide-y divide-line/60">
            {notificaciones.length === 0 ? (
              <p className="p-5 text-center text-sm text-ink-muted">
                No tienes alertas por ahora.
              </p>
            ) : (
              notificaciones.map((n) => (
                <div key={n.id_notificacion} className="px-4 py-3 text-xs text-ink">
                  <p className="font-medium">{n.mensaje}</p>
                  <p className="text-[10px] text-ink-muted mt-1">
                    {new Date(n.created_at).toLocaleDateString('es-MX')}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* MENÚ DESPLEGABLE MÓVIL */}
      {menuAbierto && (
        <div className="md:hidden border-t border-line bg-surface shadow-xl">
          <div className="px-4 py-4 flex flex-col gap-1.5">
            <Link
              href="/"
              onClick={() => setMenuAbierto(false)}
              className={`px-3.5 py-2.5 rounded-xl text-sm font-semibold ${
                esActiva('/') ? 'bg-surface-muted text-ink' : 'text-ink-muted'
              }`}
            >
              Inicio
            </Link>

            <Link
              href="/mercado"
              onClick={() => setMenuAbierto(false)}
              className={`px-3.5 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-2.5 ${
                esActiva('/mercado')
                  ? 'bg-hw-blue-soft text-hw-blue'
                  : 'text-hw-blue/90 hover:bg-hw-blue-soft/60'
              }`}
            >
              <Store className="w-4 h-4" />
              Explorar Mercado
            </Link>

            {sesion ? (
              <>
                <Link
                  href="/calculadora-pro"
                  onClick={() => setMenuAbierto(false)}
                  className="px-3.5 py-2.5 rounded-xl text-sm font-semibold text-gold-deep bg-gold-soft/60 flex items-center gap-2.5"
                >
                  <Sparkles className="w-4 h-4 text-gold" />
                  Calculadora PRO
                </Link>

                <Link
                  href="/mi-panel"
                  onClick={() => setMenuAbierto(false)}
                  className="px-3.5 py-2.5 rounded-xl text-sm font-semibold text-ink border border-line-strong flex items-center gap-2.5 mt-1"
                >
                  <LayoutGrid className="w-4 h-4 text-gold-deep" />
                  Mi Panel
                </Link>

                {esAdmin && (
                  <Link
                    href="/admin"
                    onClick={() => setMenuAbierto(false)}
                    className="px-3.5 py-2.5 rounded-xl text-sm font-semibold text-gold-deep border border-gold-border bg-gold-soft/40 flex items-center gap-2.5"
                  >
                    <Shield className="w-4 h-4" />
                    Panel Admin
                  </Link>
                )}

                <div className="h-px bg-line my-2" />
                <button
                  onClick={handleLogout}
                  className="px-3.5 py-2.5 rounded-xl text-left text-sm font-semibold text-hw-flame hover:bg-hw-flame-soft flex items-center gap-2.5"
                >
                  <LogOut className="w-4 h-4" />
                  Cerrar Sesión
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/calculadora"
                  onClick={() => setMenuAbierto(false)}
                  className="px-3.5 py-2.5 rounded-xl text-sm font-semibold text-ink-muted flex items-center gap-2.5"
                >
                  <Calculator className="w-4 h-4 text-gold-deep" />
                  Calculadora
                </Link>

                <div className="h-px bg-line my-2" />

                <div className="grid grid-cols-2 gap-2 pt-1">
                  <Link
                    href="/login"
                    onClick={() => setMenuAbierto(false)}
                    className="text-center text-sm font-semibold text-ink border border-line-strong py-2.5 rounded-xl"
                  >
                    Ingresar
                  </Link>
                  <Link
                    href="/registro"
                    onClick={() => setMenuAbierto(false)}
                    className="text-center text-sm font-bold text-white bg-ink py-2.5 rounded-xl"
                  >
                    Crear Cuenta
                  </Link>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}