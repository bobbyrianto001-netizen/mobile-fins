import React, { useState } from 'react';
import type { Transaction } from '../types';
import { formatRupiah } from '../utils/formatters';

interface CashFlowChartProps {
  transactions: Transaction[];
}

export const CashFlowChart: React.FC<CashFlowChartProps> = ({ transactions }) => {
  const [activeTooltip, setActiveTooltip] = useState<{
    month: string;
    income: number;
    expense: number;
    x: number;
    y: number;
  } | null>(null);

  // Group data by last 6 months
  const monthlyData = React.useMemo(() => {
    const months: { label: string; key: string; income: number; expense: number }[] = [];
    const now = new Date();

    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const key = `${y}-${m}`;
      const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
      months.push({
        label: monthNames[d.getMonth()],
        key,
        income: 0,
        expense: 0
      });
    }

    transactions.forEach((t) => {
      const tKey = t.date.slice(0, 7);
      const found = months.find((m) => m.key === tKey);
      if (found) {
        if (t.type === 'income') found.income += t.amount;
        if (t.type === 'expense') found.expense += t.amount;
      }
    });

    return months;
  }, [transactions]);

  const maxVal = Math.max(
    ...monthlyData.map((d) => Math.max(d.income, d.expense)),
    1000000 // minimum scale 1jt
  );

  const chartHeight = 160;
  const chartWidth = 320;
  const paddingX = 30;
  const paddingY = 20;
  const usableWidth = chartWidth - paddingX * 2;
  const usableHeight = chartHeight - paddingY * 2;

  const pointsIncome = monthlyData.map((d, idx) => {
    const x = paddingX + (idx / (monthlyData.length - 1)) * usableWidth;
    const y = chartHeight - paddingY - (d.income / maxVal) * usableHeight;
    return { x, y, data: d };
  });

  const pointsExpense = monthlyData.map((d, idx) => {
    const x = paddingX + (idx / (monthlyData.length - 1)) * usableWidth;
    const y = chartHeight - paddingY - (d.expense / maxVal) * usableHeight;
    return { x, y, data: d };
  });

  const createCurvedPath = (points: { x: number; y: number }[]) => {
    if (points.length === 0) return '';
    let path = `M ${points[0].x} ${points[0].y}`;
    for (let i = 0; i < points.length - 1; i++) {
      const p0 = points[i];
      const p1 = points[i + 1];
      const cx = (p0.x + p1.x) / 2;
      path += ` C ${cx} ${p0.y}, ${cx} ${p1.y}, ${p1.x} ${p1.y}`;
    }
    return path;
  };

  const incomePath = createCurvedPath(pointsIncome);
  const expensePath = createCurvedPath(pointsExpense);

  const incomeArea = `${incomePath} L ${pointsIncome[pointsIncome.length - 1].x} ${chartHeight - paddingY} L ${pointsIncome[0].x} ${chartHeight - paddingY} Z`;
  const expenseArea = `${expensePath} L ${pointsExpense[pointsExpense.length - 1].x} ${chartHeight - paddingY} L ${pointsExpense[0].x} ${chartHeight - paddingY} Z`;

  return (
    <div className="relative w-full rounded-2xl bg-slate-900/80 p-4 border border-slate-800 shadow-xl backdrop-blur-md">
      {/* Header and Legend */}
      <div className="flex items-center justify-between mb-3">
        <div>
          <h3 className="text-sm font-semibold text-slate-200">Arus Kas 6 Bulan</h3>
          <p className="text-xs text-slate-400">Pemasukan vs Pengeluaran</p>
        </div>
        <div className="flex items-center gap-3 text-xs">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-sm shadow-emerald-500/50" />
            <span className="text-slate-300">Pemasukan</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500 shadow-sm shadow-rose-500/50" />
            <span className="text-slate-300">Pengeluaran</span>
          </div>
        </div>
      </div>

      {/* Interactive SVG Chart */}
      <div className="relative w-full overflow-hidden">
        <svg
          viewBox={`0 0 ${chartWidth} ${chartHeight}`}
          className="w-full h-44 overflow-visible"
        >
          <defs>
            <linearGradient id="incomeAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#10B981" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#10B981" stopOpacity="0.0" />
            </linearGradient>
            <linearGradient id="expenseAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#F43F5E" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#F43F5E" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {/* Grid lines */}
          <line
            x1={paddingX}
            y1={chartHeight - paddingY}
            x2={chartWidth - paddingX}
            y2={chartHeight - paddingY}
            stroke="#334155"
            strokeDasharray="2 3"
          />
          <line
            x1={paddingX}
            y1={chartHeight / 2}
            x2={chartWidth - paddingX}
            y2={chartHeight / 2}
            stroke="#1E293B"
            strokeDasharray="2 3"
          />

          {/* Area Gradients */}
          <path d={incomeArea} fill="url(#incomeAreaGrad)" />
          <path d={expenseArea} fill="url(#expenseAreaGrad)" />

          {/* Spline Lines */}
          <path
            d={incomePath}
            fill="none"
            stroke="#10B981"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <path
            d={expensePath}
            fill="none"
            stroke="#F43F5E"
            strokeWidth="2.5"
            strokeLinecap="round"
          />

          {/* Nodes & Hover Interaction */}
          {pointsIncome.map((pt, i) => (
            <g key={`node-inc-${i}`}>
              <circle
                cx={pt.x}
                cy={pt.y}
                r={4}
                className="fill-emerald-400 stroke-slate-900 stroke-2 transition-all duration-150 hover:r-6 cursor-pointer"
                onMouseEnter={() =>
                  setActiveTooltip({
                    month: pt.data.label,
                    income: pt.data.income,
                    expense: pt.data.expense,
                    x: pt.x,
                    y: pt.y
                  })
                }
                onClick={() =>
                  setActiveTooltip({
                    month: pt.data.label,
                    income: pt.data.income,
                    expense: pt.data.expense,
                    x: pt.x,
                    y: pt.y
                  })
                }
              />
            </g>
          ))}

          {pointsExpense.map((pt, i) => (
            <g key={`node-exp-${i}`}>
              <circle
                cx={pt.x}
                cy={pt.y}
                r={3.5}
                className="fill-rose-400 stroke-slate-900 stroke-2 transition-all duration-150 hover:r-6 cursor-pointer"
                onMouseEnter={() =>
                  setActiveTooltip({
                    month: pt.data.label,
                    income: pt.data.income,
                    expense: pt.data.expense,
                    x: pt.x,
                    y: pt.y
                  })
                }
                onClick={() =>
                  setActiveTooltip({
                    month: pt.data.label,
                    income: pt.data.income,
                    expense: pt.data.expense,
                    x: pt.x,
                    y: pt.y
                  })
                }
              />
            </g>
          ))}

          {/* X Axis Labels */}
          {monthlyData.map((d, idx) => {
            const x = paddingX + (idx / (monthlyData.length - 1)) * usableWidth;
            return (
              <text
                key={d.key}
                x={x}
                y={chartHeight - 4}
                textAnchor="middle"
                className="fill-slate-400 text-[10px] font-medium"
              >
                {d.label}
              </text>
            );
          })}
        </svg>

        {/* Hover Tooltip Popup */}
        {activeTooltip && (
          <div
            className="absolute top-1 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2 rounded-xl bg-slate-800/95 px-3 py-1.5 shadow-2xl border border-slate-700 text-xs animate-in fade-in zoom-in-95 duration-150"
            onClick={() => setActiveTooltip(null)}
          >
            <span className="font-bold text-slate-200">{activeTooltip.month}:</span>
            <span className="text-emerald-400 font-semibold">+{formatRupiah(activeTooltip.income)}</span>
            <span className="text-slate-400">|</span>
            <span className="text-rose-400 font-semibold">-{formatRupiah(activeTooltip.expense)}</span>
          </div>
        )}
      </div>
    </div>
  );
};
