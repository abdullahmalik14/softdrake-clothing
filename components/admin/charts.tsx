"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatPrice } from "@/lib/config";

const INK = "#1E3B2F";
const RUST = "#B85C38";
const CLAY = "#C4785A";
const GOLD = "#C4A574";
const MOSS = "#6B8F6E";
const SAGE = "#3E5C4E";
const LINE = "#D5CAB0";
const CREAM = "#FAF6EC";
const MUTED = "#5C7268";

const CAT_COLORS = [INK, RUST, GOLD, SAGE, CLAY, MOSS];
const STATUS_COLORS: Record<string, string> = {
  "Order placed": GOLD,
  Confirmed: SAGE,
  Packed: MOSS,
  Dispatched: INK,
  "Out for delivery": RUST,
  Delivered: "#2F5D3E",
  Cancelled: "#8C4A42",
  Returned: "#8A7A68",
};

const tooltipStyle = {
  background: CREAM,
  border: `1px solid ${LINE}`,
  borderRadius: 2,
  boxShadow: "none",
  color: INK,
  fontSize: 12,
  padding: "8px 12px",
};

function MoneyTip({ active, payload, label }: { active?: boolean; payload?: { value: number; name?: string }[]; label?: string }) {
  if (!active || !payload?.length) return null;
  return (
    <div style={tooltipStyle}>
      <p className="admin-kicker mb-1">{label}</p>
      {payload.map((p, i) => (
        <p key={i} className="tabular-nums">
          {p.name === "orders" ? `${p.value} orders` : formatPrice(Number(p.value))}
        </p>
      ))}
    </div>
  );
}

export function RevenueChart({ data }: { data: { day: string; revenue: number; orders: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={280}>
      <AreaChart data={data} margin={{ left: 0, right: 8, top: 12, bottom: 0 }}>
        <defs>
          <linearGradient id="sd-rev" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={INK} stopOpacity={0.28} />
            <stop offset="100%" stopColor={INK} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="0" stroke={LINE} vertical={false} />
        <XAxis dataKey="day" tick={{ fontSize: 10, fill: MUTED }} tickLine={false} axisLine={false} interval="preserveStartEnd" minTickGap={24} />
        <YAxis tick={{ fontSize: 10, fill: MUTED }} tickLine={false} axisLine={false} width={56} tickFormatter={(v) => (v >= 1000 ? `${Math.round(v / 1000)}k` : String(v))} />
        <Tooltip content={<MoneyTip />} cursor={{ stroke: LINE }} />
        <Area type="monotone" dataKey="revenue" name="revenue" stroke={INK} strokeWidth={2} fill="url(#sd-rev)" />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function StatusChart({ data }: { data: { status: string; count: number }[] }) {
  const rows = data.filter((d) => d.count > 0);
  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={rows} layout="vertical" margin={{ left: 4, right: 36, top: 8, bottom: 0 }}>
        <XAxis type="number" hide allowDecimals={false} />
        <YAxis type="category" dataKey="status" tick={{ fontSize: 11, fill: INK }} tickLine={false} axisLine={false} width={118} />
        <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "transparent" }} />
        <Bar dataKey="count" radius={[0, 2, 2, 0]} barSize={12}>
          {rows.map((row) => (
            <Cell key={row.status} fill={STATUS_COLORS[row.status] ?? INK} />
          ))}
          <LabelList dataKey="count" position="right" fill={INK} fontSize={11} />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

export function CategoryChart({ data }: { data: { category: string; revenue: number }[] }) {
  const total = data.reduce((n, d) => n + d.revenue, 0);
  return (
    <div className="flex flex-col items-center gap-6 overflow-hidden md:h-[280px] md:flex-row md:items-center">
      <div className="relative h-[240px] w-[240px] shrink-0">
        <ResponsiveContainer width={240} height={240}>
          <PieChart>
            <Pie data={data} dataKey="revenue" nameKey="category" innerRadius={64} outerRadius={98} paddingAngle={2} stroke={CREAM} strokeWidth={2}>
              {data.map((row, i) => (
                <Cell key={row.category} fill={CAT_COLORS[i % CAT_COLORS.length]} />
              ))}
            </Pie>
            <Tooltip formatter={(v) => formatPrice(Number(v))} contentStyle={tooltipStyle} />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <p className="admin-kicker">Atelier</p>
          <p className="font-serif text-lg tabular-nums">{formatPrice(total)}</p>
        </div>
      </div>
      <ul className="w-full space-y-2 text-[12px] md:w-[46%]">
        {data.map((row, i) => (
          <li key={row.category} className="flex items-center justify-between gap-2">
            <span className="flex min-w-0 items-center gap-2">
              <span className="h-2 w-2 shrink-0 rounded-[1px]" style={{ background: CAT_COLORS[i % CAT_COLORS.length] }} />
              <span className="truncate">{row.category}</span>
            </span>
            <span className="tabular-nums text-[color:var(--admin-muted)]">{formatPrice(row.revenue)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function shortPiece(name: string) {
  const map: Record<string, string> = {
    "Camel Wrap Overcoat": "Overcoat",
    "Arctic Quilted Puffer": "Puffer",
    "Wide Wool Trouser": "Wool trouser",
    "Rust Bomber Jacket": "Bomber",
    "Cable Knit Sweater": "Cable-knit",
    "Oversized Fleece Hoodie": "Hoodie",
    "Merino Crew Knit": "Merino crew",
    "Ribbed Turtleneck Knit": "Turtleneck",
    "Heavyweight Pullover Hoodie": "Pullover",
  };
  return map[name] ?? (name.length > 16 ? `${name.slice(0, 15).trim()}…` : name);
}

export function TopProductsChart({ data }: { data: { name: string; revenue: number; units: number }[] }) {
  const rows = data.map((d) => ({ ...d, short: shortPiece(d.name) }));
  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={rows} layout="vertical" margin={{ left: 4, right: 72, top: 8, bottom: 0 }}>
        <XAxis type="number" hide />
        <YAxis type="category" dataKey="short" tick={{ fontSize: 11, fill: INK }} tickLine={false} axisLine={false} width={108} />
        <Tooltip formatter={(v) => formatPrice(Number(v))} contentStyle={tooltipStyle} cursor={{ fill: "transparent" }} />
        <Bar dataKey="revenue" radius={[0, 2, 2, 0]} barSize={12}>
          {rows.map((row, i) => (
            <Cell key={row.name} fill={i === 0 ? RUST : i === 1 ? INK : CAT_COLORS[i % CAT_COLORS.length]} />
          ))}
          <LabelList dataKey="revenue" position="right" fill={MUTED} fontSize={10} formatter={(v) => formatPrice(Number(v))} />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
