import { lazy, Suspense } from 'react';
import App from './App';

// Het beheerscherm voor het team staat apart, zodat spelers er niets van laden.
const Beheer = lazy(() => import('./components/Beheer'));

export default function Root() {
  const opBeheer = window.location.pathname.replace(/\/+$/, '') === '/beheer';
  if (!opBeheer) return <App />;
  return (
    <Suspense fallback={null}>
      <Beheer />
    </Suspense>
  );
}
