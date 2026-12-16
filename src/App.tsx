import {
  type MouseEvent,
  useCallback,
  useEffect,
  useState,
} from "react";

import {
  BrowserRouter,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from "react-router-dom";

import AdminLayout from "./admin/AdminLayout";

import ProtectedRoute from "./admin/components/ProtectedRoute";

import AdminCalendar from "./admin/pages/AdminCalendar";
import AdminEventCreate from "./admin/pages/AdminEventCreate";
import AdminEventEdit from "./admin/pages/AdminEventEdit";
import AdminEvents from "./admin/pages/AdminEvents";
import AdminExperience from "./admin/pages/AdminExperience";
import AdminFAQ from "./admin/pages/AdminFAQ";
import AdminGallery from "./admin/pages/AdminGallery";
import AdminLogin from "./admin/pages/AdminLogin";
import AdminMainEvent from "./admin/pages/AdminMainEvent";
import AdminMessages from "./admin/pages/AdminMessages";
import AdminSettings from "./admin/pages/AdminSettings";
import AdminStorage from "./admin/pages/AdminStorage";
import AdminTickets from "./admin/pages/AdminTickets";
import Dashboard from "./admin/pages/Dashboard";

import FloatingChat from "./components/chat/FloatingChat";

import ScrollToTop from "./components/common/ScrollToTop";

import { useWebsiteSettings } from "./context/WebsiteSettingsContext";
import Footer from "./layout/Footer";
import Navbar from "./layout/Navbar";

import BirthdayFreeEntry from "./pages/BirthdayFreeEntry";
import Calendar from "./pages/Calendar";
import Contact from "./pages/Contact";
import EventDetails from "./pages/EventDetails";
import Events from "./pages/Events";
import Experience from "./pages/Experience";
import Faq from "./pages/Faq";
import Gallery from "./pages/Gallery";
import Home from "./pages/Home";
import NotFound from "./pages/NotFound";
import Tickets from "./pages/Tickets";
import Venue from "./pages/Venue";

import {
  clearAuthSession,
  getAccessToken,
  getCurrentUser,
  saveAuthenticatedUser,
} from "./services/auth.service";

/* =========================================================
   APP CONTENT
========================================================= */

function AppContent() {
  const location =
    useLocation();

  const { settings } = useWebsiteSettings();
  const [panel, setPanel] = useState<"more" | HTMLButtonElement | null>(null);
  const [pageKey, setPageKey] = useState(location.key);

  // Dismiss on history navigation as well as link clicks.
  if (pageKey !== location.key) {
    setPageKey(location.key);
    setPanel(null);
  }

  const closePanel = useCallback(() => setPanel(null), []);
  const moreOpen = panel === "more";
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
        <Navbar
          moreOpen={moreOpen}
          openMore={() => setPanel("more")}
          closeMore={closePanel}
        />
      )}

      <main inert={moreOpen}>
        <Routes>
          {/* =========================
              Public routes
          ========================= */}

          <Route
            path="/"
            element={
              <Home />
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
              <Calendar />
            }
          />

          <Route
            path="/birthday-free-entry"
            element={
              <BirthdayFreeEntry />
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
              <Tickets />
            }
          />

          <Route
            path="/experience"
            element={
              <Experience />
            }
          />

          <Route
            path="/gallery"
            element={
              <Gallery />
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
      </main>

      {!isAdminPage && (
        <Footer openChat={openChat} inert={moreOpen} />
      )}

      {!isAdminPage && openChat && (
        <FloatingChat
          hidden={moreOpen}
          trigger={panel === "more" ? null : panel}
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