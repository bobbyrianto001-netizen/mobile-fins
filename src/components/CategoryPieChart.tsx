import React, { useState } from 'react';
import type { Transaction } from '../types';
import { formatRupiah } from '../utils/formatters';

interface CategoryPieChartProps {
  transactions: Transaction[];
  monthFilter?: string; // YYYY-MM
}

const CATEGORY_COLORS: Record<string, string> = {
  Makanan: '#F59E0B', // Amber
  Transportasi: '#3B82F6', // Blue
  Belanja: '#EC4899', // Pink
  Tagihan: '#EF4444', // Red
  Pendidikan: '#8B5CF6', // Purple
  Kesehatan: '#10B981', // Emerald
  Hiburan: '#6366F1', // Indigo
  Cicilan: '#DC2626', // Dark Red
  'Rumah Tangga': '#14B8A6', // Teal
  Lainnya: '#64748B' // Slate
};

export const CategoryPieChart: React.FC<CategoryPieChartProps> = ({ transactions, monthFilter }) => {
  const [hoveredCategory, setHoveredCategory] = useState<string | null>(null);

  // Filter expenses
  const expenses = React.useMemo(() => {
    return transactions.filter((t) => {
      const isExpense = t.type === 'expense';
      if (!isExpense) return false;
      if (monthFilter) return t.date.startsWith(monthFilter);
      return true;
    });
  }, [transactions, monthFilter]);

  // Group by category
  const categoryData = React.useMemo(() => {
    const map = new Map<string, number>();
    expenses.forEach((t) => {
      const cur = map.get(t.category) || 0;
      map.set(t.category, cur + t.amount);
    });

    const total = Array.from(map.values()).reduce((a, b) => a + b, 0);

    const list = Array.from(map.entries())
      .map(([category, amount]) => ({
        category,
        amount,
        percentage: total > 0 ? (amount / total) * 100 : 0,
        color: CATEGORY_COLORS[category] || '#94A3B8'
      }))
      .sort((a, b) => b.amount - a.amount);

    return { list, total };
  }, [expenses]);

  if (categoryData.total === 0) {
    return (
      <div className="w-full rounded-2xl bg-slate-900/80 p-6 border border-slate-800 text-center">
        <p className="text-sm text-slate-400">Belum ada data pengeluaran pada periode ini.</p>
      </div>
    );
  }

  // Calculate SVG Donut arcs
  const size = 160;
  const strokeWidth = 26;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  let cumulativeAngle = 0;

  return (
    <div className="w-full rounded-2xl bg-slate-900/80 p-4 border border-slate-800 shadow-xl backdrop-blur-md">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-semibold text-slate-200">Kategori Pengeluaran</h3>
          <p className="text-xs text-slate-400">Persentase porsi pengeluaran</p>
        </div>
        <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
          Total: {formatRupiah(categoryData.total)}
        </span>
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
        {/* SVG Donut */}
        <div className="relative flex items-center justify-center">
          <svg width={size} height={size} className="transform -rotate-90">
            {categoryData.list.map((item) => {
              const strokeDasharray = `${(item.percentage / 100) * circumference} ${circumference}`;
              const strokeDashoffset = -cumulativeAngle;
              cumulativeAngle += (item.percentage / 100) * circumference;

              const isHovered = hoveredCategory === item.category;

              return (
                <circle
                  key={item.category}
                  cx={size / 2}
                  cy={size / 2}
                  r={radius}
                  fill="transparent"
                  stroke={item.color}
                  strokeWidth={isHovered ? strokeWidth + 4 : strokeWidth}
                  strokeDasharray={strokeDasharray}
                  strokeDashoffset={strokeDashoffset}
                  className="transition-all duration-200 cursor-pointer"
                  onMouseEnter={() => setHoveredCategory(item.category)}
                  onMouseLeave={() => setHoveredCategory(null)}
                />
              );
            })}
          </svg>

          {/* Center Info Text */}
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none px-2">
            {hoveredCategory ? (
              <>
                <span className="text-[11px] font-medium text-slate-400 truncate max-w-[90px]">
                  {hoveredCategory}
                </span>
                <span className="text-xs font-bold text-slate-100">
                  {categoryData.list.find((c) => c.category === hoveredCategory)?.percentage.toFixed(1)}%
                </span>
              </>
            ) : (
              <>
                <span className="text-[10px] uppercase tracking-wider text-slate-400">Pengeluaran</span>
                <span className="text-xs font-bold text-slate-100">
                  {categoryData.list.length} Kategori
                </span>
              </>
            )}
          </div>
        </div>

        {/* Category Legend List */}
        <div className="flex-1 w-full space-y-2">
          {categoryData.list.slice(0, 5).map((item) => (
            <div
              key={item.category}
              className={`flex items-center justify-between p-1.5 rounded-lg text-xs transition-colors cursor-pointer ${
                hoveredCategory === item.category ? 'bg-slate-800' : 'hover:bg-slate-800/50'
              }`}
              onMouseEnter={() => setHoveredCategory(item.category)}
              onMouseLeave={() => setHoveredCategory(null)}
            >
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                <span className="text-slate-300 font-medium">{item.category}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-slate-200 font-semibold">{formatRupiah(item.amount)}</span>
                <span className="text-slate-400 text-[10px] w-9 text-right">{item.percentage.toFixed(0)}%</span>
              </div>
            </div>
          ))}
          {categoryData.list.length > 5 && (
            <p className="text-[11px] text-slate-500 text-center pt-1">
              + {categoryData.list.length - 5} kategori lainnya
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
