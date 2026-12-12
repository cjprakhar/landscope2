import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, EyeOff, ShieldCheck, Trees, Wind } from 'lucide-react';
import { Logo } from '../common/ui';
import { FALLBACK_IMAGE, localityImage } from '../../utils/localityImages';

/** Split layout used by Login and Register: form on the left, photograph on the right (desktop). */
export default function AuthShell({ title, subtitle, children, footer, photo = 'indiranagar' }) {
  const img = localityImage(photo);
  return (
    <div className="grid min-h-screen bg-canvas lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      <div className="flex flex-col px-5 py-6 sm:px-10 sm:py-8">
        <Link to="/" className="w-fit" aria-label="LandScope home"><Logo /></Link>
        <div className="mx-auto flex w-full max-w-[420px] flex-1 flex-col justify-center py-10 animate-fade-up">
          <h1 className="display text-[40px] sm:text-5xl">{title}</h1>
          <p className="mt-3 text-[17px] text-muted">{subtitle}</p>
          <div className="mt-8">{children}</div>
          {footer && <div className="mt-8 border-t border-line pt-6 text-center text-sm text-muted">{footer}</div>}
        </div>
      </div>

      <div className="relative hidden overflow-hidden bg-forest-deep lg:block">
        <img
          src={img.src}
          srcSet={img.srcSet}
          sizes="50vw"
          alt={img.alt || ''}
          onError={(e) => { e.currentTarget.src = FALLBACK_IMAGE; e.currentTarget.removeAttribute('srcset'); }}
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-forest-deep via-forest-deep/45 to-forest-deep/10" />
        <div className="relative flex h-full flex-col justify-end p-12 xl:p-16">
          <p className="eyebrow !text-gold-light">Neighbourhood intelligence</p>
          <h2 className="display mt-4 max-w-lg text-5xl !text-white">Know the neighbourhood before you move in.</h2>
          <ul className="mt-8 flex flex-wrap gap-2">
            {[[Wind, 'Air quality'], [ShieldCheck, 'Transparent scores'], [Trees, 'Green spaces']].map(([Icon, t]) => (
              <li key={t} className="flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-2 text-sm text-white ring-1 ring-white/20 backdrop-blur-sm">
                <Icon className="h-4 w-4 text-gold-light" /> {t}
              </li>
            ))}
          </ul>
          {img.credit && (
            <p className="mt-8 text-[11px] text-white/60">
              Photo: {img.credit.author} · {img.credit.license}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

/** Password input with a show/hide toggle. Extra props go to the <input>. */
export function PasswordInput({ id, invalid, className = '', ...rest }) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <input id={id} type={show ? 'text' : 'password'} className={`input pr-11 ${className}`} aria-invalid={invalid} {...rest} />
      <button
        type="button"
        onClick={() => setShow((s) => !s)}
        className="absolute right-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-muted transition-colors hover:bg-canvas hover:text-ink"
        aria-label={show ? 'Hide password' : 'Show password'}
        aria-controls={id}
      >
        {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
      </button>
    </div>
  );
}
