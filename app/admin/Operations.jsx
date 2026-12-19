"use client";
import { useState, useRef, useEffect, useCallback } from "react";
import {
  ArrowLeft,
  ArrowClockwise,
  Cpu,
  Memory,
  HardDrive,
  Database,
  CloudCheck,
  Pulse,
  WarningCircle,
  ClockCounterClockwise,
  CheckCircle,
  CaretRight,
} from "@phosphor-icons/react";
import "./operations.css";
const issues = {
  cpu: "CPU 使用率达到 90%",
  memory: "可用内存不足一成",
  disk: "磁盘可用空间不超过 15%",
  backup: "备份缺失或未通过校验",
  overdue: "备份超过 26 小时未更新",
  primary: "主线路探测失败",
  standby: "备用线路探测失败",
  service: "近 30 分钟出现服务异常",
  missing: "尚未收到主机数据",
  stale: "采集已超过 12 分钟未更新",
  admin: "管理接口异常",
  community: "公开接口异常",
  schedule: "定时发布失败",
  gap: "采集曾中断超过 12 分钟",
};
const names = {
  primary: "主线路",
  standby: "备用线路",
  memory: "内存",
  disk: "磁盘",
  backup: "备份校验",
  overdue: "备份时效",
  cpu: "CPU",
};
const fmt = new Intl.DateTimeFormat("zh-CN", {
  timeZone: "Asia/Shanghai",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});
const date = (t) => (t ? fmt.format(t) : "暂无记录");
function bytes(n) {
  if (!Number.isFinite(n)) return "—";
  const k = n >= 1073741824 ? 3 : n >= 1048576 ? 2 : 1;
  return (n / 1024 ** k).toFixed(k === 3 ? 2 : 1) + " " + ["", "KiB", "MiB", "GiB"][k];
}
const label = (c) =>
  c === 0 ? "连接失败" : c === -1 ? "响应异常" : c === 200 ? "正常" : "HTTP " + c;
