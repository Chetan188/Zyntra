import React, { useState, useCallback } from 'react';
import { executeTask } from './services/gemini';
import { 
  SystemIcon, SparklesIcon, AlertTriangleIcon, BotMessageSquareIcon, 
  WorkflowIcon, DatabaseIcon, PlugIcon, SettingsIcon, UserCircleIcon 
} from './components/icons';

// In a larger application, these components would be in separate files (e.g., components/layout/Sidebar.tsx)

const Sidebar: React.FC = () => {
  const navItems = [
    { icon: BotMessageSquareIcon, label: 'Agents', active: true },
    { icon: WorkflowIcon, label: 'Workflows' },
    { icon: DatabaseIcon, label: 'Datasets' },
    { icon: PlugIcon, label: 'Integrations' },
  ];

  return (
    <aside className="w-64 flex-shrink-0 bg-neutral-900 border-r border-neutral-800 flex flex-col">
      <div className="h-16 flex items-center px-6 border-b border-neutral-800">
        <SystemIcon className="w-8 h-8 text-sky-400" />
        <h1 className="text-xl font-bold ml-3 text-neutral-100">Zyntra</h1>
      </div>
      <nav className="flex-1 px-4 py-6 space-y-2">
        {navItems.map(({ icon: Icon, label, active }) => (
          <a
            key={label}
            href="#"
            className={`flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
              active
                ? 'bg-sky-500/10 text-sky-300'
                : 'text-neutral-400 hover:bg-neutral-800/50 hover:text-neutral-200'
            }`}
          >
            <Icon className="w-5 h-5" />
            <span>{label}</span>
          </a>
        ))}
      </nav>
      <div className="px-4 py-6 border-t border-neutral-800">
          <a href="#" className="flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium text-neutral-400 hover:bg-neutral-800/50 hover:text-neutral-200">
            <SettingsIcon className="w-5 h-5" />
            <span>Settings</span>
          </a>
          <a href="#" className="mt-2 flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium text-neutral-400 hover:bg-neutral-800/50 hover:text-neutral-200">
            <UserCircleIcon className="w-5 h-5" />
            <span>Profile</span>
          </a>
      </div>
    </aside>
  );
};

const Header: React.FC = () => (
  <header className="h-16 flex-shrink-0 flex items-center justify-between px-8 border-b border-neutral-800 bg-neutral-950/70 backdrop-blur-sm">
      <h2 className="text-lg font-semibold text-neutral-100">Agent Console</h2>
      {/* Additional header content like search or user menu can go here */}
  </header>
);

const AgentConsole: React.FC = () => {
  const [task, setTask] = useState<string>('');
  const [agentResponse, setAgentResponse] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleExecuteTask = useCallback(async () => {
    if (!task.trim()) {
      setError('Please enter a task for the agent.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setAgentResponse(null);

    try {
      const response = await executeTask(task);
      setAgentResponse(response);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : 'An unknown error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, [task]);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) {
      handleExecuteTask();
    }
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto p-2">
        {/* Chat history would be rendered here in the future */}
        {isLoading && <LoadingState />}
        {error && <ErrorState message={error} />}
        {agentResponse && <AgentResponseDisplay response={agentResponse} />}
      </div>

      <div className="p-4 border-t border-neutral-800 bg-neutral-900">
        <div className="relative">
          <textarea
            value={task}
            onChange={(e) => setTask(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="e.g., Analyze this dataset and provide a summary of key findings..."
            className="w-full h-24 p-4 pr-32 bg-neutral-800 border border-neutral-700 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition duration-300 placeholder-neutral-500 resize-none font-sans text-sm"
            disabled={isLoading}
          />
          <button
            onClick={handleExecuteTask}
            disabled={isLoading}
            className="absolute bottom-3 right-3 flex items-center justify-center gap-2 bg-sky-600 hover:bg-sky-500 disabled:bg-neutral-700 disabled:cursor-not-allowed text-white font-semibold py-2 px-4 rounded-lg transition-colors duration-300"
          >
            {isLoading ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                Executing
              </>
            ) : (
              <>
                <SparklesIcon className="w-5 h-5" />
                Execute
              </>
            )}
          </button>
        </div>
        <p className="text-xs text-neutral-500 mt-2 text-center">Pro-tip: Press Ctrl+Enter or Cmd+Enter to execute.</p>
      </div>
    </div>
  );
};

const LoadingState: React.FC = () => (
    <div className="text-center p-8 text-neutral-400 animate-pulse">
        Agent is processing your request...
    </div>
);

const ErrorState: React.FC<{ message: string }> = ({ message }) => (
    <div className="flex items-start gap-4 p-4 m-4 bg-red-900/50 border border-red-700 text-red-300 rounded-lg">
        <AlertTriangleIcon className="w-5 h-5 mt-0.5 flex-shrink-0" />
        <div>
            <h3 className="font-semibold">Execution Error</h3>
            <p className="text-sm">{message}</p>
        </div>
    </div>
);

const AgentResponseDisplay: React.FC<{ response: string }> = ({ response }) => (
  <article className="p-4 m-4 bg-neutral-800/30 rounded-lg border border-neutral-800 animate-fade-in">
    <div className="flex items-center gap-3 mb-4">
      <div className="w-8 h-8 flex items-center justify-center rounded-full bg-sky-500/10">
         <BotMessageSquareIcon className="w-5 h-5 text-sky-400"/>
      </div>
      <h2 className="font-semibold text-neutral-200">Agent Response</h2>
    </div>
    <div className="prose prose-invert prose-sm max-w-none text-neutral-300 whitespace-pre-wrap font-sans leading-relaxed">
      {response}
    </div>
  </article>
);


const App: React.FC = () => {
  return (
    <div className="flex h-screen w-full bg-neutral-950">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />
        <main className="flex-1 overflow-y-auto">
          <AgentConsole />
        </main>
      </div>
    </div>
  );
};

export default App;
