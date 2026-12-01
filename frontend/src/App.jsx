
import { useEffect, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
} from 'recharts';
import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  BatteryCharging,
  Cpu,
  Gauge,
  Radio,
  RefreshCw,
  Sun,
  Zap,
  Home,
  WifiOff,
} from 'lucide-react';

const API = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const Reveal = ({ children, delay = 0, className = '' }) => (
  <motion.div
    className={className}
    initial={{ opacity: 0, y: 25 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, amount: 0.16 }}
    transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
  >
    {children}
  </motion.div>
);

const f = (n) => Number(n ?? 0).toFixed(1);

function Metric({ label, value, icon: Icon, detail }) {
  return (
    <div className="metric">
      <div className="metric-top">
        {label}
        <Icon size={17} />
      </div>
      <strong>
        {value}<small>kWh</small>
      </strong>
      <p>{detail}</p>
    </div>
  );
}

export default function App() {
  const [d, setD] = useState(null);
  const [offline, setOffline] = useState(false);
  const [updated, setUpdated] = useState('');
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);

  const { scrollYProgress } = useScroll();
  const progress = useTransform(scrollYProgress, [0, 1], [0, 1]);

  async function refresh() {
    setLoading(true);

    try {
      const response = await fetch(`${API}/api/dashboard`);

      if (!response.ok) {
        throw new Error('API request failed');
      }

      const next = await response.json();

      setD(next);
      setOffline(false);
      setUpdated(new Date().toLocaleTimeString());

      setHistory((previous) => [
        ...previous,
        {
          t: new Date().toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
          }),
          solar: Number(next.solar_generation_kwh ?? 0),
          home: Number(next.household_consumption_kwh ?? 0),
        },
      ].slice(-12));

    } catch (error) {
      console.error('SOLVOLT API error:', error);
      setOffline(true);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refresh();

    const timer = setInterval(refresh, 5000);

    return () => clearInterval(timer);
  }, []);

  const x = d || {
    solar_generation_kwh: 8.2,
    household_consumption_kwh: 3.1,
    household_solar_served_kwh: 3.1,
    grid_import_kwh: 0,
    surplus_kwh: 5.1,
    ev_demand_kwh: 4,
    matched_ev_kwh: 4,
    unmet_ev_demand_kwh: 0,
    remaining_surplus_kwh: 1.1,
    grid_load_percent: 58,
    grid_status: 'NORMAL',
    charging_permission: 'PERMITTED',
    is_demo: true,
    source: 'demo',
  };

  const solar = Math.max(0, Number(x.solar_generation_kwh ?? 0));
  const home = Math.max(0, Number(x.household_solar_served_kwh ?? 0));
  const ev = Math.max(0, Number(x.matched_ev_kwh ?? 0));
  const remaining = Math.max(0, Number(x.remaining_surplus_kwh ?? 0));

  const homePercent = solar > 0 ? Math.min(100, (home / solar) * 100) : 0;
  const evPercent = solar > 0 ? Math.min(100, (ev / solar) * 100) : 0;
  const remainingPercent = solar > 0
    ? Math.min(100, (remaining / solar) * 100)
    : 0;

  const gridLoad = Math.max(
    0,
    Math.min(100, Number(x.grid_load_percent ?? 0))
  );

  const status = String(x.grid_status || 'UNKNOWN').toUpperCase();

  const tone =
    status === 'NORMAL'
      ? 'good'
      : status.includes('HIGH') || status.includes('LIMIT')
        ? 'warn'
        : 'bad';

  const isDemo = Boolean(x.is_demo) || offline;

  return (
    <div className="shell">
      <motion.div className="progress" style={{ scaleX: progress }} />

      <header>
        <a className="logo" href="#top">
          <Zap /> SOLVOLT<span>.</span>
        </a>

        <nav>
          <a href="#platform">Platform</a>
          <a href="#intelligence">Intelligence</a>
          <a href="#network">Network</a>
        </nav>

        <a className="navpill" href="#live">
          LIVE SYSTEM <i />
        </a>
      </header>

      <main id="top">

        {/* HERO SECTION */}
        <section className="hero wrap">
          <div className="hero-copy">
            <label>— DECENTRALIZED ENERGY INTELLIGENCE</label>

            <h1>
              Energy,<br />
              <em>intelligently</em><br />
              shared.
            </h1>

            <p>
              Turning local solar generation into coordinated energy for
              homes, electric vehicles, and a more resilient grid.
            </p>

            <div className="actions">
              <a className="primary" href="#live">
                Explore the system <ArrowUpRight />
              </a>
              <a href="#platform">
                Discover SOLVOLT <ArrowDownRight />
              </a>
            </div>

            <div className="hero-foot">
              01 / ENERGY COORDINATION
              <span>BUILT FOR A DISTRIBUTED FUTURE</span>
            </div>
          </div>

          <div className="solar-art">
            <div className="orbit o1" />
            <div className="orbit o2" />
            <div className="orbit o3" />
            <div className="glow" />

            <div className="sun-core">
              <Sun />
              <small>SOLAR<br />CORE</small>
            </div>

            <div className="node nh">
              <Activity />
              <b>HOME</b>
              <small>PRIORITY 01</small>
            </div>

            <div className="node ne">
              <BatteryCharging />
              <b>EV CHARGING</b>
              <small>PRIORITY 02</small>
            </div>

            <div className="node ng">
              <Gauge />
              <b>GRID</b>
              <small>LOAD AWARE</small>
            </div>

            <span className="figure">ENERGY FLOW MODEL · FIG 01</span>
          </div>

          <div className="scroll">
            SCROLL TO EXPLORE <i />
          </div>
        </section>

        {/* INTRODUCTION */}
        <section className="intro" id="platform">
          <div className="wrap intro-grid">
            <Reveal>
              <label>THE CHALLENGE / 01</label>
              <h2>
                Solar energy is abundant.<br />
                <span>Coordination is the missing layer.</span>
              </h2>
            </Reveal>

            <Reveal delay={0.1}>
              <p>
                Homes generate clean energy at different times. Electric
                vehicles need power when parked. The grid has limits.
                SOLVOLT connects these moving parts: use local energy
                intelligently, before asking the grid for more.
              </p>

              <a className="under" href="#intelligence">
                How the intelligence works ↗
              </a>
            </Reveal>
          </div>
        </section>

        {/* LIVE DASHBOARD */}
        <section className="wrap live" id="live">
          <Reveal>
            <div className="section-head">
              <div>
                <label>SYSTEM OVERVIEW / 02</label>
                <h2>Energy in <em>real time.</em></h2>
              </div>

              <button onClick={refresh} disabled={loading}>
                <i className={offline ? 'offline' : ''} />
                {offline ? 'API DISCONNECTED' : 'CONNECTED TO API'}
                <RefreshCw size={14} />
              </button>
            </div>
          </Reveal>

          <div className="banner">
            {offline ? <WifiOff /> : <Radio />}

            {offline
              ? 'BACKEND OFFLINE — DISPLAYING DEMONSTRATION DATA.'
              : x.is_demo
                ? 'DEMO DATA — CONNECT THE ESP32 SENSOR FEED FOR HARDWARE READINGS.'
                : `LIVE DATA SOURCE: ${String(x.source || 'sensor').toUpperCase()}`}

            <span>
              {updated ? `UPDATED ${updated}` : 'WAITING FOR DATA'}
            </span>
          </div>

          <div className="metrics">
            <Reveal>
              <Metric
                label="Solar generation"
                value={f(x.solar_generation_kwh)}
                icon={Sun}
                detail="Total energy produced"
              />
            </Reveal>

            <Reveal delay={0.06}>
              <Metric
                label="Home consumption"
                value={f(x.household_consumption_kwh)}
                icon={Home}
                detail={`${f(x.household_solar_served_kwh)} kWh solar served`}
              />
            </Reveal>

            <Reveal delay={0.12}>
              <Metric
                label="Available surplus"
                value={f(x.surplus_kwh)}
                icon={Zap}
                detail="After household priority"
              />
            </Reveal>

            <Reveal delay={0.18}>
              <Metric
                label="EV energy matched"
                value={f(x.matched_ev_kwh)}
                icon={BatteryCharging}
                detail={`${f(x.ev_demand_kwh)} kWh requested`}
              />
            </Reveal>
          </div>

          <div className="dash">

            {/* DYNAMIC ENERGY GRAPH */}
            <Reveal className="panel">
              <label>ENERGY PROFILE</label>
              <h3>Recent generation vs. demand</h3>

              <div className="chart">
                {history.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={history}>
                      <defs>
                        <linearGradient
                          id="fill"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop
                            offset="0%"
                            stopColor="#3158e8"
                            stopOpacity=".4"
                          />
                          <stop
                            offset="100%"
                            stopColor="#3158e8"
                            stopOpacity="0"
                          />
                        </linearGradient>
                      </defs>

                      <CartesianGrid
                        stroke="#252b35"
                        vertical={false}
                      />

                      <XAxis
                        dataKey="t"
                        tick={{ fill: '#8993a2', fontSize: 10 }}
                        axisLine={false}
                        tickLine={false}
                      />

                      <Tooltip
                        contentStyle={{
                          background: '#10141b',
                          border: '1px solid #343d4b',
                        }}
                      />

                      <Area
                        type="monotone"
                        dataKey="solar"
                        name="Solar generation"
                        stroke="#6685ff"
                        fill="url(#fill)"
                      />

                      <Area
                        type="monotone"
                        dataKey="home"
                        name="Home demand"
                        stroke="#c4c9d2"
                        fill="transparent"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="chart-empty">
                    {offline
                      ? 'Waiting for backend connection...'
                      : 'Collecting energy readings...'}
                  </div>
                )}
              </div>

              <div className="legend">
                ● SOLAR GENERATION
                <span>● HOUSEHOLD DEMAND</span>
              </div>
            </Reveal>

            {/* ENERGY ALLOCATION */}
            <Reveal delay={0.1} className="panel">
              <label>ENERGY ALLOCATION</label>
              <h3>Where power goes</h3>

              <div className="total">
                {f(x.solar_generation_kwh)}
                <small>kWh generated</small>
              </div>

              <div className="bar">
                <i style={{ width: `${homePercent}%` }} />
                <b style={{ width: `${evPercent}%` }} />
              </div>

              <div className="alloc">
                Home priority
                <b>{f(x.household_solar_served_kwh)} kWh</b>
              </div>

              <div className="alloc">
                EV matched
                <b>{f(x.matched_ev_kwh)} kWh</b>
              </div>

              <div className="alloc">
                Remaining surplus
                <b>{f(x.remaining_surplus_kwh)} kWh</b>
              </div>

              <div className="alloc">
                Unmet EV demand
                <b>{f(x.unmet_ev_demand_kwh)} kWh</b>
              </div>

              <div className="alloc foot">
                Grid import
                <b>{f(x.grid_import_kwh)} kWh</b>
              </div>

              <small>
                Allocation shares: Home {f(homePercent)}% · EV {f(evPercent)}%
                · Remaining {f(remainingPercent)}%
              </small>
            </Reveal>
          </div>
        </section>

        {/* INTELLIGENCE */}
        <section className="intelligence" id="intelligence">
          <div className="wrap">
            <Reveal>
              <label>DECISION ENGINE / 03</label>

              <h2>
                Not just monitoring.<br />
                <em>Making energy decisions.</em>
              </h2>

              <p className="sub">
                Every allocation considers household needs, EV demand,
                and what the grid can safely support.
              </p>
            </Reveal>

            <div className="decisions">
              <Reveal>
                <article>
                  <span>01</span>
                  <Sun />
                  <h3>Household first</h3>
                  <p>
                    Solar serves household consumption before any surplus
                    is shared.
                  </p>
                  <small>PRIORITY ALLOCATION</small>
                </article>
              </Reveal>

              <Reveal delay={0.1}>
                <article>
                  <span>02</span>
                  <BatteryCharging />
                  <h3>Intelligent matching</h3>
                  <p>
                    Available surplus is matched against EV demand
                    without over-allocation.
                  </p>
                  <small>SURPLUS-CONSTRAINED</small>
                </article>
              </Reveal>

              <Reveal delay={0.2}>
                <article>
                  <span>03</span>
                  <Gauge />
                  <h3>Grid-aware charging</h3>
                  <p>
                    Charging permission responds to grid load, limiting
                    or pausing EV allocation.
                  </p>
                  <small>LOAD-CONSTRAINED</small>
                </article>
              </Reveal>
            </div>

            <Reveal className="grid-panel">
              <div>
                <label>GRID CONDITION / CURRENT INPUT</label>
                <h3>Grid load intelligence</h3>
                <p>
                  Prototype thresholds: normal below 65%, limited from
                  65–84%, restricted at 85% and above.
                </p>
              </div>

              <div className="readout">
                <strong>
                  {f(x.grid_load_percent)}
                  <small>%</small>
                </strong>

                <span className={`status ${tone}`}>
                  {status}
                </span>

                <div className="load">
                  <i style={{ width: `${gridLoad}%` }} />
                </div>

                <small>
                  CHARGING <b>{x.charging_permission}</b>
                </small>
              </div>
            </Reveal>
          </div>
        </section>

        {/* NETWORK */}
        <section className="wrap network" id="network">
          <Reveal>
            <label>CONNECTED INFRASTRUCTURE / 04</label>

            <h2>
              One local network.<br />
              <em>Multiple energy needs.</em>
            </h2>
          </Reveal>

          <div className="network-grid">
            <Reveal className="network-art">
              <div className="ring ra" />
              <div className="ring rb" />

              <div className="center">
                <Zap />
                <small>SOLVOLT<br />NODE</small>
              </div>

              <div className="point p1"><Sun /></div>
              <div className="point p2"><BatteryCharging /></div>
              <div className="point p3"><Cpu /></div>
              <div className="point p4"><Gauge /></div>
            </Reveal>

            <Reveal className="network-list">
              <div>
                <b>01 / Distributed solar</b>
                <p>Capture local generation from connected homes.</p>
              </div>

              <div>
                <b>02 / EV demand</b>
                <p>Coordinate charging with available energy.</p>
              </div>

              <div>
                <b>03 / Sensor layer</b>
                <p>Receive generation, consumption, and grid readings.</p>
              </div>

              <div>
                <b>04 / Grid coordination</b>
                <p>Respect load conditions before authorizing allocation.</p>
              </div>
            </Reveal>
          </div>
        </section>

        {/* CLOSING */}
        <section className="closing">
          <div className="wrap">
            <label>SOLVOLT / ENERGY WITH INTENTION</label>

            <h2>
              The future isn't only<br />
              cleaner energy.<br />
              <em>It's smarter energy flow.</em>
            </h2>

            <a className="primary" href="#live">
              Return to live system ↗
            </a>
          </div>

          <div className="closing-orbit" />
        </section>
      </main>

      <footer className="wrap footer">
        <a className="logo" href="#top">
          ⚡ SOLVOLT<span>.</span>
        </a>

        <span>SMART SOLAR SHARING & GRID MANAGEMENT</span>
        <span>PROTOTYPE BUILD · 2026</span>
      </footer>
    </div>
  );
}
