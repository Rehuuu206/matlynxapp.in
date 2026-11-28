import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
import Brand from '@/components/Brand';
import AuthGreeting from './auth/AuthGreeting';
import './auth/auth-layout.css';

// Only login and registration import this layout and its form styles.
export const authLabel = 'ma-label';
export const authField = 'ma-field';
export const authPrimaryButton = 'ma-primary';
export const authGoogleButton = 'ma-google';
export const authErrorText = 'ma-error';
export const authIconButton = 'ma-password-toggle';

export const AuthDivider: React.FC<{ label?: string }> = ({ label = 'or continue with email' }) => (
  <div className="ma-divider" aria-hidden="true"><span />{label}<span /></div>
);

interface AuthLayoutProps {
  children: React.ReactNode;
  mode?: 'login' | 'register';
}

const AuthLayout: React.FC<AuthLayoutProps> = ({ children, mode = 'login' }) => (
  <div className={`ml-auth ml-auth--${mode}`}>
    <a className="ma-skip" href="#auth-main">Skip to form</a>
    <aside className="ma-visual" aria-label="Welcome to MATLYNX">
      <img className="ma-architecture" src="/landing/construction.png" alt="" />
      <div className="ma-visual-shade" />
      <header className="ma-visual-header">
        <Link to="/" aria-label="MATLYNX home" className="ma-brand">
          {mode === 'login' ? <span className="text-xl font-black tracking-tight text-white">MATLYNX</span> : <Brand tone="white" markClassName="h-8 w-9" wordmarkClassName="text-xl" />}
        </Link>
        <span className="ma-edition">MATERIALS / PEOPLE</span>
      </header>
      <AuthGreeting />
      <div className="ma-visual-footer"><p>Good materials.<br /><span>Better connections.</span></p><span className="ma-visual-note">A new way to build your next chapter.</span></div>
    </aside>
    <main className="ma-form-panel" id="auth-main">
      <header className="ma-form-header"><Link className="ma-back" to="/"><ChevronLeft size={16} aria-hidden="true" />Back to website</Link><span className="ma-account-label">YOUR MATLYNX ACCOUNT</span></header>
      <div className="ma-form-center"><div className="ma-form-content">
        <nav className="ma-tabs" aria-label="Account access"><Link to="/login" aria-current={mode === 'login' ? 'page' : undefined}>Log in</Link><Link to="/register" aria-current={mode === 'register' ? 'page' : undefined}>Create account</Link></nav>
        {children}
      </div></div>
      <footer className="ma-form-footer"><span>Materials that build. Connections that matter.</span><span>MATLYNX</span></footer>
    </main>
  </div>
);

export default AuthLayout;
