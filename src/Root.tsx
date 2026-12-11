import { lazy, Suspense } from 'react';
import App from './App';

// Het beheerscherm voor het team staat apart, zodat spelers er niets van laden.
const Beheer = lazy(() => import('./components/Beheer'));
const Privacy = lazy(() => import('./components/Privacy'));

export default function Root() {
  const pad = window.location.pathname.replace(/\/+$/, '');
  const Pagina = pad === '/beheer' ? Beheer : pad === '/privacy' ? Privacy : null;
  if (!Pagina) return <App />;
  return (
    <Suspense fallback={null}>
      <Pagina />
    </Suspense>
  );
}
