import { Suspense, lazy, useEffect, useState } from 'react';
import {
  createContext,
  deleteMemory,
  fetchWorkspaceState,
  mergeContexts,
  processChatMessage,
  resetWorkspace,
  runBenchmarkEvaluation,
  submitCorrection,
  switchUserProfile,
  updateContext,
  updateMemory,
  updateSettings,
} from './lib/api';
import { ContextStatus, WorkspaceState } from './types/contextguard';
import { ConsoleShell, ConsoleTab } from './components/ConsoleShell';
import { WorkspaceView } from './components/WorkspaceView';

const LandingView = lazy(() => import('./components/LandingView').then((m) => ({ default: m.LandingView })));
const DashboardView = lazy(() => import('./components/DashboardView').then((m) => ({ default: m.DashboardView })));
const MemoryExplorerView = lazy(() =>
  import('./components/MemoryExplorerView').then((m) => ({ default: m.MemoryExplorerView }))
);
const NetworkVisualiserView = lazy(() =>
  import('./components/NetworkVisualiserView').then((m) => ({ default: m.NetworkVisualiserView }))
);
const ActivityMonitorView = lazy(() =>
  import('./components/ActivityMonitorView').then((m) => ({ default: m.ActivityMonitorView }))
);
const AnalyticsEvalView = lazy(() =>
  import('./components/AnalyticsEvalView').then((m) => ({ default: m.AnalyticsEvalView }))
);
const SettingsDocsView = lazy(() =>
  import('./components/SettingsDocsView').then((m) => ({ default: m.SettingsDocsView }))
);

export default function App() {
  const [state, setState] = useState<WorkspaceState | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [inConsole, setInConsole] = useState(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('landing') === '1') return false;
    }
    return true;
  });

  const [activeTab, setActiveTab] = useState<ConsoleTab>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const v = params.get('view') as ConsoleTab | null;
      if (v) return v;
    }
    return 'workspace';
  });

  const [demoStepIndex, setDemoStepIndex] = useState(0);
  const [demoRunNonce, setDemoRunNonce] = useState(0);

  const loadInitialState = () => {
    setLoading(true);
    setError(null);
    return fetchWorkspaceState()
      .then((data) => {
        setState(data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : 'Failed to load ContextGuard state.');
        setLoading(false);
      });
  };

  useEffect(() => {
    let active = true;
    fetchWorkspaceState()
      .then((data) => {
        if (active) {
          setState(data);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : 'Failed to load ContextGuard state.');
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f4f6f5] text-stone-600 text-sm">
        Initializing ContextGuard AI middleware...
      </div>
    );
  }

  if (error || !state) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f4f6f5] p-6">
        <div className="max-w-md rounded-xl border border-rose-200 bg-white p-6 text-center">
          <h1 className="font-display text-lg font-semibold text-[#0f1e1c]">
            Unable to Connect to ContextGuard Server
          </h1>
          <p className="mt-2 text-xs text-rose-700">{error || 'Unknown error'}</p>
          <button
            type="button"
            onClick={() => void loadInitialState()}
            className="mt-4 rounded-lg bg-teal-700 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-800 cursor-pointer"
          >
            Retry Connection
          </button>
        </div>
      </div>
    );
  }

  if (!inConsole) {
    return (
      <Suspense
        fallback={
          <div className="min-h-screen flex items-center justify-center bg-[#f4f6f5] text-stone-600 text-sm">
            Loading ContextGuard AI...
          </div>
        }
      >
        <LandingView
          onOpenConsole={(tab = 'workspace') => {
            setActiveTab(tab);
            setInConsole(true);
          }}
        />
      </Suspense>
    );
  }

  return (
    <ConsoleShell
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      onBackToLanding={() => setInConsole(false)}
      onTriggerDemo={() => {
        setActiveTab('workspace');
        setDemoRunNonce((n) => n + 1);
      }}
      currentUser={state.currentUser}
      availableUsers={state.availableUsers}
      onSwitchUser={async (userId) => {
        const next = await switchUserProfile(userId);
        setState(next);
      }}
    >
      <Suspense
        fallback={
          <div className="py-12 text-center text-xs text-stone-500">
            Loading module...
          </div>
        }
      >
        {activeTab === 'dashboard' && (
          <DashboardView state={state} onNavigate={setActiveTab} />
        )}

        {activeTab === 'workspace' && (
          <WorkspaceView
            state={state}
            demoStepIndex={demoStepIndex}
            demoRunNonce={demoRunNonce}
            onAdvanceDemoStep={setDemoStepIndex}
            onSendMessage={async (message, compareBaseline) => {
              const res = await processChatMessage(message, compareBaseline);
              setState(res.state);
            }}
            onCreateContext={async (payload) => {
              const next = await createContext(payload);
              setState(next);
            }}
            onActivateContext={async (id) => {
              const next = await updateContext(id, { activate: true, status: ContextStatus.ACTIVE });
              setState(next);
            }}
            onRenameContext={async (id, name) => {
              const next = await updateContext(id, { name });
              setState(next);
            }}
            onCheckpointContext={async (id, label) => {
              const next = await updateContext(id, { createCheckpointLabel: label });
              setState(next);
            }}
            onMergeContexts={async (sourceId, targetId) => {
              const next = await mergeContexts(sourceId, targetId);
              setState(next);
            }}
            onSubmitCorrection={async (payload) => {
              const next = await submitCorrection(payload);
              setState(next);
            }}
          />
        )}

        {activeTab === 'memory' && (
          <MemoryExplorerView
            state={state}
            onUpdateMemory={async (id, payload) => {
              const next = await updateMemory(id, payload);
              setState(next);
            }}
            onDeleteMemory={async (id) => {
              const next = await deleteMemory(id);
              setState(next);
            }}
          />
        )}

        {activeTab === 'network' && (
          <NetworkVisualiserView
            state={state}
            onActivateContext={async (id) => {
              const next = await updateContext(id, { activate: true, status: ContextStatus.ACTIVE });
              setState(next);
              setActiveTab('workspace');
            }}
          />
        )}

        {activeTab === 'activity' && <ActivityMonitorView state={state} />}

        {activeTab === 'analytics' && (
          <AnalyticsEvalView
            state={state}
            onRunEvaluation={async () => {
              const next = await runBenchmarkEvaluation();
              setState(next);
            }}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsDocsView
            state={state}
            onUpdateSettings={async (updates) => {
              const next = await updateSettings(updates);
              setState(next);
            }}
            onResetWorkspace={async () => {
              const next = await resetWorkspace();
              setState(next);
              setDemoStepIndex(0);
            }}
          />
        )}
      </Suspense>
    </ConsoleShell>
  );
}
