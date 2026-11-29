import { StrictMode, useEffect, useState } from 'react';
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

function useRuta() {
  const [ruta, setRuta] = useState(location.hash.replace(/^#/, '') || '/');
  useEffect(() => {
    const f = () => setRuta(location.hash.replace(/^#/, '') || '/');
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
  if (!ruta.startsWith('/') || ruta === '/') return <Portada />;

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
        <a className="marca" href={publica ? '#/' : '#/app'}>
          <span className="logo" />
          GranoScan
        </a>
        {!publica && perfil && (
          <nav>
            <a href="#/app" className={ruta === '/app' ? 'activo' : ''}>
              {t('nav.inicio')}
            </a>
            <a href="#/recepcion" className={ruta === '/recepcion' ? 'activo' : ''}>
              {t('nav.recepcion')}
            </a>
            <a href="#/historial" className={ruta === '/historial' ? 'activo' : ''}>
              {t('nav.historial')}
            </a>
            <a href="#/panel" className={ruta === '/panel' || ruta === '/descuentos' ? 'activo' : ''}>
              {t('nav.panel')}
            </a>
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
      </header>
      {!enLinea && <p className="sin-senal">{t('sinSenal')}</p>}
      <div className="franja-idioma">
        <SelectorIdioma />
      </div>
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
