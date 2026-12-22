import TicketRedirect from "./components/events/TicketRedirect";
import { useMainEventTickets } from "./hooks/useMainEventTickets";
import {
  type MouseEvent,
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useState,
  useRef,
} from "react";

import {
  BrowserRouter,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from "react-router-dom";

import { getGallery } from "./services/public.service";
import ProtectedRoute from "./admin/components/ProtectedRoute";

import FloatingChat from "./components/chat/FloatingChat";

import ScrollToTop from "./components/common/ScrollToTop";

import { useWebsiteSettings } from "./context/WebsiteSettingsContext";
import Footer from "./layout/Footer";
import Navbar from "./layout/Navbar";

import NotFound from "./pages/NotFound";

import {
  clearAuthSession,
  getAccessToken,
  getCurrentUser,
  saveAuthenticatedUser,
} from "./services/auth.service";

import RouteBoundary from "./components/common/RouteBoundary";

const AdminLayout = lazy(() => import("./admin/AdminLayout"));
const AdminCalendar = lazy(() => import("./admin/pages/AdminCalendar"));
const AdminEventCreate = lazy(() => import("./admin/pages/AdminEventCreate"));
const AdminEventEdit = lazy(() => import("./admin/pages/AdminEventEdit"));
const AdminEvents = lazy(() => import("./admin/pages/AdminEvents"));
const AdminExperience = lazy(() => import("./admin/pages/AdminExperience"));
const AdminFAQ = lazy(() => import("./admin/pages/AdminFAQ"));
const AdminGallery = lazy(() => import("./admin/pages/AdminGallery"));
const AdminLogin = lazy(() => import("./admin/pages/AdminLogin"));
const AdminMainEvent = lazy(() => import("./admin/pages/AdminMainEvent"));
const AdminMessages = lazy(() => import("./admin/pages/AdminMessages"));
const AdminSettings = lazy(() => import("./admin/pages/AdminSettings"));
const AdminStorage = lazy(() => import("./admin/pages/AdminStorage"));
const AdminTickets = lazy(() => import("./admin/pages/AdminTickets"));
const Dashboard = lazy(() => import("./admin/pages/Dashboard"));
const BirthdayFreeEntry = lazy(() => import("./pages/BirthdayFreeEntry"));
const Calendar = lazy(() => import("./pages/Calendar"));
const Contact = lazy(() => import("./pages/Contact"));
const EventDetails = lazy(() => import("./pages/EventDetails"));
const Events = lazy(() => import("./pages/Events"));
const Experience = lazy(() => import("./pages/Experience"));
const Faq = lazy(() => import("./pages/Faq"));
const Home = lazy(() => import("./pages/Home"));
const Gallery = lazy(() => import("./pages/Gallery"));

// Commit the route shell while its chunk is pending. Share the initial
// request only within this visit, including StrictMode effect replays.
function GalleryRoute() {
  const pending = useRef<ReturnType<typeof getGallery> | null>(null);
  const initialGallery = useCallback(() => pending.current ??= getGallery(), []);
  useEffect(() => {
    void initialGallery().catch(() => {
      // Gallery presents the error and retries with a fresh request.
    });
  }, [initialGallery]);

  return (
    <Suspense fallback={<RouteLoading />}>
      <Gallery initialGallery={initialGallery} />
    </Suspense>
  );
}

function RouteLoading() {
  return <div className="route-status" role="status">Loading page...</div>;
}

const Venue = lazy(() => import("./pages/Venue"));

/* =========================================================
   APP CONTENT
========================================================= */

function AppContent() {
  const location =
    useLocation();

  const { settings, isLoading: settingsLoading } = useWebsiteSettings();
  const [panel, setPanel] = useState<HTMLButtonElement | null>(null);
  const [pageKey, setPageKey] = useState(location.key);

  // Dismiss on history navigation as well as link clicks.
  if (pageKey !== location.key) {
    setPageKey(location.key);
    setPanel(null);
  }

  const closePanel = useCallback(() => setPanel(null), []);
  const openChat = settings?.assistantEnabled
    ? (event: MouseEvent<HTMLButtonElement>) => setPanel(event.currentTarget)
    : undefined;

  const navigate =
    useNavigate();

  const [
    isSessionChecking,
    setIsSessionChecking,
  ] = useState(
    Boolean(
      getAccessToken(),
    ),
  );

  const isAdminPage =
    location.pathname.startsWith(
      "/admin",
    );

  const mainEvent = useMainEventTickets(
    !isAdminPage,
    settings?.ticketsPageEnabled !== false,
    settings?.eventsPageEnabled !== false,
  );

  /* =========================================================
     RESTORE ADMIN SESSION
  ========================================================= */

  useEffect(() => {
    const accessToken =
      getAccessToken();

    if (!accessToken) {
      setIsSessionChecking(
        false,
      );

      return;
    }

    let isCancelled =
      false;

    async function restoreSession(): Promise<void> {
      try {
        const currentUser =
          await getCurrentUser();

        if (isCancelled) {
          return;
        }

        saveAuthenticatedUser(
          currentUser,
        );
      } catch {
        if (isCancelled) {
          return;
        }

        clearAuthSession();

        if (
          location.pathname.startsWith(
            "/admin",
          ) &&
          location.pathname !==
            "/admin/login"
        ) {
          navigate(
            "/admin/login",
            {
              replace: true,

              state: {
                from:
                  location.pathname,
              },
            },
          );
        }
      } finally {
        if (!isCancelled) {
          setIsSessionChecking(
            false,
          );
        }
      }
    }

    void restoreSession();

    return () => {
      isCancelled =
        true;
    };
  }, [
    location.pathname,
    navigate,
  ]);

  /* =========================================================
     ADMIN SESSION LOADING
  ========================================================= */

  if (
    isSessionChecking &&
    isAdminPage
  ) {
    return (
      <div className="admin-session-loading">
        Verifying your session...
      </div>
    );
  }

  /* =========================================================
     APPLICATION
  ========================================================= */

  return (
    <>
      {!isAdminPage && (
        <Navbar mainEvent={mainEvent} />
      )}

      <main>
        <RouteBoundary key={isAdminPage ? "admin" : location.pathname}>
          <Suspense fallback={<RouteLoading />}>
            <Routes>
          {/* =========================
              Public routes
          ========================= */}

          <Route
            path="/"
            element={
              <Home mainEvent={mainEvent} />
            }
          />

          <Route
            path="/events"
            element={
              <Events />
            }
          />

          <Route
            path="/calendar"
            element={
              <Calendar ticketsUrl={mainEvent.ticketsUrl} />
            }
          />

          <Route
            path="/birthday-free-entry"
            element={
              <BirthdayFreeEntry tickets={mainEvent} />
            }
          />

          <Route
            path="/events/:slug"
            element={
              <EventDetails />
            }
          />

          <Route
            path="/tickets"
            element={
              <TicketRedirect mainEvent={mainEvent} settingsLoading={settingsLoading} />
            }
          />

          <Route
            path="/experience"
            element={
              <Experience ticketsUrl={mainEvent.ticketsUrl} />
            }
          />

          <Route
            path="/gallery"
            element={
              <GalleryRoute />
            }
          />

          <Route
            path="/venue"
            element={
              <Venue openChat={openChat} />
            }
          />

          <Route
            path="/faq"
            element={
              <Faq />
            }
          />

          <Route
            path="/contact"
            element={
              <Contact />
            }
          />

          {!isAdminPage && <Route path="*" element={<NotFound />} />}

          {/* =========================
              Admin login
          ========================= */}

          <Route
            path="/admin/login"
            element={
              <AdminLogin />
            }
          />

          {/* =========================
              Protected admin routes
          ========================= */}

          <Route
            path="/admin"
            element={
              <ProtectedRoute>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route
              index
              element={
                <Dashboard />
              }
            />

            <Route
              path="events"
              element={
                <AdminEvents />
              }
            />

            <Route
              path="events/new"
              element={
                <AdminEventCreate />
              }
            />

            <Route
              path="events/:id/edit"
              element={
                <AdminEventEdit />
              }
            />

            {/* =========================
                Main homepage event
            ========================= */}

            <Route
              path="main-event"
              element={
                <AdminMainEvent />
              }
            />

            <Route
              path="calendar"
              element={
                <AdminCalendar />
              }
            />

            <Route
              path="tickets"
              element={
                <AdminTickets />
              }
            />

            <Route
              path="gallery"
              element={
                <AdminGallery />
              }
            />

            <Route path="storage" element={<AdminStorage />} />

            <Route
              path="experience"
              element={
                <AdminExperience />
              }
            />

            <Route
              path="messages"
              element={
                <AdminMessages />
              }
            />

            <Route
              path="messages/:messageId"
              element={
                <AdminMessages />
              }
            />

            <Route
              path="faq"
              element={
                <AdminFAQ />
              }
            />

            <Route
              path="settings"
              element={
                <AdminSettings />
              }
            />
          </Route>
            </Routes>
          </Suspense>
        </RouteBoundary>
      </main>

      {!isAdminPage && (
        <Footer openChat={openChat} ticketsUrl={mainEvent.ticketsUrl} />
      )}

      {!isAdminPage && openChat && (
        <FloatingChat
          ticketFallback={mainEvent.fallback}
          ticketsUrl={mainEvent.ticketsUrl}
          trigger={panel}
          openChat={openChat}
          closePanel={closePanel}
        />
      )}
    </>
  );
}

/* =========================================================
   ROOT APP
========================================================= */

function App() {
  return (
    <BrowserRouter>
      {/*
       * Every time the pathname changes,
       * reset the browser to the top.
       */}
      <ScrollToTop />

      <AppContent />
    </BrowserRouter>
  );
}

export default App;