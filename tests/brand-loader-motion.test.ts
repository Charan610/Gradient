import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const rendererCalls = { count: 0, disposeCount: 0, throwOnConstruct: false };

vi.mock('three', () => {
  class Vector3 {
    x = 0;
    y = 0;
    z = 0;
    set(x: number, y: number, z: number) {
      this.x = x;
      this.y = y;
      this.z = z;
    }
  }
  class Shape {
    moveTo() {}
    lineTo() {}
    quadraticCurveTo() {}
  }
  class ExtrudeGeometry {
    computeVertexNormals() {}
    dispose() {}
  }
  class Color {
    constructor(public value: string) {}
  }
  class MeshPhysicalMaterial {
    emissiveIntensity = 0;
    opacity = 1;
    dispose() {}
  }
  class Mesh {
    position = new Vector3();
    scale = { x: 1, y: 1, z: 1, set(x: number, y: number, z: number) { this.x = x; this.y = y; this.z = z; } };
  }
  class Group {
    position = new Vector3();
    rotation = new Vector3();
    scale = { x: 1, y: 1, z: 1, set(x: number, y: number, z: number) { this.x = x; this.y = y; this.z = z; } };
    add() {}
  }
  class Scene {
    add() {}
  }
  class PerspectiveCamera {
    aspect = 1;
    position = new Vector3();
    updateProjectionMatrix() {}
  }
  class AmbientLight {}
  class DirectionalLight {
    position = new Vector3();
  }
  class WebGLRenderer {
    toneMapping = 0;
    toneMappingExposure = 1;
    constructor() {
      rendererCalls.count += 1;
      if (rendererCalls.throwOnConstruct) throw new Error('WebGL unavailable');
    }
    setPixelRatio() {}
    setSize() {}
    render() {}
    dispose() {
      rendererCalls.disposeCount += 1;
    }
  }
  return {
    Shape,
    ExtrudeGeometry,
    Color,
    MeshPhysicalMaterial,
    Mesh,
    Group,
    Scene,
    PerspectiveCamera,
    AmbientLight,
    DirectionalLight,
    WebGLRenderer,
    ACESFilmicToneMapping: 1,
  };
});

// Minimal synchronous React hook harness so the real BrandLoader component can be
// mounted, updated, and unmounted in Vitest's node environment.
type EffectRecord = {
  deps?: unknown[];
  cleanup?: (() => void) | void;
  fn: () => void | (() => void);
};

const hookState = {
  states: [] as unknown[],
  refs: [] as Array<{ current: unknown }>,
  effects: [] as EffectRecord[],
  pendingEffects: [] as Array<{ index: number; record: EffectRecord }>,
  stateIdx: 0,
  refIdx: 0,
  effectIdx: 0,
  dirty: false,
  reset() {
    this.states = [];
    this.refs = [];
    this.effects = [];
    this.pendingEffects = [];
    this.stateIdx = 0;
    this.refIdx = 0;
    this.effectIdx = 0;
    this.dirty = false;
  },
};

function depsEqual(a?: unknown[], b?: unknown[]) {
  if (!a || !b || a.length !== b.length) return false;
  return a.every((val, i) => Object.is(val, b[i]));
}

vi.mock('react', async () => {
  const actual = await vi.importActual<typeof import('react')>('react');
  return {
    ...actual,
    useState<T>(initial: T) {
      const idx = hookState.stateIdx++;
      if (!(idx in hookState.states)) hookState.states[idx] = initial;
      const setState = (next: T | ((prev: T) => T)) => {
        const value = typeof next === 'function' ? (next as (prev: T) => T)(hookState.states[idx] as T) : next;
        if (!Object.is(hookState.states[idx], value)) {
          hookState.states[idx] = value;
          hookState.dirty = true;
        }
      };
      return [hookState.states[idx] as T, setState] as const;
    },
    useRef<T>(initial: T) {
      const idx = hookState.refIdx++;
      if (!(idx in hookState.refs)) hookState.refs[idx] = { current: initial };
      return hookState.refs[idx] as { current: T };
    },
    useEffect(fn: () => void | (() => void), deps?: unknown[]) {
      const idx = hookState.effectIdx++;
      const prev = hookState.effects[idx];
      if (!prev || !depsEqual(prev.deps, deps)) {
        hookState.pendingEffects.push({ index: idx, record: { deps, fn, cleanup: prev?.cleanup } });
      }
    },
  };
});