export function HealthNotice({ status, open }) {
  if (!status?.alerts?.length) return null;
  return (
    <button className="ops-notice" onClick={open}>
      <WarningCircle />
      <span>{status.alerts.map((k) => issues[k]).join(" · ")}</span>
      <CaretRight />
    </button>
  );
}
function Usage({ icon: Icon, title, value, info, warning }) {
  return (
    <section className="admin-panel ops-meter" data-warn={warning}>
      <h2>
        <Icon />
        {title}
      </h2>
      <strong>{value == null ? "—" : value.toFixed(1) + "%"}</strong>
      <div className="ops-track">
        <i style={{ width: (value ?? 0) + "%" }} />
      </div>
      <small>{info}</small>
    </section>
  );
}
function Route({ route: r, current }) {
  return (
    <div className="ops-route">
      <div className="panel-head">
        <b>{names[r.key]}</b>
        <span className="ops-state" data-bad={r.code !== 200}>
          {label(r.code)} · {(r.ms / 1000).toFixed(2)} 秒
        </span>
      </div>
      <div className="ops-bars" aria-hidden="true">
        {Array.from({ length: 32 - r.history.length }, (_, i) => (
          <i key={i} />
        ))}
        {r.history.map(([at, ok]) => (
          <i key={at} data-result={ok} title={date(at) + (ok ? " 正常" : " 失败")} />
        ))}
      </div>
      <div className="panel-head">
        <small>
          24 小时内通过 {r.passed} / {r.samples} 次
        </small>
        {current && <small>本机 · {current}</small>}
      </div>
    </div>
  );
}
async function checkRoute(alt) {
  const start = performance.now();
  try {
    const res = await fetch(alt ? "/api/community/retry?presence=1" : "/api/community?presence=1", {
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(15500),
    });
    if (!res.ok) return label(res.status);
    if (!Object.hasOwn(await res.json(), "presence")) return "响应异常";
    return ((performance.now() - start) / 1000).toFixed(2) + " 秒";
  } catch {
    return "连接失败";
  }
}
function Resources({ diskHistory: points = [], services = [] }) {
  const first = points[0];
  const last = points.at(-1);
  const values = points.map((p) => p[1]);
  const low = Math.min(...values);
  const span = Math.max(Math.max(...values) - low, 1048576);
  const change = last && last[1] - first[1];
  return (
    <div className="ops-pair">
      <section className="admin-panel ops-growth">
        <h2>
          <HardDrive />
          磁盘趋势
        </h2>
        <small>近 24 小时 · 已用空间 · {points.length} 次采样</small>
        {points.length > 1 ? (
          <>
            <strong>
              {change > 0 ? "增加 " : change < 0 ? "减少 " : "无变化"}
              {change !== 0 && bytes(Math.abs(change))}
            </strong>
            <svg
              viewBox="0 0 400 104"
              preserveAspectRatio="none"
              role="img"
              aria-label={"已用空间从 " + bytes(first[1]) + " 到 " + bytes(last[1])}
            >
              {points.map(([at, n], i) => {
                const x = ((at - first[0]) / (last[0] - first[0])) * 396 + 2;
                const y = 98 - ((n - low) / span) * 92;
                const prev = points[i - 1];
                return (
                  <g key={at}>
                    {prev && at - prev[0] <= 720000 && (
                      <line
                        x1={((prev[0] - first[0]) / (last[0] - first[0])) * 396 + 2}
                        y1={98 - ((prev[1] - low) / span) * 92}
                        x2={x}
                        y2={y}
                      />
                    )}
                    <circle cx={x} cy={y} r="1.6">
                      <title>
                        {date(at)} · {bytes(n)}
                      </title>
                    </circle>
                  </g>
                );
              })}
            </svg>
            <div className="panel-head">
              {[first, last].map(([at, n]) => (
                <small key={at}>
                  {date(at)}
                  <br />
                  {bytes(n)}
                </small>
              ))}
            </div>
          </>
        ) : (
          <p>等待下一次采样</p>
        )}
      </section>
      <section className="admin-panel ops-services">
        <h2>
          <Cpu />
          服务资源
        </h2>
        <small>容器内存扣除非活跃文件缓存，CPU 按单核计</small>
        {services.length ? (
          <table>
            <thead>
              <tr>
                <th>服务</th>
                <th>内存</th>
                <th>CPU</th>
              </tr>
            </thead>
            <tbody>
              {services.map((s) => (
                <tr key={s.name}>
                  <th scope="row">{s.name}</th>
                  <td>{bytes(s.memory)}</td>
                  <td>{s.cpu == null ? "—" : s.cpu.toFixed(2) + "%"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p>暂无容器采样</p>
        )}
      </section>
    </div>
  );
}
function Report({ data: d, checks, test, testing }) {
  const { alerts: a, backup: s } = d;
  const stale = a.includes("stale");
  return (
    <>
      <div className="admin-panel ops-summary">
        <div className="panel-head">
          <h2>
            {a.length ? <WarningCircle /> : <CheckCircle />}
            {a.length ? "有 " + a.length + " 项需要关注" : "各项检查正常"}
          </h2>
          <small>采样于 {date(d.at)} · 北京时间</small>
        </div>
        {a.length > 0 && (
          <div role="alert">
            {a.map((k) => (
              <span key={k}>{issues[k]}</span>
            ))}
          </div>
        )}
        {stale && <small>以下为最后一次采样，主机和线路现状未知。</small>}
      </div>
      {d.at && (
        <div className="ops-usage">
          <Usage
            icon={Cpu}
            title="主机 CPU"
            value={d.cpu}
            info="采样间隔平均使用率"
            warning={a.includes("cpu")}
          />
          {["memory", "disk"].map((key) => (
            <Usage
              key={key}
              icon={key === "memory" ? Memory : HardDrive}
              title={key === "memory" ? "主机内存" : "数据盘"}
              value={100 * (1 - d[key].free / d[key].total)}
              info={"可用 " + bytes(d[key].free) + " / " + bytes(d[key].total)}
              warning={a.includes(key)}
            />
          ))}
        </div>
      )}
      <div className="ops-pair">
        <section className="admin-panel">
          <div className="panel-head">
            <h2>
              <Pulse />
              线路健康
            </h2>
            <button disabled={testing} onClick={test}>
              {testing ? "检测中…" : "本机测速"}
            </button>
          </div>
          <small>阿里云经正式域名往返，每 5 分钟检测一次</small>
          {d.routes?.map((r) => (
            <Route key={r.key} route={r} current={checks?.[r.key]} />
          ))}
          {!d.routes && checks && (
            <p>
              本机测速 · 主线路 {checks.primary}，备用线路 {checks.standby}
            </p>
          )}
          <small>最近 32 次采样 · 绿色通过，红色失败，灰色无数据</small>
        </section>
        <section className="admin-panel ops-db">
          <h2>
            <Database />
            数据库与备份
          </h2>
          <dl>
            <dt>SQLite 主文件</dt>
            <dd>{bytes(d.dbSize)}</dd>
            <dt>预写日志</dt>
            <dd>{bytes(d.wal)}</dd>
            <dt>最近云端快照</dt>
            <dd>{date(s?.at)}</dd>
            <dt>快照大小</dt>
            <dd>{bytes(s?.size)}</dd>
            <dt>云端快照数</dt>
            <dd>{s?.count ?? "—"}</dd>
            <dt>最近快照校验</dt>
            <dd className="ops-state" data-bad={!s?.ok}>
              <CloudCheck />
              {s?.ok ? "已通过" : s ? "未通过" : "待采集"}
            </dd>
          </dl>
          <small>北京时间每天 03:15 备份 · 不含 Mac 副本状态</small>
        </section>
      </div>
      {d.at && <Resources {...d} />}
      <section className="admin-panel ops-events">
        <div className="panel-head">
          <h2>
            <ClockCounterClockwise />
            异常与恢复
          </h2>
          <small>最近 50 条</small>
        </div>
        {d.events.length === 0 ? (
          <p>尚未记录到异常。</p>
        ) : (
          d.events.map((e, i) => (
            <div key={i} className="ops-event">
              <small>{date(e.at)}</small>
              <b>
                {e.active === false ? names[e.kind] + "已恢复" : issues[e.kind]}
                {e.code != null && e.code !== 200 ? " · " + label(e.code) : ""}
              </b>
              <span className="ops-state" data-bad={e.active !== false}>
                {e.active === false ? "恢复" : e.hits ? "异常 × " + e.hits : "提醒"}
              </span>
            </div>
          ))
        )}
      </section>
    </>
  );
}
export default function Operations({ api, onClose, onExpired }) {
  const [data, setData] = useState(null),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [testing, setTesting] = useState(false),
    [checks, setChecks] = useState(null);
  const busyRef = useRef(false);
  const refresh = useCallback(async () => {
    if (busyRef.current || document.hidden) return;
    busyRef.current = true;
    setBusy(true);
    try {
      const next = await api({ ops: 1 });
      if (!next.alerts) throw Error();
      setData(next);
      setError("");
    } catch (e) {
      if (e.status === 401) {
        onExpired();
        return;
      }
      setError("未能更新运维数据，请稍后重试。");
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }, [api, onExpired]);
  useEffect(() => {
    const initial = setTimeout(refresh, 0);
    const timer = setInterval(refresh, 60000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearTimeout(initial);
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [refresh]);
  async function test() {
    setTesting(true);
    const [primary, standby] = await Promise.all([checkRoute(false), checkRoute(true)]);
    setChecks({ primary, standby });
    setTesting(false);
  }
  return (
    <div className="ops">
      <header className="admin-panel ops-header">
        <button onClick={onClose}>
          <ArrowLeft />
          数据与评论
        </button>
        <h1>运维中心</h1>
        <button onClick={refresh} disabled={busy}>
          <ArrowClockwise />
          {busy ? "更新中" : "刷新"}
        </button>
      </header>
      {error && (
        <p role="alert">
          {error}
          {data ? " 以下为上次读取结果。" : ""}
        </p>
      )}
      {data && <Report data={data} checks={checks} test={test} testing={testing} />}
    </div>
  );
}
