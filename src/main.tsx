import { StrictMode, useCallback, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import type { Session } from '@supabase/supabase-js';
import { supabase } from './supabase';
import type { Perfil } from './tipos';
import Recibidor from './Recibidor';
import Panel from './Panel';
import Historial from './Historial';
import Inicio from './Inicio';
import Evaluacion from './Evaluacion';
import Descuentos from './Descuentos';
import BoletaPublica from './BoletaPublica';
import { AvisoBorrador, ProveedorIdioma, SelectorIdioma, useIdioma } from './i18n';
import { ProveedorAsistente } from './asistente';
import '@/styles/globals.css';
import './estilos.css';
import { Portada } from '@/components/portada/portada';
import { Logo } from '@/components/marca/logo';
import { Menu } from 'lucide-react';
import { MenuLateral, SECCIONES } from './menu';

function useRuta() {
  const [ruta, setRuta] = useState(location.hash.replace(/^#/, '') || '/');
  useEffect(() => {
    const f = () => {
      const nueva = location.hash.replace(/^#/, '') || '/';
      // Una pantalla nueva de la app empieza arriba. Las anclas de la landing (#como-funciona) no.
      if (nueva.startsWith('/')) window.scrollTo({ top: 0, behavior: 'instant' });
      setRuta(nueva);
    };
    addEventListener('hashchange', f);
    return () => removeEventListener('hashchange', f);
  }, []);
  return ruta;
}

function Entrar({ alProbar }: { alProbar: () => void }) {
  const [correo, setCorreo] = useState('');
  const [clave, setClave] = useState('');
  const [error, setError] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const { t } = useIdioma();

  async function entrar(e: React.FormEvent) {
    e.preventDefault();
    if (!supabase) return;
    setOcupado(true);
    setError('');
    const { error } = await supabase.auth.signInWithPassword({ email: correo.trim(), password: clave });
    if (error) {
      // 400 = correo o contraseña mal. Cualquier otra cosa es un problema de configuración o de red.
      if (error.status === 400) setError(t('entrar.malas'));
      else if (error.status === 401) setError('La app no pudo conectarse a Supabase: la clave configurada no es válida. Avisa a quien administra la app.');
      else setError('No se pudo entrar: ' + error.message + '. Revisa la conexión y vuelve a intentar.');
    }
    setOcupado(false);
  }

  return (
    <form className="columna" onSubmit={entrar}>
      <h2>{t('entrar')}</h2>
      {!supabase && <p className="aviso">Falta la clave de Supabase en el archivo .env. Solo está disponible el modo de prueba.</p>}
      {error && <p className="error">{error}</p>}
      <label>
        {t('entrar.correo')}
        <input id="correo" type="email" value={correo} onChange={(e) => setCorreo(e.target.value)} autoComplete="username" required />
      </label>
      <label>
        {t('entrar.clave')}
        <input id="clave" type="password" value={clave} onChange={(e) => setClave(e.target.value)} autoComplete="current-password" required />
      </label>
      <button className="boton pri" disabled={ocupado || !supabase}>
        {ocupado ? t('entrar.entrando') : t('entrar')}
      </button>
      <button type="button" className="boton sec" onClick={alProbar}>
        {t('entrar.probar')}
      </button>
    </form>
  );
}

function App() {
  const ruta = useRuta();
  const [sesion, setSesion] = useState<Session | null>(null);
  const [perfil, setPerfil] = useState<Perfil | null>(null);
  const [listo, setListo] = useState(!supabase);
  const [prueba, setPrueba] = useState(false);
  const [sinPerfil, setSinPerfil] = useState(false);
  const { t } = useIdioma();
  const [enLinea, setEnLinea] = useState(navigator.onLine);
  const [menu, setMenu] = useState(false);
  // Al cerrar el menú, el foco vuelve al botón que lo abrió (en la barra de la app o en la landing).
  const cerrarMenu = useCallback(() => {
    setMenu(false);
    document.querySelector<HTMLElement>('[aria-controls="menu-lateral"]')?.focus();
  }, []);
  const menuLateral = menu && perfil && (
    <MenuLateral
      ruta={location.hash.replace(/^#/, '') || '/'}
      perfil={perfil}
      alCerrar={cerrarMenu}
      alSalir={() => {
        setMenu(false);
        supabase?.auth.signOut();
      }}
    />
  );

  useEffect(() => {
    const f = () => setEnLinea(navigator.onLine);
    addEventListener('online', f);
    addEventListener('offline', f);
    return () => {
      removeEventListener('online', f);
      removeEventListener('offline', f);
    };
  }, []);

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => {
      setSesion(data.session);
      if (!data.session) setListo(true);
    });
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSesion(s));
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!supabase || !sesion) return setPerfil(null);
    supabase
      .from('usuarios')
      .select('id, acopio_id, nombre, rol')
      .eq('id', sesion.user.id)
      .maybeSingle()
      .then(({ data }) => {
        setPerfil((data as Perfil) ?? null);
        setSinPerfil(!data);
        setListo(true);
      });
  }, [sesion]);

  // La landing es la portada. La app vive en las rutas que empiezan con "#/":
  // #/app (inicio), #/recepcion, #/historial, #/panel, #/descuentos, #/evaluacion y #/b/<código>. Cualquier otro hash es un ancla de la landing.
  // Con sesión, la landing también abre el menú: si no, no habría cómo volver a la app.
  if (!ruta.startsWith('/') || ruta === '/')
    return (
      <>
        <Portada alAbrirMenu={perfil ? () => setMenu(true) : undefined} />
        {menuLateral}
      </>
    );

  const publica = ruta.startsWith('/b/');
  let contenido: React.ReactNode;
  if (publica) contenido = <BoletaPublica codigo={ruta.slice(3)} />;
  else if (!listo) contenido = <p className="tenue columna">{t('cargando')}</p>;
  else if (prueba && !perfil) contenido = <Recibidor perfil={null} />;
  else if (!sesion) contenido = <Entrar alProbar={() => setPrueba(true)} />;
  else if (!perfil)
    contenido = (
      <div className="columna">
        {sinPerfil && <p className="error">Tu cuenta todavía no está vinculada a un acopio. Pide que la vinculen y vuelve a entrar.</p>}
        <button className="boton sec" onClick={() => supabase?.auth.signOut()}>
          {t('nav.salir')}
        </button>
      </div>
    );
  else if (ruta === '/recepcion') contenido = <Recibidor perfil={perfil} />;
  else if (ruta === '/panel') contenido = <Panel perfil={perfil} />;
  else if (ruta === '/historial') contenido = <Historial />;
  else if (ruta === '/evaluacion') contenido = <Evaluacion />;
  else if (ruta === '/descuentos') contenido = <Descuentos perfil={perfil} />;
  else contenido = <Inicio perfil={perfil} />;

  // El asistente de voz acompaña en todas las pantallas de la app, menos en la de entrada.
  const conAsistente = publica || !!perfil || prueba;

  return (
    <div className={conAsistente ? 'gs con-asistente' : 'gs'}>
    <ProveedorAsistente visible={conAsistente}>
      <header className="cabecera">
        {perfil && (
          <button
            className="menu-boton"
            onClick={() => setMenu(true)}
            aria-label={t('nav.menu')}
            aria-expanded={menu}
            aria-controls="menu-lateral"
          >
            <Menu size={24} strokeWidth={2} aria-hidden="true" />
          </button>
        )}
        {/* Con sesión, el logo lleva al inicio de la app; sin sesión (la boleta pública), a la landing. */}
        <a className="marca" href={perfil || !publica ? '#/app' : '#/'}>
          <Logo clave="app" />
        </a>
        {perfil && (
          <nav className="nav-ancha">
            {SECCIONES.map((x) => (
              <a key={x.ruta} href={`#${x.ruta}`} className={ruta === x.ruta || (x.ruta === '/panel' && ruta === '/descuentos') ? 'activo' : ''}>
                {t(x.clave)}
              </a>
            ))}
            <button className="enlace" onClick={() => supabase?.auth.signOut()}>
              {t('nav.salir')}
            </button>
          </nav>
        )}
        {!publica && prueba && !perfil && (
          <nav>
            <button className="enlace" onClick={() => setPrueba(false)}>
              {t('nav.conCuenta')}
            </button>
          </nav>
        )}
        <SelectorIdioma />
      </header>
      {menuLateral}
      {!enLinea && <p className="sin-senal">{t('sinSenal')}</p>}
      <main>
        <div className="columna">
          <AvisoBorrador />
        </div>
        {contenido}
      </main>
    </ProveedorAsistente>
    </div>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ProveedorIdioma>
      <App />
    </ProveedorIdioma>
  </StrictMode>,
);
