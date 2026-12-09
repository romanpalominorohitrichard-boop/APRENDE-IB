import React, { useState, useEffect } from 'react';
import {
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  RefreshCw,
  LogOut,
  ShieldCheck,
  BookOpen,
  Gamepad2,
  WifiOff,
  GraduationCap,
  School,
  X,
  ExternalLink,
} from 'lucide-react';
import {
  User as FirebaseUser,
  AuthProvider,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  sendEmailVerification,
  sendPasswordResetEmail,
  updateProfile,
  signOut,
} from 'firebase/auth';
import {
  auth,
  googleProvider,
  facebookProvider,
  microsoftProvider,
  githubProvider,
  firebaseProjectId,
} from '../../firebase';
import { StudentGrade } from '../../types';
import { savePendingRegistrationMeta } from '../../utils/storage';
import { syncLeaderboardToServer } from '../../utils/firestoreSync';
import { OfflineIndicator } from '../pwa/OfflineIndicator';
import { EducationalBackground } from '../common/EducationalBackground';

interface AuthGateProps {
  currentUser: FirebaseUser | null;
  onVerified: () => Promise<void> | void;
}

type AuthTab = 'login' | 'register' | 'reset';

const AVATARS = [
  { id: 'condor', label: 'Cóndor', emoji: '🦅' },
  { id: 'puma', label: 'Puma', emoji: '🐆' },
  { id: 'colibri', label: 'Colibrí', emoji: '🦜' },
  { id: 'alpaca', label: 'Alpaca', emoji: '🦙' },
  { id: 'amauta', label: 'Amauta', emoji: '🎓' },
  { id: 'chaski', label: 'Chaski', emoji: '🏃' },
];

const GRADES: StudentGrade[] = [
  '3° COAR',
  '4° COAR',
  '5° COAR',
  '1° Secundaria',
  '2° Secundaria',
  '3° Secundaria',
  '4° Secundaria',
  '5° Secundaria',
];

function mapFirebaseError(err: unknown): { message: string; consoleProviderLink?: boolean } {
  const code = (err as { code?: string })?.code || '';
  switch (code) {
    case 'auth/email-already-in-use':
      return { message: 'Este correo electrónico ya está registrado. Intenta iniciar sesión o recuperar tu contraseña.' };
    case 'auth/invalid-email':
      return { message: 'El formato del correo electrónico no es válido.' };
    case 'auth/weak-password':
      return { message: 'La contraseña debe tener al menos 6 caracteres.' };
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return { message: 'Correo electrónico o contraseña incorrectos. Verifica tus credenciales.' };
    case 'auth/too-many-requests':
      return { message: 'Demasiados intentos consecutivos. Espera un momento antes de volver a intentarlo.' };
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return { message: 'Se cerró la ventana de autenticación antes de completar el acceso.' };
    case 'auth/popup-blocked':
      return { message: 'El navegador bloqueó la ventana emergente. Permite ventanas emergentes para continuar.' };
    case 'auth/account-exists-with-different-credential':
      return { message: 'Ya existe una cuenta registrada con ese correo mediante otro proveedor. Inicia sesión con ese método.' };
    case 'auth/operation-not-allowed':
    case 'auth/configuration-not-found':
      return {
        message:
          'Este método de acceso aún no está habilitado en la consola de Firebase. Actívalo en Authentication → Sign-in method (o usa Continuar con Google, que ya está activo).',
        consoleProviderLink: true,
      };
    case 'auth/unauthorized-domain':
      return {
        message:
          'Este dominio no está autorizado aún en Firebase Authentication. Agrégalo en Authorized domains en Firebase Console.',
        consoleProviderLink: true,
      };
    case 'auth/network-request-failed':
      return { message: 'Sin conexión a internet para validar credenciales en este momento.' };
    default:
      return {
        message:
          err instanceof Error && err.message
            ? err.message
            : 'No se pudo completar la autenticación. Inténtalo nuevamente.',
      };
  }
}

