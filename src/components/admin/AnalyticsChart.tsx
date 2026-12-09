"use client";

import type { DailySeriesPoint } from "@/components/admin/types";

export function AnalyticsChart({ series }: { series: DailySeriesPoint[] }) {
  const maxVal = Math.max(1, ...series.map((d) => d.total));
  const chartHeight = 148;
  const barWidth = 28;
  const gap = 14;
  const svgWidth = Math.max(420, series.length * (barWidth + gap) + 24);

  return (
    <section className="rounded-2xl border border-[#E4E5E9] bg-white p-5 sm:p-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-bold text-[#141518]">
            Registrations by Date (Last {series.length} Days)
          </h2>
          <p className="text-xs text-[#525660]">
            Daily breakdown of first-time guests and returning visitors
          </p>
        </div>
        <div className="flex items-center gap-4 text-xs font-medium text-[#525660]">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-[#E60000]" aria-hidden="true" />
            First-Time
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-[#141518]" aria-hidden="true" />
            Returning
          </span>
        </div>
      </div>

      <div className="mt-5 overflow-x-auto">
        <svg
          role="img"
          aria-label={`Bar chart showing daily visitor registrations over the past ${series.length} days`}
          viewBox={`0 0 ${svgWidth} ${chartHeight + 36}`}
          className="h-48 w-full min-w-[520px]"
        >
          {/* Baseline */}
          <line
            x1="12"
            y1={chartHeight}
            x2={svgWidth - 12}
            y2={chartHeight}
            stroke="#E4E5E9"
            strokeWidth="1"
          />

          {series.map((point, idx) => {
            const x = 16 + idx * (barWidth + gap);
            const firstH = (point.firstTimers / maxVal) * (chartHeight - 16);
            const retH = (point.returning / maxVal) * (chartHeight - 16);
            const totalH = firstH + retH;
            const yFirst = chartHeight - firstH;
            const yRet = yFirst - retH;

            return (
              <g key={point.date}>
                {/* Subtle track */}
                <rect
                  x={x}
                  y={16}
                  width={barWidth}
                  height={chartHeight - 16}
                  rx="6"
                  fill="#F7F7F8"
                />
                {point.firstTimers > 0 && (
                  <rect
                    x={x}
                    y={yFirst}
                    width={barWidth}
                    height={Math.max(4, firstH)}
                    rx="4"
                    fill="#E60000"
                  >
                    <title>{`${point.label}: ${point.firstTimers} first-time, ${point.returning} returning`}</title>
                  </rect>
                )}
                {point.returning > 0 && (
                  <rect
                    x={x}
                    y={yRet}
                    width={barWidth}
                    height={Math.max(4, retH)}
                    rx="4"
                    fill="#141518"
                  >
                    <title>{`${point.label}: ${point.returning} returning`}</title>
                  </rect>
                )}
                {point.total > 0 && (
                  <text
                    x={x + barWidth / 2}
                    y={Math.max(12, chartHeight - totalH - 5)}
                    textAnchor="middle"
                    fontSize="10"
                    fontWeight="600"
                    fill="#141518"
                  >
                    {point.total}
                  </text>
                )}
                <text
                  x={x + barWidth / 2}
                  y={chartHeight + 18}
                  textAnchor="middle"
                  fontSize="10"
                  fill="#525660"
                >
                  {idx % 2 === 0 || series.length <= 10 ? point.label : ""}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Accessible semantic data table alternative */}
      <details className="mt-4 border-t border-[#F0F1F3] pt-3">
        <summary className="cursor-pointer text-xs font-semibold text-[#525660] hover:text-[#141518]">
          View daily counts table
        </summary>
        <div className="mt-3 max-h-48 overflow-auto">
          <table className="w-full text-left text-xs">
            <caption className="visually-hidden">
              Daily visitor registration counts
            </caption>
            <thead>
              <tr className="border-b border-[#E4E5E9] text-[#525660]">
                <th scope="col" className="py-1.5 pr-4">Date</th>
                <th scope="col" className="py-1.5 pr-4">First-Timers</th>
                <th scope="col" className="py-1.5 pr-4">Returning</th>
                <th scope="col" className="py-1.5">Total</th>
              </tr>
            </thead>
            <tbody>
              {series.map((d) => (
                <tr key={d.date} className="border-b border-[#F7F7F8]">
                  <td className="py-1.5 pr-4 font-medium">{d.label}</td>
                  <td className="py-1.5 pr-4">{d.firstTimers}</td>
                  <td className="py-1.5 pr-4">{d.returning}</td>
                  <td className="py-1.5 font-semibold">{d.total}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </section>
  );
}