import { BrandLoader } from '@/components/ui/BrandLoader';

function mountBrandLoader(initialProps: { exiting?: boolean; onExited?: () => void }) {
  hookState.reset();
  let lastTree: unknown = null;

  const flush = (props: { exiting?: boolean; onExited?: () => void }) => {
    let iterations = 0;
    do {
      hookState.dirty = false;
      hookState.stateIdx = 0;
      hookState.refIdx = 0;
      hookState.effectIdx = 0;
      hookState.pendingEffects = [];

      lastTree = BrandLoader(props);

      // Attach mock container/canvas DOM nodes to the first two refs.
      if (hookState.refs[0] && hookState.refs[0].current === null) {
        hookState.refs[0].current = { clientWidth: 1280, clientHeight: 720 };
      }
      if (hookState.refs[1] && hookState.refs[1].current === null) {
        hookState.refs[1].current = { style: { opacity: '1' } };
      }

      const toRun = [...hookState.pendingEffects];
      hookState.pendingEffects = [];
      for (const { index, record } of toRun) {
        if (typeof record.cleanup === 'function') record.cleanup();
        const cleanup = record.fn();
        hookState.effects[index] = { deps: record.deps, fn: record.fn, cleanup };
      }
      iterations += 1;
    } while (hookState.dirty && iterations < 5);
    return lastTree;
  };

  flush(initialProps);

  return {
    rerender: (props: { exiting?: boolean; onExited?: () => void }) => flush(props),
    unmount: () => {
      for (const eff of hookState.effects) {
        if (typeof eff?.cleanup === 'function') eff.cleanup();
      }
    },
    tree: () => lastTree,
  };
}

function createMatchMediaStub(initialMatches: boolean) {
  let matches = initialMatches;
  const listeners = new Set<(event: MediaQueryListEvent) => void>();
  const stub = vi.fn(() => ({
    get matches() {
      return matches;
    },
    media: '(prefers-reduced-motion: reduce)',
    addEventListener: (_event: string, cb: (event: MediaQueryListEvent) => void) => listeners.add(cb),
    removeEventListener: (_event: string, cb: (event: MediaQueryListEvent) => void) => listeners.delete(cb),
  }));
  return {
    stub,
    setMatches(next: boolean) {
      matches = next;
      for (const cb of listeners) cb({ matches: next } as MediaQueryListEvent);
    },
  };
}

function collectElementTypes(node: unknown, out: string[] = []): string[] {
  if (!node || typeof node !== 'object') return out;
  if (Array.isArray(node)) {
    for (const item of node) collectElementTypes(item, out);
    return out;
  }
  const el = node as { type?: unknown; props?: { children?: unknown } };
  if (typeof el.type === 'string') out.push(el.type);
  if (el.props?.children) collectElementTypes(el.props.children, out);
  return out;
}

let rafQueue: Map<number, FrameRequestCallback>;
let nextRafId: number;
let nowMs: number;

