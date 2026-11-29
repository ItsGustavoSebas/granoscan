import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import type { Session } from '@supabase/supabase-js';
import { supabase } from './supabase';
import type { Perfil } from './tipos';
import Recibidor from './Recibidor';
import Panel from './Panel';
import Historial from './Historial';
import Descuentos from './Descuentos';
import BoletaPublica from './BoletaPublica';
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

  async function entrar(e: React.FormEvent) {
    e.preventDefault();
    if (!supabase) return;
    setOcupado(true);
    setError('');
    const { error } = await supabase.auth.signInWithPassword({ email: correo.trim(), password: clave });
    if (error) {
      // 400 = correo o contraseña mal. Cualquier otra cosa es un problema de configuración o de red.
      if (error.status === 400) setError('Correo o contraseña incorrectos.');
      else if (error.status === 401) setError('La app no pudo conectarse a Supabase: la clave configurada no es válida. Avisa a quien administra la app.');
      else setError('No se pudo entrar: ' + error.message + '. Revisa la conexión y vuelve a intentar.');
    }
    setOcupado(false);
  }

  return (
    <form className="columna" onSubmit={entrar}>
      <h2>Entrar</h2>
      {!supabase && <p className="aviso">Falta la clave de Supabase en el archivo .env. Solo está disponible el modo de prueba.</p>}
      {error && <p className="error">{error}</p>}
      <label>
        Correo
        <input id="correo" type="email" value={correo} onChange={(e) => setCorreo(e.target.value)} autoComplete="username" required />
      </label>
      <label>
        Contraseña
        <input id="clave" type="password" value={clave} onChange={(e) => setClave(e.target.value)} autoComplete="current-password" required />
      </label>
      <button className="boton pri" disabled={ocupado || !supabase}>
        {ocupado ? 'Entrando…' : 'Entrar'}
      </button>
      <button type="button" className="boton sec" onClick={alProbar}>
        Probar sin cuenta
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
  // #/app, #/historial, #/panel, #/descuentos y #/b/<código>. Cualquier otro hash es un ancla de la landing.
  if (!ruta.startsWith('/') || ruta === '/') return <Portada />;

  const publica = ruta.startsWith('/b/');
  let contenido: React.ReactNode;
  if (publica) contenido = <BoletaPublica codigo={ruta.slice(3)} />;
  else if (!listo) contenido = <p className="tenue columna">Cargando…</p>;
  else if (prueba && !perfil) contenido = <Recibidor perfil={null} />;
  else if (!sesion) contenido = <Entrar alProbar={() => setPrueba(true)} />;
  else if (!perfil)
    contenido = (
      <div className="columna">
        {sinPerfil && <p className="error">Tu cuenta todavía no está vinculada a un acopio. Pide que la vinculen y vuelve a entrar.</p>}
        <button className="boton sec" onClick={() => supabase?.auth.signOut()}>
          Salir
        </button>
      </div>
    );
  else if (ruta === '/panel') contenido = <Panel perfil={perfil} />;
  else if (ruta === '/historial') contenido = <Historial />;
  else if (ruta === '/descuentos') contenido = <Descuentos perfil={perfil} />;
  else contenido = <Recibidor perfil={perfil} />;

  return (
    <div className="gs">
      <header className="cabecera">
        <a className="marca" href={publica ? '#/' : '#/app'}>
          <span className="logo" />
          GranoScan
        </a>
        {!publica && perfil && (
          <nav>
            <a href="#/app" className={ruta === '/app' ? 'activo' : ''}>
              Recepción
            </a>
            <a href="#/historial" className={ruta === '/historial' ? 'activo' : ''}>
              Historial
            </a>
            <a href="#/panel" className={ruta === '/panel' || ruta === '/descuentos' ? 'activo' : ''}>
              Panel
            </a>
            <button className="enlace" onClick={() => supabase?.auth.signOut()}>
              Salir
            </button>
          </nav>
        )}
        {!publica && prueba && !perfil && (
          <nav>
            <button className="enlace" onClick={() => setPrueba(false)}>
              Entrar con cuenta
            </button>
          </nav>
        )}
      </header>
      <main>{contenido}</main>
    </div>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
