import React, { useMemo, useState } from 'react';
import { AcademicGraphSpec } from '../../types';
import { MathRichText } from './MathRichText';

interface AcademicGraphPlotProps {
  spec: AcademicGraphSpec;
}

export const AcademicGraphPlot: React.FC<AcademicGraphPlotProps> = ({ spec }) => {
  const [hovered, setHovered] = useState<{
    seriesLabel: string;
    x: number;
    y: number;
    px: number;
    py: number;
    color: string;
  } | null>(null);

  const width = 560;
  const height = 280;
  const pad = { top: 20, right: 24, bottom: 42, left: 54 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const { xMin, xMax, yMin, yMax, seriesParsed } = useMemo(() => {
    const validSeries = (spec.series || [])
      .map((s) => ({
        label: s.label || 'Serie',
        color: s.color || '#063D35',
        points: (s.points || [])
          .filter((p) => Number.isFinite(Number(p.x)) && Number.isFinite(Number(p.y)))
          .map((p) => ({ x: Number(p.x), y: Number(p.y) })),
      }))
      .filter((s) => s.points.length > 0);

    const allPts = validSeries.flatMap((s) => s.points);
    if (allPts.length === 0) {
      return { xMin: -5, xMax: 5, yMin: -5, yMax: 5, seriesParsed: [] };
    }

    let minX = Math.min(...allPts.map((p) => p.x));
    let maxX = Math.max(...allPts.map((p) => p.x));
    let minY = Math.min(...allPts.map((p) => p.y));
    let maxY = Math.max(...allPts.map((p) => p.y));

    if (minX === maxX) {
      minX -= 2;
      maxX += 2;
    }
    if (minY === maxY) {
      minY -= 2;
      maxY += 2;
    }

    const xSpan = maxX - minX;
    const ySpan = maxY - minY;
    return {
      xMin: minX - xSpan * 0.06,
      xMax: maxX + xSpan * 0.06,
      yMin: minY - ySpan * 0.1,
      yMax: maxY + ySpan * 0.1,
      seriesParsed: validSeries,
    };
  }, [spec]);

  if (seriesParsed.length === 0) return null;

  const toPxX = (x: number) => pad.left + ((x - xMin) / (xMax - xMin)) * plotW;
  const toPxY = (y: number) => pad.top + ((yMax - y) / (yMax - yMin)) * plotH;

  const xTicks = Array.from({ length: 5 }, (_, i) => xMin + ((xMax - xMin) * i) / 4);
  const yTicks = Array.from({ length: 5 }, (_, i) => yMin + ((yMax - yMin) * i) / 4);

  const showZeroX = xMin <= 0 && xMax >= 0;
  const showZeroY = yMin <= 0 && yMax >= 0;

  return (
    <div className="mt-3 p-4 rounded-2xl bg-[#FDFEFD] border border-[#DCE8D8] space-y-2.5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h5 className="text-xs font-extrabold text-[#063D35] uppercase tracking-wider">
            {spec.title || 'Gráfico del Problema'}
          </h5>
          {spec.formulaLatex && (
            <div className="text-sm text-[#192522] mt-0.5">
              <MathRichText
                text={spec.formulaLatex.includes('$') ? spec.formulaLatex : `$${spec.formulaLatex}$`}
                inlineOnly
              />
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3 text-[11px] font-semibold">
          {seriesParsed.map((s, idx) => (
            <span key={idx} className="inline-flex items-center gap-1.5 text-[#192522]">
              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: s.color }} />
              <span>{s.label}</span>
            </span>
          ))}
        </div>
      </div>

      <div className="relative w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto min-w-[320px] select-none"
          role="img"
          aria-label={spec.title || 'Gráfico cartesiano'}
        >
          {/* Gridlines */}
          {xTicks.map((tx, i) => {
            const px = toPxX(tx);
            return (
              <g key={`xg-${i}`}>
                <line x1={px} y1={pad.top} x2={px} y2={pad.top + plotH} stroke="#EEF6EA" strokeWidth="1" />
                <text
                  x={px}
                  y={pad.top + plotH + 16}
                  textAnchor="middle"
                  fontSize="10"
                  fill="#75817A"
                  fontFamily="monospace"
                >
                  {Number(tx.toFixed(1))}
                </text>
              </g>
            );
          })}

          {yTicks.map((ty, i) => {
            const py = toPxY(ty);
            return (
              <g key={`yg-${i}`}>
                <line x1={pad.left} y1={py} x2={pad.left + plotW} y2={py} stroke="#EEF6EA" strokeWidth="1" />
                <text
                  x={pad.left - 8}
                  y={py + 3}
                  textAnchor="end"
                  fontSize="10"
                  fill="#75817A"
                  fontFamily="monospace"
                >
                  {Number(ty.toFixed(1))}
                </text>
              </g>
            );
          })}

          {/* Axes */}
          <rect
            x={pad.left}
            y={pad.top}
            width={plotW}
            height={plotH}
            fill="none"
            stroke="#DCE8D8"
            strokeWidth="1"
          />
          {showZeroX && (
            <line
              x1={toPxX(0)}
              y1={pad.top}
              x2={toPxX(0)}
              y2={pad.top + plotH}
              stroke="#99C694"
              strokeWidth="1.5"
              strokeDasharray="4 3"
            />
          )}
          {showZeroY && (
            <line
              x1={pad.left}
              y1={toPxY(0)}
              x2={pad.left + plotW}
              y2={toPxY(0)}
              stroke="#99C694"
              strokeWidth="1.5"
              strokeDasharray="4 3"
            />
          )}

          {/* Axis Labels */}
          <text
            x={pad.left + plotW / 2}
            y={height - 6}
            textAnchor="middle"
            fontSize="11"
            fontWeight="700"
            fill="#063D35"
          >
            {spec.xLabel || 'x'}
          </text>
          <text
            x={14}
            y={pad.top + plotH / 2}
            textAnchor="middle"
            fontSize="11"
            fontWeight="700"
            fill="#063D35"
            transform={`rotate(-90 14 ${pad.top + plotH / 2})`}
          >
            {spec.yLabel || 'y'}
          </text>

          {/* Series Curves & Points */}
          {seriesParsed.map((s, sIdx) => {
            const pathD = s.points
              .map((p, i) => `${i === 0 ? 'M' : 'L'} ${toPxX(p.x).toFixed(2)} ${toPxY(p.y).toFixed(2)}`)
              .join(' ');
            return (
              <g key={`ser-${sIdx}`}>
                <path d={pathD} fill="none" stroke={s.color} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
                {s.points.map((p, pIdx) => {
                  const px = toPxX(p.x);
                  const py = toPxY(p.y);
                  return (
                    <circle
                      key={`pt-${sIdx}-${pIdx}`}
                      cx={px}
                      cy={py}
                      r={4}
                      fill="#FFFFFF"
                      stroke={s.color}
                      strokeWidth="2"
                      className="cursor-pointer"
                      onMouseEnter={() =>
                        setHovered({
                          seriesLabel: s.label,
                          x: p.x,
                          y: p.y,
                          px,
                          py,
                          color: s.color,
                        })
                      }
                      onMouseLeave={() => setHovered(null)}
                    />
                  );
                })}
              </g>
            );
          })}

          {hovered && (
            <g>
              <rect
                x={Math.min(width - 132, Math.max(pad.left, hovered.px - 56))}
                y={Math.max(4, hovered.py - 34)}
                width="124"
                height="26"
                rx="6"
                fill="#063D35"
              />
              <text
                x={Math.min(width - 70, Math.max(pad.left + 62, hovered.px + 6))}
                y={Math.max(21, hovered.py - 17)}
                textAnchor="middle"
                fontSize="10"
                fontWeight="700"
                fill="#FFFFFF"
                fontFamily="monospace"
              >
                ({Number(hovered.x.toFixed(2))}, {Number(hovered.y.toFixed(2))})
              </text>
            </g>
          )}
        </svg>
      </div>
    </div>
  );
};