beforeEach(() => {
  vi.useFakeTimers();
  rendererCalls.count = 0;
  rendererCalls.disposeCount = 0;
  rendererCalls.throwOnConstruct = false;
  rafQueue = new Map();
  nextRafId = 1;
  nowMs = 1000;

  vi.stubGlobal('performance', { now: () => nowMs });
  vi.stubGlobal('document', { documentElement: { getAttribute: () => 'light' } });
  vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => {
    const id = nextRafId++;
    rafQueue.set(id, cb);
    return id;
  });
  vi.stubGlobal('cancelAnimationFrame', (id: number) => {
    rafQueue.delete(id);
  });
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('BrandLoader reduced-motion and exit reliability (D09)', () => {
  it('skips WebGL and exits immediately under prefers-reduced-motion: reduce', () => {
    const media = createMatchMediaStub(true);
    vi.stubGlobal('window', {
      setTimeout,
      clearTimeout,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      matchMedia: media.stub,
      devicePixelRatio: 1,
      innerWidth: 1280,
      innerHeight: 720,
    });

    const onExited = vi.fn();
    const view = mountBrandLoader({ exiting: false, onExited });

    expect(rendererCalls.count).toBe(0);
    expect(rafQueue.size).toBe(0);
    const types = collectElementTypes(view.tree());
    expect(types).toContain('svg');
    expect(types).not.toContain('canvas');
    expect(onExited).not.toHaveBeenCalled();

    view.rerender({ exiting: true, onExited });
    expect(onExited).toHaveBeenCalledTimes(1);

    vi.advanceTimersByTime(1000);
    expect(onExited).toHaveBeenCalledTimes(1);
    view.unmount();
  });

  it('runs WebGL exit zoom under normal motion and calls onExited exactly once', () => {
    const media = createMatchMediaStub(false);
    vi.stubGlobal('window', {
      setTimeout,
      clearTimeout,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      matchMedia: media.stub,
      devicePixelRatio: 1,
      innerWidth: 1280,
      innerHeight: 720,
    });

    const onExited = vi.fn();
    const view = mountBrandLoader({ exiting: false, onExited });
    expect(rendererCalls.count).toBe(1);
    expect(rafQueue.size).toBe(1);

    view.rerender({ exiting: true, onExited });
    expect(onExited).not.toHaveBeenCalled();

    // First exit frame records exitStartTime = 1000ms.
    const step = (ts: number) => {
      nowMs = ts;
      const callbacks = [...rafQueue.values()];
      rafQueue.clear();
      for (const cb of callbacks) cb(ts);
    };
    step(1000);
    expect(onExited).not.toHaveBeenCalled();

    step(1400);
    expect(onExited).not.toHaveBeenCalled();

    step(1820);
    expect(onExited).toHaveBeenCalledTimes(1);

    // The 910ms fallback timer must not double-fire onExited.
    vi.advanceTimersByTime(1000);
    expect(onExited).toHaveBeenCalledTimes(1);
    view.unmount();
    expect(rendererCalls.disposeCount).toBe(1);
  });

  it('fires onExited once via safety timer when WebGL is unsupported under normal motion', () => {
    rendererCalls.throwOnConstruct = true;
    const media = createMatchMediaStub(false);
    vi.stubGlobal('window', {
      setTimeout,
      clearTimeout,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      matchMedia: media.stub,
      devicePixelRatio: 1,
      innerWidth: 1280,
      innerHeight: 720,
    });

    const onExited = vi.fn();
    const view = mountBrandLoader({ exiting: true, onExited });
    expect(collectElementTypes(view.tree())).toContain('svg');
    expect(onExited).not.toHaveBeenCalled();

    vi.advanceTimersByTime(910);
    expect(onExited).toHaveBeenCalledTimes(1);
    view.unmount();
  });

  it('cleans up WebGL and calls onExited immediately when reduced motion toggles on dynamically', () => {
    const media = createMatchMediaStub(false);
    vi.stubGlobal('window', {
      setTimeout,
      clearTimeout,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      matchMedia: media.stub,
      devicePixelRatio: 1,
      innerWidth: 1280,
      innerHeight: 720,
    });

    const onExited = vi.fn();
    const view = mountBrandLoader({ exiting: true, onExited });
    expect(rendererCalls.count).toBe(1);
    expect(onExited).not.toHaveBeenCalled();

    media.setMatches(true);
    view.rerender({ exiting: true, onExited });
    expect(rendererCalls.disposeCount).toBe(1);
    expect(onExited).toHaveBeenCalledTimes(1);

    vi.advanceTimersByTime(1000);
    expect(onExited).toHaveBeenCalledTimes(1);
    view.unmount();
  });

  it('handles missing window.matchMedia safely and still calls onExited', () => {
    vi.stubGlobal('window', {
      setTimeout,
      clearTimeout,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      devicePixelRatio: 1,
      innerWidth: 1280,
      innerHeight: 720,
    });

    const onExited = vi.fn();
    const view = mountBrandLoader({ exiting: true, onExited });
    expect(rendererCalls.count).toBe(1);

    vi.advanceTimersByTime(910);
    expect(onExited).toHaveBeenCalledTimes(1);
    view.unmount();
  });
});