export const AuthGate: React.FC<AuthGateProps> = ({ currentUser, onVerified }) => {
  const [tab, setTab] = useState<AuthTab>('login');
  const [heroImgError, setHeroImgError] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showConsoleLink, setShowConsoleLink] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Login & Reset state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);

  // Register state
  const [fullName, setFullName] = useState('');
  const [nickname, setNickname] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [school, setSchool] = useState('COAR Apurímac');
  const [grade, setGrade] = useState<StudentGrade>('4° COAR');
  const [avatar, setAvatar] = useState('condor');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [showTermsModal, setShowTermsModal] = useState(false);

  // Verification screen state
  const [resendCooldown, setResendCooldown] = useState(0);
  const [checkingVerify, setCheckingVerify] = useState(false);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const t = setTimeout(() => setResendCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [resendCooldown]);

  const clearFeedback = () => {
    setErrorMsg(null);
    setSuccessMsg(null);
    setShowConsoleLink(false);
  };

  // --- Email / Password Login ---
  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    clearFeedback();
    setLoading(true);
    try {
      const cred = await signInWithEmailAndPassword(auth, loginEmail.trim(), loginPassword);
      if (cred.user.emailVerified) {
        await onVerified();
      } else {
        syncLeaderboardToServer(cred.user, {
          nickname: cred.user.displayName || cred.user.email?.split('@')[0] || 'Explorador COAR',
          fullName: cred.user.displayName || undefined,
        }).catch(() => {});
        setSuccessMsg('Sesión iniciada. Por favor valida tu correo electrónico para entrar a la plataforma.');
      }
    } catch (err) {
      const mapped = mapFirebaseError(err);
      setErrorMsg(mapped.message);
      setShowConsoleLink(Boolean(mapped.consoleProviderLink));
    } finally {
      setLoading(false);
    }
  };

  // --- Email / Password Registration ---
  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    clearFeedback();

    if (fullName.trim().length < 2) {
      setErrorMsg('Ingresa tu nombre completo (mínimo 2 caracteres).');
      return;
    }
    if (nickname.trim().length < 2) {
      setErrorMsg('Ingresa un apodo de explorador (mínimo 2 caracteres).');
      return;
    }
    if (regPassword.length < 6) {
      setErrorMsg('La contraseña debe tener al menos 6 caracteres.');
      return;
    }
    if (regPassword !== regConfirmPassword) {
      setErrorMsg('Las contraseñas no coinciden.');
      return;
    }
    if (!acceptedTerms) {
      setErrorMsg('Debes aceptar los términos de uso educativo para crear tu cuenta.');
      return;
    }

    setLoading(true);
    try {
      const cred = await createUserWithEmailAndPassword(auth, regEmail.trim(), regPassword);
      const cleanNickname = nickname.trim().slice(0, 30);
      await updateProfile(cred.user, { displayName: cleanNickname });

      savePendingRegistrationMeta(cred.user.uid, {
        fullName: fullName.trim().slice(0, 80),
        nickname: cleanNickname,
        school: school.trim().slice(0, 80) || 'COAR Apurímac',
        grade,
        avatar,
      });

      syncLeaderboardToServer(cred.user, {
        fullName: fullName.trim().slice(0, 80),
        nickname: cleanNickname,
        school: school.trim().slice(0, 80) || 'COAR Apurímac',
        grade,
        avatar,
        points: 0,
        gamesPlayed: 0,
        streak: 1,
        level: 1,
        badgesCount: 0,
      }).catch(() => {});

      await sendEmailVerification(cred.user);
      setResendCooldown(60);
      setSuccessMsg('Cuenta creada. Hemos enviado un enlace de validación a tu correo electrónico.');
    } catch (err) {
      const mapped = mapFirebaseError(err);
      setErrorMsg(mapped.message);
      setShowConsoleLink(Boolean(mapped.consoleProviderLink));
    } finally {
      setLoading(false);
    }
  };

  // --- Password Reset ---
  const handlePasswordReset = async (e: React.FormEvent) => {
    e.preventDefault();
    clearFeedback();
    if (!loginEmail.trim()) {
      setErrorMsg('Ingresa tu correo electrónico para enviarte el enlace de recuperación.');
      return;
    }
    setLoading(true);
    try {
      await sendPasswordResetEmail(auth, loginEmail.trim());
      setSuccessMsg('Listo: revisa tu bandeja de entrada (o carpeta de spam) para restablecer tu contraseña.');
    } catch (err) {
      const mapped = mapFirebaseError(err);
      setErrorMsg(mapped.message);
      setShowConsoleLink(Boolean(mapped.consoleProviderLink));
    } finally {
      setLoading(false);
    }
  };

  // --- Social / OAuth Popup Login ---
  const handleSocialLogin = async (provider: AuthProvider) => {
    clearFeedback();
    setLoading(true);
    try {
      const cred = await signInWithPopup(auth, provider);
      if (cred.user.emailVerified) {
        await onVerified();
      } else {
        syncLeaderboardToServer(cred.user, {
          nickname: cred.user.displayName || cred.user.email?.split('@')[0] || 'Explorador COAR',
          fullName: cred.user.displayName || undefined,
        }).catch(() => {});
        // Send verification email if social provider did not auto-verify email
        try {
          await sendEmailVerification(cred.user);
          setResendCooldown(60);
        } catch {
          // Ignore if provider has no email attached
        }
        setSuccessMsg('Para proteger tu cuenta, valida tu correo electrónico antes de entrar.');
      }
    } catch (err) {
      const mapped = mapFirebaseError(err);
      setErrorMsg(mapped.message);
      setShowConsoleLink(Boolean(mapped.consoleProviderLink));
    } finally {
      setLoading(false);
    }
  };

  // --- Email Verification Gate Handlers ---
  const handleCheckVerification = async () => {
    if (!auth.currentUser) return;
    clearFeedback();
    setCheckingVerify(true);
    try {
      await auth.currentUser.reload();
      await auth.currentUser.getIdToken(true);
      if (auth.currentUser.emailVerified) {
        await onVerified();
      } else {
        setErrorMsg('Tu correo aún aparece como no verificado. Haz clic en el enlace que enviamos a tu bandeja o carpeta de spam y vuelve a intentarlo.');
      }
    } catch (err) {
      const mapped = mapFirebaseError(err);
      setErrorMsg(mapped.message);
    } finally {
      setCheckingVerify(false);
    }
  };

  const handleResendVerification = async () => {
    if (!auth.currentUser || resendCooldown > 0) return;
    clearFeedback();
    setLoading(true);
    try {
      await sendEmailVerification(auth.currentUser);
      setResendCooldown(60);
      setSuccessMsg('Hemos reenviado el correo de validación. Revisa tu bandeja principal y spam.');
    } catch (err) {
      const mapped = mapFirebaseError(err);
      setErrorMsg(mapped.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSignOutFromVerify = async () => {
    clearFeedback();
    await signOut(auth);
  };

  const firebaseProvidersUrl = `https://console.firebase.google.com/project/${firebaseProjectId}/authentication/providers`;

  // ============================================================================
  // VIEW A: ACCOUNT VALIDATION GATE (Authenticated, waiting for emailVerified)
  // ============================================================================
  if (currentUser && !currentUser.emailVerified) {
    return (
      <div className="relative min-h-screen bg-[#EEF6EA] flex flex-col justify-between p-4 sm:p-8 overflow-x-hidden">
        <EducationalBackground />
        <div className="relative z-10 max-w-5xl w-full mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#063D35] flex items-center justify-center text-[#8FE16B]">
              <GraduationCap className="w-5 h-5" />
            </div>
            <span className="font-extrabold text-base text-[#063D35] tracking-tight">YACHAY OFFLINE</span>
          </div>
          <OfflineIndicator />
        </div>

        <main className="relative z-10 max-w-lg w-full mx-auto my-8 bg-white/92 backdrop-blur-md rounded-3xl border border-[#DCE8D8] shadow-xl p-6 sm:p-8 space-y-6">
          <div className="text-center space-y-3">
            <div className="w-16 h-16 rounded-2xl bg-[#EEF6EA] border border-[#DCE8D8] text-[#063D35] flex items-center justify-center mx-auto">
              <ShieldCheck className="w-8 h-8 text-[#063D35]" />
            </div>
            <h1 className="text-2xl font-extrabold text-[#063D35] tracking-tight">
              Valida tu Cuenta para Ingresar
            </h1>
            <p className="text-sm text-[#75817A] leading-relaxed">
              Para proteger tu progreso académico y acceder a los juegos educativos, confirma tu dirección de correo:
            </p>
            <div className="inline-block px-4 py-1.5 rounded-xl bg-[#EEF6EA] border border-[#DCE8D8] text-sm font-bold text-[#063D35]">
              {currentUser.email || 'Correo registrado'}
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-[#EEF6EA]/70 border border-[#DCE8D8] space-y-2.5 text-xs text-[#192522]">
            <div className="flex items-start gap-2.5">
              <span className="w-5 h-5 rounded-full bg-[#063D35] text-white font-bold flex items-center justify-center shrink-0 text-[11px]">1</span>
              <p>Revisa tu bandeja de entrada o la carpeta de <strong>Spam / Correo no deseado</strong>.</p>
            </div>
            <div className="flex items-start gap-2.5">
              <span className="w-5 h-5 rounded-full bg-[#063D35] text-white font-bold flex items-center justify-center shrink-0 text-[11px]">2</span>
              <p>Abre el mensaje de verificación y haz clic en el enlace de activación.</p>
            </div>
            <div className="flex items-start gap-2.5">
              <span className="w-5 h-5 rounded-full bg-[#063D35] text-white font-bold flex items-center justify-center shrink-0 text-[11px]">3</span>
              <p>Regresa aquí y presiona el botón <strong>"Ya validé mi correo · Entrar"</strong>.</p>
            </div>
          </div>

          {errorMsg && (
            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
              <span>{successMsg}</span>
            </div>
          )}

          <div className="space-y-3">
            <button
              onClick={handleCheckVerification}
              disabled={checkingVerify}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl bg-[#063D35] hover:bg-[#0A4D43] text-white font-bold text-sm shadow-md transition-all disabled:opacity-60"
            >
              {checkingVerify ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <CheckCircle2 className="w-4 h-4 text-[#8FE16B]" />
              )}
              <span>{checkingVerify ? 'Verificando estado...' : 'Ya validé mi correo · Entrar ahora'}</span>
            </button>

            <button
              onClick={handleResendVerification}
              disabled={loading || resendCooldown > 0}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-2xl bg-white border border-[#DCE8D8] hover:bg-[#EEF6EA] text-[#063D35] font-semibold text-xs transition-all disabled:opacity-50"
            >
              <Mail className="w-4 h-4" />
              <span>
                {resendCooldown > 0
                  ? `Reenviar correo disponible en ${resendCooldown}s`
                  : 'Reenviar correo de validación'}
              </span>
            </button>

            <button
              onClick={handleSignOutFromVerify}
              className="w-full flex items-center justify-center gap-1.5 py-2 text-xs font-medium text-[#75817A] hover:text-rose-600 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Usar otro correo o iniciar sesión con Google</span>
            </button>
          </div>
        </main>

        <footer className="relative z-10 text-center text-xs text-[#75817A]">
          YACHAY OFFLINE · Iniciativa Educativa COAR Apurímac
        </footer>
      </div>
    );
  }

  // ============================================================================
  // VIEW B: LOGIN / REGISTER / PASSWORD RESET SCREEN
  // ============================================================================
  return (
    <div className="relative min-h-screen bg-[#EEF6EA] flex flex-col justify-between p-4 sm:p-6 lg:p-8 overflow-x-hidden">
      <EducationalBackground />

      {/* Top Minimal Header */}
      <div className="relative z-10 max-w-6xl w-full mx-auto flex items-center justify-between gap-4 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#063D35] flex items-center justify-center text-[#8FE16B] shadow-xs">
            <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
            </svg>
          </div>
          <div>
            <span className="font-extrabold text-base tracking-tight text-[#063D35] block leading-none">
              YACHAY OFFLINE
            </span>
            <span className="text-[11px] font-semibold text-[#75817A]">
              Plataforma de Juegos Educativos · COAR Apurímac
            </span>
          </div>
        </div>

        <OfflineIndicator />
      </div>

      {/* Main Split Container */}
      <main className="relative z-10 max-w-6xl w-full mx-auto my-auto grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch py-2">
        {/* Left Brand & Educational Showcase */}
        <section className="relative lg:col-span-5 bg-[#063D35] text-white rounded-3xl overflow-hidden flex flex-col justify-between shadow-xl border border-[#063D35]/20">
          {/* Translucent educational SVG motif inside showcase panel */}
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-6 -right-6 w-52 h-52 text-[#8FE16B] opacity-[0.07]"
            viewBox="0 0 180 180"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
          >
            <ellipse cx="90" cy="90" rx="68" ry="26" transform="rotate(25 90 90)" />
            <ellipse cx="90" cy="90" rx="68" ry="26" transform="rotate(-35 90 90)" />
            <ellipse cx="90" cy="90" rx="68" ry="26" transform="rotate(85 90 90)" />
            <circle cx="90" cy="90" r="8" fill="currentColor" />
          </svg>

          <div className="relative h-48 sm:h-56 lg:h-60 overflow-hidden bg-[#063D35]">
            {!heroImgError ? (
              <img
                src="/images/hero-yachay-banner.jpg"
                alt="Estudiantes de secundaria en Apurímac"
                referrerPolicy="no-referrer"
                onError={() => setHeroImgError(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#063D35] via-[#0B5347] to-[#042A24] p-6">
                <svg viewBox="0 0 240 140" className="w-full max-w-[220px] opacity-85" aria-hidden="true">
                  <circle cx="120" cy="70" r="46" stroke="#8FE16B" strokeOpacity="0.45" strokeWidth="2" fill="#8FE16B" fillOpacity="0.1" />
                  <path d="M90 85 L120 42 L150 85 Z" stroke="#8FE16B" strokeWidth="2.5" fill="none" />
                  <circle cx="120" cy="70" r="8" fill="#8FE16B" />
                </svg>
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-[#063D35] via-[#063D35]/40 to-transparent" />
          </div>

          <div className="relative z-10 p-6 sm:p-8 flex-1 flex flex-col justify-between space-y-6">
            <div className="space-y-3">
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight text-white [text-wrap:balance]">
                Aprende jugando, supera tus límites.
              </h1>
              <p className="text-sm text-[#DCE8D8] leading-relaxed">
                Inicia sesión o crea tu cuenta de explorador para guardar tus puntajes, desbloquear insignias y competir en el ranking estudiantil.
              </p>
            </div>

            <div className="space-y-3 pt-2 border-t border-white/10 text-xs text-[#DCE8D8]">
              <div className="flex items-start gap-3">
                <div className="w-7 h-7 rounded-lg bg-white/10 flex items-center justify-center shrink-0 text-[#8FE16B]">
                  <Gamepad2 className="w-4 h-4" />
                </div>
                <div>
                  <strong className="text-white block">11 Juegos Interactivos del IB</strong>
                  <span>Duelo IB, Casos y Debate, Laboratorio IB, Math Challenge, Quiz Master, Sopa de Letras B1–C2 y más.</span>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-7 h-7 rounded-lg bg-white/10 flex items-center justify-center shrink-0 text-[#8FE16B]">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div>
                  <strong className="text-white block">Cuenta Validada y Progreso en la Nube</strong>
                  <span>Tus puntos, niveles y logros se sincronizan automáticamente entre dispositivos.</span>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-7 h-7 rounded-lg bg-white/10 flex items-center justify-center shrink-0 text-[#8FE16B]">
                  <WifiOff className="w-4 h-4" />
                </div>
                <div>
                  <strong className="text-white block">Soporte Sin Conexión (PWA)</strong>
                  <span>Una vez validada tu cuenta, podrás seguir practicando incluso sin acceso a internet.</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Right Auth Card */}
        <section className="lg:col-span-7 bg-white/92 backdrop-blur-md rounded-3xl border border-[#DCE8D8] shadow-xl p-6 sm:p-8 flex flex-col justify-between">
          <div className="space-y-5">
            {/* Mode Switcher */}
            {tab !== 'reset' ? (
              <div className="flex items-center p-1 bg-[#EEF6EA] rounded-2xl border border-[#DCE8D8]">
                <button
                  type="button"
                  onClick={() => {
                    setTab('login');
                    clearFeedback();
                  }}
                  className={`flex-1 py-2.5 text-xs sm:text-sm font-bold rounded-xl transition-all ${
                    tab === 'login'
                      ? 'bg-[#063D35] text-white shadow-xs'
                      : 'text-[#75817A] hover:text-[#063D35]'
                  }`}
                >
                  Iniciar Sesión
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTab('register');
                    clearFeedback();
                  }}
                  className={`flex-1 py-2.5 text-xs sm:text-sm font-bold rounded-xl transition-all ${
                    tab === 'register'
                      ? 'bg-[#063D35] text-white shadow-xs'
                      : 'text-[#75817A] hover:text-[#063D35]'
                  }`}
                >
                  Crear Cuenta Nueva
                </button>
              </div>
            ) : (
              <div className="flex items-center justify-between pb-2 border-b border-[#EEF6EA]">
                <h2 className="text-lg font-extrabold text-[#063D35]">Recuperar Contraseña</h2>
                <button
                  type="button"
                  onClick={() => {
                    setTab('login');
                    clearFeedback();
                  }}
                  className="text-xs font-semibold text-[#063D35] hover:underline"
                >
                  Volver a Iniciar Sesión
                </button>
              </div>
            )}

            {/* Alerts */}
            {errorMsg && (
              <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-900 space-y-2 animate-fadeIn">
                <div className="flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
                  <span className="leading-relaxed">{errorMsg}</span>
                </div>
                {showConsoleLink && (
                  <a
                    href={firebaseProvidersUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 font-bold text-rose-700 hover:underline pl-6"
                  >
                    <span>Configurar proveedores en Firebase Console</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            )}

            {successMsg && (
              <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-950 flex items-start gap-2 animate-fadeIn">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
                <span className="leading-relaxed">{successMsg}</span>
              </div>
            )}

            {/* FORM 1: LOGIN */}
            {tab === 'login' && (
              <form onSubmit={handleEmailLogin} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-[#063D35] block">
                    Correo electrónico
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-[#75817A] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      placeholder="tu.correo@ejemplo.com"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#DCE8D8] text-sm text-[#192522] focus:outline-hidden focus:border-[#8FE16B] focus:ring-2 focus:ring-[#8FE16B]/30"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-[#063D35] block">Contraseña</label>
                    <button
                      type="button"
                      onClick={() => {
                        setTab('reset');
                        clearFeedback();
                      }}
                      className="text-xs font-semibold text-[#063D35] hover:underline"
                    >
                      ¿Olvidaste tu contraseña?
                    </button>
                  </div>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-[#75817A] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type={showLoginPassword ? 'text' : 'password'}
                      required
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="Ingresa tu contraseña"
                      className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-[#DCE8D8] text-sm text-[#192522] focus:outline-hidden focus:border-[#8FE16B] focus:ring-2 focus:ring-[#8FE16B]/30"
                    />
                    <button
                      type="button"
                      onClick={() => setShowLoginPassword(!showLoginPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#75817A] hover:text-[#063D35]"
                      tabIndex={-1}
                    >
                      {showLoginPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl bg-[#063D35] hover:bg-[#0A4D43] text-white font-bold text-sm shadow-md transition-all active:scale-99 disabled:opacity-60"
                >
                  <span>{loading ? 'Ingresando...' : 'Iniciar Sesión'}</span>
                  <ArrowRight className="w-4 h-4 text-[#8FE16B]" />
                </button>
              </form>
            )}

            {/* FORM 2: REGISTER */}
            {tab === 'register' && (
              <form onSubmit={handleRegister} className="space-y-4">
                <div className="rounded-2xl bg-gradient-to-r from-[#EEF6EA] via-[#F5FAF2] to-[#FFFFFF] border border-[#DCE8D8] px-4 py-3 flex flex-col-reverse sm:flex-row items-center justify-between gap-3">
                  <div className="space-y-1 text-center sm:text-left">
                    <span className="inline-block text-[10px] font-extrabold uppercase tracking-wider text-[#063D35] bg-[#8FE16B]/35 px-2.5 py-0.5 rounded-full">
                      Registro Estudiantil
                    </span>
                    <h3 className="text-sm sm:text-base font-extrabold text-[#063D35] leading-snug">
                      ¡Únete a la comunidad Yachay!
                    </h3>
                    <p className="text-[11px] sm:text-xs text-[#75817A] leading-relaxed max-w-xs">
                      Crea tu perfil para sumar puntos reales, escalar en el ranking y desbloquear insignias IB.
                    </p>
                  </div>
                  <img
                    src="/images/register-illustration.png"
                    alt="Estudiantes leyendo y aprendiendo en Yachay Offline"
                    referrerPolicy="no-referrer"
                    className="w-36 sm:w-44 h-auto object-contain shrink-0 drop-shadow-xs select-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-[#063D35] block">Nombre completo</label>
                    <div className="relative">
                      <User className="w-4 h-4 text-[#75817A] absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        required
                        maxLength={80}
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Ej: Lucía Quispe"
                        className="w-full pl-9 pr-3 py-2 rounded-xl border border-[#DCE8D8] text-sm text-[#192522] focus:outline-hidden focus:border-[#8FE16B] focus:ring-2 focus:ring-[#8FE16B]/30"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-[#063D35] block">Apodo de explorador</label>
                    <input
                      type="text"
                      required
                      maxLength={30}
                      value={nickname}
                      onChange={(e) => setNickname(e.target.value)}
                      placeholder="Ej: Kusi_Apurimac"
                      className="w-full px-3.5 py-2 rounded-xl border border-[#DCE8D8] text-sm text-[#192522] focus:outline-hidden focus:border-[#8FE16B] focus:ring-2 focus:ring-[#8FE16B]/30"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-[#063D35] block">Correo electrónico</label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-[#75817A] absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="email"
                        required
                        maxLength={120}
                        value={regEmail}
                        onChange={(e) => setRegEmail(e.target.value)}
                        placeholder="estudiante@correo.com"
                        className="w-full pl-9 pr-3 py-2 rounded-xl border border-[#DCE8D8] text-sm text-[#192522] focus:outline-hidden focus:border-[#8FE16B] focus:ring-2 focus:ring-[#8FE16B]/30"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-[#063D35] block">Institución / Sede</label>
                    <div className="relative">
                      <School className="w-4 h-4 text-[#75817A] absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        required
                        maxLength={80}
                        value={school}
                        onChange={(e) => setSchool(e.target.value)}
                        placeholder="COAR Apurímac"
                        className="w-full pl-9 pr-3 py-2 rounded-xl border border-[#DCE8D8] text-sm text-[#192522] focus:outline-hidden focus:border-[#8FE16B] focus:ring-2 focus:ring-[#8FE16B]/30"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-[#063D35] block">Grado académico</label>
                    <select
                      value={grade}
                      onChange={(e) => setGrade(e.target.value as StudentGrade)}
                      className="w-full px-3.5 py-2 rounded-xl border border-[#DCE8D8] bg-white text-sm text-[#192522] focus:outline-hidden focus:border-[#8FE16B]"
                    >
                      {GRADES.map((g) => (
                        <option key={g} value={g}>
                          {g}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-[#063D35] block">Avatar inicial</label>
                    <div className="grid grid-cols-6 gap-1">
                      {AVATARS.map((av) => (
                        <button
                          key={av.id}
                          type="button"
                          onClick={() => setAvatar(av.id)}
                          title={av.label}
                          className={`py-1.5 rounded-lg border text-lg flex items-center justify-center transition-all ${
                            avatar === av.id
                              ? 'bg-[#EEF6EA] border-[#063D35] ring-2 ring-[#063D35]/30'
                              : 'bg-white border-[#DCE8D8] hover:border-[#8FE16B]'
                          }`}
                        >
                          {av.emoji}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-[#063D35] block">Contraseña (mín. 6)</label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-[#75817A] absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type={showRegPassword ? 'text' : 'password'}
                        required
                        minLength={6}
                        value={regPassword}
                        onChange={(e) => setRegPassword(e.target.value)}
                        placeholder="Mínimo 6 caracteres"
                        className="w-full pl-9 pr-9 py-2 rounded-xl border border-[#DCE8D8] text-sm text-[#192522] focus:outline-hidden focus:border-[#8FE16B]"
                      />
                      <button
                        type="button"
                        onClick={() => setShowRegPassword(!showRegPassword)}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#75817A]"
                        tabIndex={-1}
                      >
                        {showRegPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-[#063D35] block">Confirmar contraseña</label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-[#75817A] absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type={showRegPassword ? 'text' : 'password'}
                        required
                        minLength={6}
                        value={regConfirmPassword}
                        onChange={(e) => setRegConfirmPassword(e.target.value)}
                        placeholder="Repite tu contraseña"
                        className="w-full pl-9 pr-3 py-2 rounded-xl border border-[#DCE8D8] text-sm text-[#192522] focus:outline-hidden focus:border-[#8FE16B]"
                      />
                    </div>
                  </div>
                </div>

                <label className="flex items-start gap-2.5 text-xs text-[#75817A] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={acceptedTerms}
                    onChange={(e) => setAcceptedTerms(e.target.checked)}
                    className="mt-0.5 rounded border-[#DCE8D8] accent-[#063D35]"
                  />
                  <span>
                    Acepto las{' '}
                    <button
                      type="button"
                      onClick={() => setShowTermsModal(true)}
                      className="text-[#063D35] font-bold hover:underline"
                    >
                      normas de uso educativo y privacidad
                    </button>{' '}
                    de YACHAY OFFLINE.
                  </span>
                </label>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl bg-[#063D35] hover:bg-[#0A4D43] text-white font-bold text-sm shadow-md transition-all active:scale-99 disabled:opacity-60"
                >
                  <span>{loading ? 'Creando cuenta...' : 'Crear Cuenta y Validar Correo'}</span>
                  <ArrowRight className="w-4 h-4 text-[#8FE16B]" />
                </button>
              </form>
            )}

            {/* FORM 3: PASSWORD RESET */}
            {tab === 'reset' && (
              <form onSubmit={handlePasswordReset} className="space-y-4">
                <p className="text-xs text-[#75817A] leading-relaxed">
                  Ingresa el correo electrónico con el que te registraste y te enviaremos un enlace seguro para restablecer tu contraseña.
                </p>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-[#063D35] block">Correo electrónico</label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-[#75817A] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      placeholder="tu.correo@ejemplo.com"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#DCE8D8] text-sm text-[#192522] focus:outline-hidden focus:border-[#8FE16B]"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 rounded-2xl bg-[#063D35] hover:bg-[#0A4D43] text-white font-bold text-sm shadow-md transition-all disabled:opacity-60"
                >
                  {loading ? 'Enviando enlace...' : 'Enviar Enlace de Recuperación'}
                </button>
              </form>
            )}

            {/* SOCIAL / EXTERNAL PROVIDERS */}
            {tab !== 'reset' && (
              <div className="space-y-3 pt-2">
                <div className="relative flex items-center justify-center">
                  <div className="border-t border-[#EEF6EA] w-full" />
                  <span className="bg-white px-3 text-[11px] font-semibold text-[#75817A] whitespace-nowrap">
                    O continúa rápidamente con
                  </span>
                  <div className="border-t border-[#EEF6EA] w-full" />
                </div>

                {/* Primary Google Button */}
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => handleSocialLogin(googleProvider)}
                  className="w-full flex items-center justify-center gap-3 py-2.5 px-4 rounded-xl bg-white border border-[#DCE8D8] hover:border-[#063D35]/40 hover:bg-[#EEF6EA]/50 text-[#192522] font-bold text-sm shadow-2xs transition-all disabled:opacity-60"
                >
                  <svg className="w-5 h-5" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z" />
                    <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z" />
                    <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z" />
                    <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z" />
                  </svg>
                  <span>Continuar con Google</span>
                </button>

                {/* Facebook, Microsoft, GitHub Row */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => handleSocialLogin(facebookProvider)}
                    className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-[#1877F2] hover:bg-[#166FE5] text-white font-semibold text-xs shadow-2xs transition-all disabled:opacity-60"
                  >
                    <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                    </svg>
                    <span>Facebook</span>
                  </button>

                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => handleSocialLogin(microsoftProvider)}
                    className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-white border border-[#DCE8D8] hover:bg-[#EEF6EA]/60 text-[#192522] font-semibold text-xs shadow-2xs transition-all disabled:opacity-60"
                  >
                    <svg className="w-4 h-4" viewBox="0 0 23 23">
                      <path fill="#f35325" d="M1 1h10v10H1z" />
                      <path fill="#81bc06" d="M12 1h10v10H12z" />
                      <path fill="#05a6f0" d="M1 12h10v10H1z" />
                      <path fill="#ffba08" d="M12 12h10v10H12z" />
                    </svg>
                    <span>Microsoft</span>
                  </button>

                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => handleSocialLogin(githubProvider)}
                    className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-[#24292F] hover:bg-[#1B1F23] text-white font-semibold text-xs shadow-2xs transition-all disabled:opacity-60"
                  >
                    <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                      <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
                    </svg>
                    <span>GitHub</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="pt-5 mt-5 border-t border-[#EEF6EA] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#75817A]">
            <span className="flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5 text-[#063D35]" />
              <span>Acceso seguro para estudiantes de secundaria</span>
            </span>
            <button
              type="button"
              onClick={() => setShowTermsModal(true)}
              className="text-[#063D35] font-semibold hover:underline"
            >
              Normas de privacidad
            </button>
          </div>
        </section>
      </main>

      <footer className="relative z-10 text-center text-xs text-[#75817A] pt-4">
        YACHAY OFFLINE · COAR Apurímac, Perú
      </footer>

      {/* Terms & Privacy Modal */}
      {showTermsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-fadeIn">
          <div className="w-full max-w-md bg-white rounded-3xl border border-[#DCE8D8] p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-[#EEF6EA]">
              <h3 className="text-base font-bold text-[#063D35]">Normas de Uso y Privacidad</h3>
              <button
                type="button"
                onClick={() => setShowTermsModal(false)}
                className="p-1 rounded-lg text-[#75817A] hover:bg-[#EEF6EA]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2.5 text-xs text-[#192522] leading-relaxed">
              <p>
                <strong>1. Uso exclusivamente educativo:</strong> YACHAY OFFLINE es una plataforma académica pensada para reforzar áreas curriculares de secundaria en el COAR Apurímac y otras instituciones.
              </p>
              <p>
                <strong>2. Protección de datos personales:</strong> Tu correo electrónico y nombre completo permanecen privados bajo reglas de seguridad estrictas; en la tabla de posiciones solo se muestra tu apodo, grado, institución, avatar y puntaje.
              </p>
              <p>
                <strong>3. Validación obligatoria:</strong> Todas las cuentas deben verificar su correo electrónico antes de acceder al panel de juegos y registrar puntajes.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowTermsModal(false)}
              className="w-full py-2.5 rounded-xl bg-[#063D35] text-white text-xs font-bold hover:bg-[#0A4D43]"
            >
              Entendido
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
