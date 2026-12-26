/* Deterministic, bounded teaching models. No network or arbitrary code execution. */

const scenes = [
  {
    id: 'http',
    title: 'HTTP request journey',
    topics: ['SD-012', 'SD-013'],
    modes: ['normal', 'slow network'],
    description:
      'Step through DNS, a simplified TLS handshake, request and response. Timings are assumed milliseconds; this is not a browser network measurement.',
  },
  {
    id: 'load',
    title: 'Load balancing',
    topics: ['SD-024', 'SD-025'],
    modes: ['round robin', 'least queue'],
    description:
      'Discrete one-second ticks. Requests enter per-server queues; each server serves its capacity per tick. No network overhead or retries.',
  },
  {
    id: 'cache',
    title: 'Cache behavior',
    topics: ['SD-026', 'SD-044'],
    modes: ['uniform keys', 'hot keys'],
    description:
      'Deterministic key sequence, LRU eviction and TTL measured in ticks. Assumed cache read: 5 ms; origin read: 100 ms. Reads execute sequentially in this model.',
  },
  {
    id: 'sharding',
    title: 'Database sharding',
    topics: ['SD-030', 'SD-038'],
    modes: ['hash', 'range'],
    description:
      '100 integer keys. Hash uses key modulo shard count; range divides 0–99 into contiguous partitions. Every second request targets hot key 0. Counters show requests, not database latency.',
  },
  {
    id: 'replication',
    title: 'Replication & consistency',
    topics: ['SD-037', 'SD-052'],
    modes: ['read replica', 'read primary', 'pause replica'],
    description:
      'One committed version per tick. Capacity controls propagation delay in ticks. The read source determines visible version; no consensus or automatic failover is modeled.',
  },
  {
    id: 'queue',
    title: 'Message queue',
    topics: ['SD-061', 'SD-064'],
    modes: ['healthy', 'fail every fourth'],
    description:
      'Each consumer processes capacity attempts per one-second tick. Deterministic failures retry twice, then enter a dead-letter queue. Retries consume processing capacity.',
  },
  {
    id: 'rate',
    title: 'Token bucket rate limiting',
    topics: ['SD-081', 'SD-122'],
    modes: ['steady', 'bursty'],
    description:
      'Capacity is bucket size; node count is tokens refilled per second. One token permits one request. Bursty mode doubles arrivals on alternating seconds. Rejected requests are counted, not queued.',
  },
  {
    id: 'observability',
    title: 'Observability',
    topics: ['SD-086', 'SD-181'],
    modes: ['healthy', 'inject errors'],
    description:
      'Synthetic API → database traces. Capacity is assumed database latency in ms; node count is API work in ms. Every fifth request fails when injection is enabled. Alert threshold: error rate > 10%.',
  },
];
function simulate(id, options = {}) {
  const scene = scenes.find((s) => s.id === id);
  if (!scene) throw new Error('Unknown simulation.');
  const values = {
    traffic: options.traffic ?? 6,
    nodes: options.nodes ?? 3,
    capacity: options.capacity ?? 4,
  };
  for (const [k, v] of Object.entries(values))
    if (!Number.isInteger(v) || v < 1 || v > (k === 'traffic' ? 40 : k === 'nodes' ? 8 : 30))
      throw new Error('Use bounded positive integer controls.');
  const { traffic, nodes, capacity } = values,
    mode = options.mode ?? scene.modes[0];
  if (!scene.modes.includes(mode)) throw new Error('Unknown scenario.');
  const frames = [],
    push = (title, metrics, bars, explanation) =>
      frames.push({ step: frames.length, title, metrics, bars, explanation });
  if (id === 'http') {
    let elapsed = 0;
    [
      'DNS resolves a hostname',
      'TLS establishes a secure channel',
      'Client sends the request',
      'Server returns the response',
    ].forEach((title, i) => {
      const duration = (i === 1 ? capacity * 2 : capacity) * (mode === 'slow network' ? 3 : 1);
      elapsed += duration;
      push(
        title,
        { 'Stage duration (ms)': duration, 'Elapsed (ms)': elapsed },
        [{ label: 'Elapsed ms', value: elapsed }],
        [
          'DNS returns address information; cached answers may avoid a new lookup.',
          'Simplified handshake model: certificate validation and key agreement establish protected communication.',
          'The request crosses the network to the application.',
          'The application result crosses the network back to the client.',
        ][i],
      );
    });
    return frames;
  }
  let queues = Array(nodes).fill(0),
    routed = 0,
    hits = 0,
    misses = 0,
    cache = new Map(),
    counts = Array(nodes).fill(0),
    jobs = [],
    dead = 0,
    done = 0,
    seq = 0,
    tokens = capacity,
    accepted = 0,
    rejected = 0,
    errors = 0,
    requests = 0;
  for (let tick = 0; tick < 12; tick++) {
    if (id === 'load') {
      for (let i = 0; i < traffic; i++) {
        const target =
          mode === 'round robin' ? routed++ % nodes : queues.indexOf(Math.min(...queues));
        queues[target]++;
      }
      queues = queues.map((q) => Math.max(0, q - capacity));
      push(
        `Second ${tick + 1}`,
        {
          'Arrivals / second': traffic,
          'Service capacity / second': nodes * capacity,
          'Queued requests': queues.reduce((a, b) => a + b, 0),
        },
        queues.map((v, i) => ({ label: `Server ${i + 1} queued`, value: v })),
        `Each server served up to ${capacity} requests. ${traffic > nodes * capacity ? 'Arrival rate exceeds total capacity: queues grow.' : 'Total capacity can absorb this average load; routing can still skew individual queues.'}`,
      );
    }
    if (id === 'cache') {
      for (let i = 0; i < traffic; i++) {
        const n = tick * traffic + i,
          key = mode === 'hot keys' ? (n % 3 ? 0 : n % 12) : n % 12;
        for (const [k, v] of cache) if (v <= tick) cache.delete(k);
        if (cache.has(key)) {
          hits++;
          const expires = cache.get(key);
          cache.delete(key);
          cache.set(key, expires);
        } else {
          misses++;
          if (cache.size >= nodes) cache.delete(cache.keys().next().value);
          cache.set(key, tick + capacity);
        }
      }
      push(
        `Cache tick ${tick + 1}`,
        {
          Hits: hits,
          'Origin requests': misses,
          'Mean modeled read (ms)':
            Math.round(((hits * 5 + misses * 100) / (hits + misses)) * 10) / 10,
          'Live keys': cache.size,
        },
        [
          { label: 'Hits', value: hits },
          { label: 'Misses', value: misses },
        ],
        `Cache holds at most ${nodes} keys with TTL ${capacity} ticks. Reads refresh recency, not TTL. Origin count equals cache misses.`,
      );
    }
    if (id === 'sharding') {
      for (let i = 0; i < traffic; i++) {
        const n = tick * traffic + i,
          key = n % 2 === 0 ? 0 : (n * 17) % 100,
          target =
            mode === 'hash' ? key % nodes : Math.min(nodes - 1, Math.floor((key * nodes) / 100));
        counts[target]++;
      }
      push(
        `Batch ${tick + 1}`,
        {
          'Requests routed': counts.reduce((a, b) => a + b, 0),
          'Maximum shard load': Math.max(...counts),
        },
        counts.map((v, i) => ({ label: `Shard ${i + 1} requests`, value: v })),
        `Hot key 0 always reaches shard 1. A hash distributes distinct keys; it cannot split a single hot key across shards.`,
      );
    }
    if (id === 'replication') {
      const primary = tick + 1,
        replica = mode === 'pause replica' ? 0 : Math.max(0, primary - capacity),
        visible = mode === 'read primary' ? primary : replica;
      push(
        `Tick ${tick + 1}`,
        {
          'Primary version': primary,
          'Replica version': replica,
          'Read version': visible,
          'Read lag (versions)': primary - visible,
        },
        [
          { label: 'Primary version', value: primary },
          { label: 'Replica version', value: replica },
        ],
        `Read source: ${mode === 'read primary' ? 'primary' : 'replica'}. A paused replica stays at version 0. Delayed replication can return older committed data.`,
      );
    }
    if (id === 'queue') {
      for (let i = 0; i < traffic; i++) jobs.push({ id: ++seq, attempt: 0 });
      const batch = jobs.splice(0, nodes * capacity);
      for (const job of batch) {
        job.attempt++;
        if (mode === 'fail every fourth' && job.id % 4 === 0) {
          if (job.attempt < 3) jobs.push(job);
          else dead++;
        } else done++;
      }
      push(
        `Second ${tick + 1}`,
        { Completed: done, Backlog: jobs.length, 'Dead letters': dead, Produced: seq },
        [
          { label: 'Completed', value: done },
          { label: 'Queued', value: jobs.length },
          { label: 'Dead letters', value: dead },
        ],
        `Conservation: produced = completed + queued + dead letters. At most ${nodes * capacity} attempts run per second; retries also use these slots.`,
      );
    }
    if (id === 'rate') {
      if (tick) tokens = Math.min(capacity, tokens + nodes);
      const arrived = traffic * (mode === 'bursty' && tick % 2 === 0 ? 2 : 1),
        allowed = Math.min(tokens, arrived);
      tokens -= allowed;
      accepted += allowed;
      rejected += arrived - allowed;
      push(
        `Second ${tick + 1}`,
        { Accepted: accepted, Rejected: rejected, 'Tokens remaining': tokens },
        [
          { label: 'Accepted', value: accepted },
          { label: 'Rejected', value: rejected },
        ],
        `Bucket size ${capacity}, refill ${nodes}/second, this second ${arrived} arrivals. Refill is capped at bucket capacity.`,
      );
    }
    if (id === 'observability') {
      for (let i = 0; i < traffic; i++) {
        requests++;
        if (mode === 'inject errors' && requests % 5 === 0) errors++;
      }
      const rate = Math.round((errors / requests) * 1000) / 10;
      push(
        `Window through second ${tick + 1}`,
        {
          Requests: requests,
          Errors: errors,
          'Error rate (%)': rate,
          'API + database (ms)': nodes + capacity,
        },
        [
          { label: 'API work ms', value: nodes },
          { label: 'Database ms', value: capacity },
        ],
        `Synthetic trace: API ${nodes} ms → database ${capacity} ms. ${rate > 10 ? 'ALERT: error rate is above 10%.' : 'Error rate is within the illustrative alert threshold.'}`,
      );
    }
  }
  return frames;
}
export default { scenes, simulate };
