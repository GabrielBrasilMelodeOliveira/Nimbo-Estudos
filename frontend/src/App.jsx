import { usePendingCards } from "./shared/hooks/usePendingCards.js";
import StudyHub from "./pages/studyHub/StudyHub.jsx";
import QuestionCounter from "./pages/questions/components/QuestionCounter.jsx";
import AppHeader from "./shared/components/navigation/AppHeader.jsx";
import { workspaceLayout } from "./shared/theme/layout.js";
import Sidebar from "./shared/components/navigation/Sidebar.jsx";
import { useSidebarPreference } from "./shared/hooks/useSidebarPreference.js";
import { FocusTimerProvider } from "./shared/hooks/FocusTimerContext.jsx";
import FocusTimerOverlay from "./shared/components/focus/FocusTimerOverlay.jsx";
import Flashcards from "./pages/flashcards/Flashcards.jsx";
import { version as appVersion } from "../package.json";
import { Input } from "./shared/components/FormControls.jsx";
import { Box, Button } from "@mui/material";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  LayoutDashboard,
  PanelsTopLeft,
  BookOpenText,
  ListChecks,
  Timer,
  Layers,
  Repeat2,
  ClipboardCheck,
  LibraryBig,
  NotebookPen,
  Settings2,
  X,
  AlertCircle,
  CheckCircle2,
  CalendarDays,
  BarChart3,
  UsersRound,
  Search,
  ArrowRight,
} from "lucide-react";
import { api, endpoints } from "./shared/services/api.js";
import Dashboard from "./pages/dashboard/Dashboard.jsx";
import WeeklyPlanner from "./pages/weeklyPlanner/WeeklyPlanner.jsx";
import Analytics from "./pages/analytics/Analytics.jsx";
import Collection from "./pages/collection/Collection.jsx";
import PetCompanion from "./shared/components/PetCompanion.jsx";
import Edital from "./pages/edital/Edital.jsx";
import Questions from "./pages/questions/Questions.jsx";
import StudyCycle from "./pages/studyCycle/StudyCycle.jsx";
import Reviews from "./pages/reviews/Reviews.jsx";
import MockExams from "./pages/mockExams/MockExams.jsx";
import {
  useMaterialRoute,
  leaveMaterialRoute,
} from "./pages/materials/hooks/useMaterialRoute.js";
import Materials from "./pages/materials/Materials.jsx";
import ErrorNotes from "./pages/errorNotes/ErrorNotes.jsx";
import Settings from "./pages/settings/Settings.jsx";
const mainMenu = [
  {
    key: "dashboard",
    label: "Início",
    icon: LayoutDashboard,
  },
  {
    key: "weekly",
    label: "Agenda",
    icon: CalendarDays,
  },
  {
    key: "edital",
    label: "Meu edital",
    icon: BookOpenText,
  },
  {
    key: "hub",
    label: "Central de estudos",
    icon: PanelsTopLeft,
  },
  {
    key: "cycle",
    label: "Estudar",
    icon: Timer,
  },
  {
    key: "flashcards",
    label: "Flashcards",
    icon: Layers,
  },
  {
    key: "questions",
    label: "Questões",
    icon: ListChecks,
  },
];
const extraMenu = [
  {
    key: "reviews",
    label: "Revisões",
    icon: Repeat2,
  },
  {
    key: "analytics",
    label: "Desempenho",
    icon: BarChart3,
  },
  {
    key: "errors",
    label: "Caderno de erros",
    icon: NotebookPen,
  },
  {
    key: "exams",
    label: "Simulados",
    icon: ClipboardCheck,
  },
  {
    key: "materials",
    label: "Materiais",
    icon: LibraryBig,
  },
  {
    key: "collection",
    label: "Meu Nimbo",
    icon: UsersRound,
  },
  {
    key: "settings",
    label: "Configurações",
    icon: Settings2,
  },
];
const labels = {
  dashboard: "Hoje",
  weekly: "Agenda",
  edital: "Meu edital",
  hub: "Central de estudos",
  cycle: "Estudar",
  flashcards: "Flashcards",
  questions: "Questões",
  materials: "Materiais",
  analytics: "Desempenho",
  reviews: "Revisões",
  exams: "Simulados",
  errors: "Caderno de erros",
  collection: "Meu Nimbo",
  settings: "Configurações",
};
const initial = {
  disciplines: [],
  topics: [],
  questions: [],
  "study-sessions": [],
  reviews: [],
  "mock-exams": [],
  materials: [],
  "error-notes": [],
  agenda: [],
  "study-plan": [],
  "agenda/goals": [],
  "edital/imports": [],
  plan: {
    name: "Concurso de TI",
    weeklyGoalMinutes: 900,
    weeklyGoalTopics: 5,
  },
  dashboard: {},
  pet: null,
  analytics: {
    disciplines: [],
    topics: [],
    recommendations: [],
  },
};
export default function App({ account, onLogout }) {
  const { collapsed, toggleCollapsed } = useSidebarPreference();
  const [data, setData] = useState(initial),
    [section, setPage] = useState("dashboard"),
    [focusMaterialId, setFocusMaterialId] = useState(""),
    [focusTopicId, setFocusTopicId] = useState(""),
    [focusDisciplineId, setFocusDisciplineId] = useState(""),
    [loading, setLoading] = useState(true),
    [error, setError] = useState(""),
    [toast, setToast] = useState(null),
    [working, setWorking] = useState(false),
    [mobileNav, setMobileNav] = useState(false),
    [more, setMore] = useState(false),
    [quickOpen, setQuickOpen] = useState(false),
    [quickSearch, setQuickSearch] = useState("");
  const { inLibrary, materialId } = useMaterialRoute();
  const page = inLibrary ? "materials" : section;
  const [pendingCards, refreshCards] = usePendingCards(
    loading ? "" : page,
    data["error-notes"],
  );
  const [studyOptions, setStudyOptions] = useState({});
  const refreshVersion = React.useRef(0);
  const refresh = useCallback(async (first = false) => {
    const version = ++refreshVersion.current;
    try {
      const results = await Promise.all(endpoints.map((p) => api(p)));
      if (version !== refreshVersion.current) return;
      const next = Object.fromEntries(endpoints.map((p, i) => [p, results[i]]));
      setData((current) => ({
        ...next,
        pet:
          Date.parse(current.pet?.serverTime) > Date.parse(next.pet?.serverTime)
            ? current.pet
            : next.pet,
      }));
      setError("");
    } catch (e) {
      if (version === refreshVersion.current) setError(e.message);
    } finally {
      if (first) setLoading(false);
    }
  }, []);
  const updatePet = useCallback((pet) => {
    setData((current) =>
      current.pet?.id === pet.id &&
      !(Date.parse(current.pet?.serverTime) > Date.parse(pet.serverTime))
        ? { ...current, pet }
        : current,
    );
  }, []);
  useEffect(() => {
    refresh(true);
  }, [refresh]);
  useEffect(() => {
    const onFocus = () => refresh();
    window.addEventListener("focus", onFocus);
    const timer = setInterval(() => refresh(), 90000);
    return () => {
      window.removeEventListener("focus", onFocus);
      clearInterval(timer);
    };
  }, [refresh]);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3900);
    return () => clearTimeout(t);
  }, [toast]);
  useEffect(() => {
    const onShortcut = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setQuickOpen((x) => !x);
      } else if (e.key === "Escape") {
        setQuickOpen(false);
        setMobileNav(false);
      }
    };
    window.addEventListener("keydown", onShortcut);
    return () => window.removeEventListener("keydown", onShortcut);
  }, []);
  const action = async (
    path,
    method = "POST",
    payload = undefined,
    message = "Salvo com sucesso!",
  ) => {
    if (working) return false;
    try {
      setWorking(true);
      const result = await api(path, method, payload);
      await refresh();
      setToast({
        message: typeof message === "function" ? message(result) : message,
        success: true,
      });
      return true;
    } catch (e) {
      if (e.status === 409) await refresh();
      setToast({
        message: e.message,
        success: false,
      });
      return false;
    } finally {
      setWorking(false);
    }
  };
  const navigate = (key, options = {}) => {
    setFocusDisciplineId(
      options?.disciplineId != null ? String(options.disciplineId) : "",
    );
    setStudyOptions(
      key === "hub"
        ? { panel: options.panel, studyKind: options.studyKind }
        : {},
    );
    setFocusMaterialId(
      key === "hub" ? String(options?.materialId ?? materialId ?? "") : "",
    );
    const readerTopic =
      key === "hub" && materialId
        ? data.materials.find((m) => String(m.id) === materialId)?.topic?.id
        : null;
    setFocusTopicId(String(options?.topicId ?? readerTopic ?? ""));
    if (extraMenu.some((item) => item.key === key)) setMore(true);
    setPage(key);
    if (inLibrary) leaveMaterialRoute();
    setQuickOpen(false);
    setMobileNav(false);
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };
  const views = {
    dashboard: Dashboard,
    weekly: WeeklyPlanner,
    edital: Edital,
    hub: StudyHub,
    cycle: StudyCycle,
    flashcards: Flashcards,
    questions: Questions,
    materials: Materials,
    analytics: Analytics,
    reviews: Reviews,
    exams: MockExams,
    errors: ErrorNotes,
    collection: Collection,
    settings: Settings,
  };
  const Screen = views[page],
    pending = data.dashboard?.dueReviews || 0;
  const allMenu = [...mainMenu, ...extraMenu];
  const quickResults = useMemo(
    () =>
      allMenu.filter((item) =>
        item.label
          .toLocaleLowerCase("pt-BR")
          .includes(quickSearch.trim().toLocaleLowerCase("pt-BR")),
      ),
    [quickSearch],
  );
  return (
    <FocusTimerProvider data={data} action={action} working={working}>
      <Box
        className="app-shell nimbo-theme ux-v54"
        sx={workspaceLayout(collapsed)}
      >
        {!materialId && (
          <Sidebar
            mainMenu={mainMenu}
            extraMenu={extraMenu}
            page={page}
            navigate={navigate}
            pending={pending}
            version={appVersion}
            collapsed={collapsed}
            onToggleCollapsed={toggleCollapsed}
            mobileOpen={mobileNav}
            onMobileClose={() => setMobileNav(false)}
            more={more}
            onToggleMore={() => setMore((current) => !current)}
          />
        )}
        <Box
          sx={{
            minWidth: 0,
            flex: 1,
            ml: materialId ? 0 : "var(--sidebar-width)",
          }}
        >
          {!materialId && (
            <AppHeader
              title={labels[page]}
              planName={data.plan?.name}
              account={account}
              onLogout={onLogout}
              onOpenMenu={() => setMobileNav(true)}
              onOpenSearch={() => {
                setQuickSearch("");
                setQuickOpen(true);
              }}
            />
          )}
          <Box
            component="main"
            id="conteudo"
            className={
              materialId ? "reading-workspace" : "responsive-workspace"
            }
            sx={
              materialId
                ? { minWidth: 0, width: "100%" }
                : {
                    width: "100%",
                    minWidth: 0,
                    p: { xs: 1.5, sm: 2.5, lg: 3 },
                    pb:
                      page === "hub"
                        ? 2
                        : "calc(170px + env(safe-area-inset-bottom))",
                    containerType: "inline-size",
                    containerName: "workspace",
                  }
            }
          >
            {error && (
              <div className="api-error" role="alert">
                <AlertCircle size={20} />
                <div>
                  <strong>Não foi possível carregar seus dados.</strong>
                  <p>{error}</p>
                </div>
                <Button
                  type="button"
                  className="btn btn-subtle"
                  onClick={() => refresh(true)}
                >
                  Tentar novamente
                </Button>
              </div>
            )}
            {!materialId && page !== "hub" && (
              <div className="page-header">
                <h1>{labels[page]}</h1>
              </div>
            )}
            {loading ? (
              <div className="skeleton-layout">
                <div />
                <div />
                <div />
              </div>
            ) : (
              <Screen
                studyOptions={studyOptions}
                pendingCards={pendingCards}
                refreshCards={refreshCards}
                data={data}
                action={action}
                working={working}
                navigate={navigate}
                focusMaterialId={focusMaterialId}
                focusTopicId={focusTopicId}
                focusDisciplineId={focusDisciplineId}
              />
            )}
          </Box>
        </Box>
        {/* Keep one care session mounted across all routes, including the reader. */}
        {!loading && (
          <PetCompanion
            reserveBottom={page === "hub" || materialId ? 72 : 0}
            pet={data.pet}
            data={data}
            onPetUpdate={updatePet}
            navigate={navigate}
            action={action}
            working={working}
          />
        )}
        {!loading && page !== "hub" && (
          <QuestionCounter
            date={data["daily-progress"]?.date}
            focusTopicId={
              materialId
                ? data.materials.find((m) => String(m.id) === materialId)?.topic
                    ?.id
                : focusTopicId
            }
            key={account?.id}
            topics={data.topics}
            action={action}
            working={working}
          />
        )}
        {quickOpen && (
          <div
            className="ux-command-backdrop"
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) setQuickOpen(false);
            }}
            role="presentation"
          >
            <div
              className="ux-command-dialog"
              role="dialog"
              aria-modal="true"
              aria-label="Ir para uma página"
            >
              <div className="ux-command-input">
                <Search size={20} />
                <Input
                  autoFocus
                  type="search"
                  aria-label="Buscar página"
                  placeholder="Qual página você quer abrir?"
                  value={quickSearch}
                  onChange={(e) => setQuickSearch(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && quickResults[0])
                      navigate(quickResults[0].key);
                  }}
                />
                <Button
                  type="button"
                  className="icon-button"
                  onClick={() => setQuickOpen(false)}
                  aria-label="Fechar"
                >
                  <X size={19} />
                </Button>
              </div>
              <div className="ux-command-results">
                {quickResults.length ? (
                  quickResults.map((item) => (
                    <Button
                      type="button"
                      key={item.key}
                      onClick={() => navigate(item.key)}
                    >
                      <item.icon size={19} />
                      <span>{item.label}</span>
                      <ArrowRight size={16} />
                    </Button>
                  ))
                ) : (
                  <p>Nenhuma página encontrada.</p>
                )}
              </div>
              <div className="ux-command-hint">
                Enter para abrir o primeiro resultado · Esc para fechar
              </div>
            </div>
          </div>
        )}
        {toast && (
          <div
            className={`toast ${page === "hub" || materialId ? "toast-study" : ""} ${toast.success ? "toast-ok" : "toast-error"}`}
            role="status"
          >
            {toast.success ? (
              <CheckCircle2 size={18} />
            ) : (
              <AlertCircle size={18} />
            )}
            <span>{toast.message}</span>
            <Button
              type="button"
              aria-label="Fechar aviso"
              onClick={() => setToast(null)}
            >
              <X size={16} />
            </Button>
          </div>
        )}
        <FocusTimerOverlay
          page={page}
          navigate={navigate}
          working={working}
          action={action}
        />
      </Box>
    </FocusTimerProvider>
  );
}
