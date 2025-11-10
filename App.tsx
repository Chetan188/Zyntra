
import React, { useState, useCallback } from 'react';
import { executeTask } from './services/gemini';
import { SystemIcon, SparklesIcon, AlertTriangleIcon } from './components/icons';

const App: React.FC = () => {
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
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col items-center p-4 sm:p-6 md:p-8">
      <div className="w-full max-w-4xl mx-auto">
        <Header />
        <main className="mt-8">
          <div className="bg-slate-800/50 p-6 rounded-2xl shadow-lg border border-slate-700">
            <h2 className="text-xl font-semibold text-sky-300 mb-4">Agent Task Prompt</h2>
            <p className="text-slate-400 mb-4 text-sm">Describe the objective for the Zyntra agent to execute.</p>
            <textarea
              value={task}
              onChange={(e) => setTask(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="e.g., Write a python script to fetch data from an API and save it to a CSV file."
              className="w-full h-32 p-4 bg-slate-900 border border-slate-600 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition duration-300 placeholder-slate-500 resize-none font-mono text-sm"
              disabled={isLoading}
            />
            <button
              onClick={handleExecuteTask}
              disabled={isLoading}
              className="mt-4 w-full flex items-center justify-center gap-2 bg-sky-600 hover:bg-sky-500 disabled:bg-slate-700 disabled:cursor-not-allowed text-white font-bold py-3 px-4 rounded-lg transition-all duration-300 transform hover:scale-105 active:scale-100 disabled:scale-100 shadow-lg shadow-sky-900/50"
            >
              {isLoading ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  Executing...
                </>
              ) : (
                <>
                  <SparklesIcon className="w-5 h-5" />
                  Execute Task
                </>
              )}
            </button>
             <p className="text-xs text-slate-500 mt-2 text-center">Pro-tip: Press Ctrl+Enter or Cmd+Enter to execute.</p>
          </div>

          <div className="mt-8">
            {isLoading && <LoadingState />}
            {error && <ErrorState message={error} />}
            {agentResponse && <AgentResponseDisplay response={agentResponse} />}
          </div>
        </main>
      </div>
    </div>
  );
};

const Header: React.FC = () => (
  <header className="text-center">
    <div className="flex justify-center items-center gap-4">
      <SystemIcon className="w-12 h-12 text-sky-400" />
      <h1 className="text-4xl md:text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-sky-400 to-cyan-300">
        Zyntra
      </h1>
    </div>
    <p className="mt-4 text-lg text-slate-300 max-w-2xl mx-auto">
      Task an autonomous agent to achieve your objective.
    </p>
  </header>
);

const LoadingState: React.FC = () => (
    <div className="text-center p-8 bg-slate-800/50 rounded-2xl border border-slate-700">
        <p className="text-lg text-slate-300 animate-pulse">Agent is thinking... please wait.</p>
    </div>
);

const ErrorState: React.FC<{ message: string }> = ({ message }) => (
    <div className="flex items-center gap-4 p-4 bg-red-900/50 border border-red-700 text-red-300 rounded-lg">
        <AlertTriangleIcon className="w-6 h-6 flex-shrink-0" />
        <div>
            <h3 className="font-bold">Execution Error</h3>
            <p className="text-sm">{message}</p>
        </div>
    </div>
);

const AgentResponseDisplay: React.FC<{ response: string }> = ({ response }) => (
  <article className="bg-slate-800/50 p-6 sm:p-8 rounded-2xl shadow-2xl border border-slate-700 animate-fade-in">
    <h2 className="text-xl font-semibold text-sky-300 mb-4 border-b-2 border-sky-800 pb-2">Agent Output</h2>
    <pre className="text-slate-300 whitespace-pre-wrap font-mono text-sm leading-relaxed">{response}</pre>
  </article>
);

export default App;
