export type Execution = {
  events: {
    line: number;
    event: string;
    label?: string;
    frames: { function: string; variables: Record<string, unknown> }[];
    stdoutLength: number;
  }[];
  stdout: string;
  error?: string | null;
  truncated: boolean;
};

// Load only after an explicit run. The sandbox has no access to workspace storage.
export async function runPython(code: string, stdin: string, signal: AbortSignal) {
  const [workerSource, runner] = await Promise.all(
    ['trace-worker.js', 'trace-runner.py'].map(async (path) => {
      const r = await fetch('/practice/' + path, { signal });
      if (!r.ok) throw Error('Python runner unavailable');
      return r.text();
    }),
  );
  signal.throwIfAborted();
  return new Promise<Execution>((resolve, reject) => {
    const frame = document.createElement('iframe');
    frame.hidden = true;
    frame.title = 'Python runtime';
    frame.sandbox.add('allow-scripts');
    frame.referrerPolicy = 'no-referrer';
    frame.src = '/practice/trace-frame.html';
    const timer = setTimeout(
      () => stop('Python timed out. Check your connection or reduce the input.'),
      75000,
    );
    function abort() {
      stop('Stopped');
    }
    function cleanup() {
      clearTimeout(timer);
      window.removeEventListener('message', receive);
      signal.removeEventListener('abort', abort);
      frame.remove();
    }
    function stop(message: string) {
      cleanup();
      reject(Error(message));
    }
    function receive(e: MessageEvent) {
      if (
        e.source !== frame.contentWindow ||
        e.origin !== 'null' ||
        e.data?.channel !== 'cairn-python'
      )
        return;
      if (e.data.type === 'error') return stop(String(e.data.message));
      if (e.data.type !== 'result') return;
      const r = e.data.result;
      if (
        !Array.isArray(r?.events) ||
        r.events.length > 800 ||
        typeof r.stdout !== 'string' ||
        !r.events.every(
          (v: Execution['events'][number]) =>
            Number.isInteger(v?.line) &&
            typeof v.event === 'string' &&
            Array.isArray(v.frames) &&
            v.frames.every((f) => typeof f?.function === 'string'),
        )
      )
        return stop('Invalid Python trace');
      cleanup();
      resolve({ ...r, error: r.error ? String(r.error) : null });
    }
    signal.addEventListener('abort', abort);
    window.addEventListener('message', receive);
    frame.onload = () =>
      frame.contentWindow?.postMessage(
        { channel: 'cairn-python-start', workerSource, runner, code, stdin },
        '*',
      );
    document.body.appendChild(frame);
  });
}
