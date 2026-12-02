import { lazy, Suspense, type ReactNode } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth, homeFor, type Role } from './lib/auth';
import { AppShell } from './components/Shell';
import { Spinner, EmptyState, Button } from './components/ui';
import { ShieldAlert, Compass } from 'lucide-react';
import Landing from './pages/Landing';
import Login from './pages/Login';

// Heavy pages load on demand so the first screen stays light on low-end phones
const Home = lazy(() => import('./pages/Home'));
const Library = lazy(() => import('./pages/Library'));
const ResourceDetail = lazy(() => import('./pages/ResourceDetail'));
const Reader = lazy(() => import('./pages/Reader'));
const Knowledge = lazy(() => import('./pages/Knowledge'));
const PostDetail = lazy(() => import('./pages/PostDetail'));
const NewPost = lazy(() => import('./pages/NewPost'));
const Reading = lazy(() => import('./pages/Reading'));
const Quizzes = lazy(() => import('./pages/Quizzes'));
const QuizPlay = lazy(() => import('./pages/QuizPlay'));
const Bookmarks = lazy(() => import('./pages/Bookmarks'));
const Learning = lazy(() => import('./pages/Learning'));
const Search = lazy(() => import('./pages/Search'));
const TeacherDashboard = lazy(() => import('./pages/TeacherDashboard'));
const ManageResources = lazy(() => import('./pages/ManageResources'));
const ManageQuizzes = lazy(() => import('./pages/ManageQuizzes'));
const Moderation = lazy(() => import('./pages/Moderation'));
const Students = lazy(() => import('./pages/Students'));
const SchoolDashboard = lazy(() => import('./pages/SchoolDashboard'));
const People = lazy(() => import('./pages/People'));
const SchoolInfo = lazy(() => import('./pages/SchoolInfo'));
const PlatformDashboard = lazy(() => import('./pages/PlatformDashboard'));
const Schools = lazy(() => import('./pages/Schools'));
const PlatformContent = lazy(() => import('./pages/PlatformContent'));

function Guard({ roles, children }: { roles?: Role[]; children: ReactNode }) {
  const { user, loading } = useAuth();
  const loc = useLocation();
  const { t } = useTranslation();
  if (loading) return <Spinner />;
  if (!user) return <Navigate to="/login" state={{ from: loc.pathname + loc.search }} replace />;
  if (roles && !roles.includes(user.role)) {
    return <EmptyState icon={ShieldAlert} title={t('errors.forbiddenTitle')} text={t('errors.forbiddenText')} action={<Button to={homeFor(user.role)}>{t('nav.home')}</Button>} />;
  }
  return <>{children}</>;
}

const STAFF: Role[] = ['teacher', 'school_admin', 'platform_admin'];

function NotFound() {
  const { t } = useTranslation();
  return <div className="min-h-[60vh] grid place-items-center"><EmptyState icon={Compass} title={t('errors.notFoundTitle')} text={t('errors.notFoundText')} action={<Button to="/">{t('errors.goHome')}</Button>} /></div>;
}

export default function App() {
  const { user, loading } = useAuth();
  if (loading) return <div className="min-h-screen grid place-items-center"><Spinner /></div>;
  return (
    <Suspense fallback={<Spinner />}>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={user ? <Navigate to={homeFor(user.role)} replace /> : <Login />} />
        <Route path="/read/:id" element={<Guard><Reader /></Guard>} />
        <Route element={user ? <AppShell /> : <Navigate to="/login" replace />}>
          <Route path="/home" element={<Guard roles={['student']}><Home /></Guard>} />
          <Route path="/library" element={<Guard><Library /></Guard>} />
          <Route path="/library/:id" element={<Guard><ResourceDetail /></Guard>} />
          <Route path="/knowledge" element={<Guard><Knowledge /></Guard>} />
          <Route path="/knowledge/new" element={<Guard><NewPost /></Guard>} />
          <Route path="/knowledge/:id" element={<Guard><PostDetail /></Guard>} />
          <Route path="/reading" element={<Guard><Reading /></Guard>} />
          <Route path="/quizzes" element={<Guard><Quizzes /></Guard>} />
          <Route path="/quizzes/:id" element={<Guard><QuizPlay /></Guard>} />
          <Route path="/bookmarks" element={<Guard><Bookmarks /></Guard>} />
          <Route path="/learning" element={<Guard><Learning /></Guard>} />
          <Route path="/search" element={<Guard><Search /></Guard>} />

          <Route path="/teacher" element={<Guard roles={['teacher']}><TeacherDashboard /></Guard>} />
          <Route path="/teacher/students" element={<Guard roles={['teacher']}><Students /></Guard>} />
          <Route path="/manage/resources" element={<Guard roles={STAFF}><ManageResources /></Guard>} />
          <Route path="/manage/quizzes" element={<Guard roles={['teacher', 'school_admin']}><ManageQuizzes /></Guard>} />
          <Route path="/manage/moderation" element={<Guard roles={STAFF}><Moderation /></Guard>} />

          <Route path="/school" element={<Guard roles={['school_admin']}><SchoolDashboard /></Guard>} />
          <Route path="/school/people" element={<Guard roles={['school_admin']}><People /></Guard>} />
          <Route path="/school/info" element={<Guard roles={['school_admin']}><SchoolInfo /></Guard>} />

          <Route path="/platform" element={<Guard roles={['platform_admin']}><PlatformDashboard /></Guard>} />
          <Route path="/platform/schools" element={<Guard roles={['platform_admin']}><Schools /></Guard>} />
          <Route path="/platform/content" element={<Guard roles={['platform_admin']}><PlatformContent /></Guard>} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  );
}
