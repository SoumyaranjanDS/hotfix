const LEVEL_SEGMENTS = [
  { key: 'learner', label: 'Learner', color: '#34d399' },
  { key: 'intern', label: 'Intern', color: '#38bdf8' },
  { key: 'junior', label: 'Junior', color: '#a78bfa' },
  { key: 'sde1', label: 'SDE-1', color: '#f59e0b' },
  { key: 'sde2', label: 'SDE-2', color: '#fb7185' },
  { key: 'senior', label: 'Senior', color: '#c084fc' },
  { key: 'staff', label: 'Staff', color: '#facc15' },
];

export function SolvedRing({ categories = [], activeLevelKey = 'learner' }) {
  const totalsByLevel = {};
  for (const seg of LEVEL_SEGMENTS) {
    totalsByLevel[seg.key] = { solved: 0, total: 0 };
  }

  for (const cat of categories) {
    for (const lvl of cat.levels || []) {
      if (!totalsByLevel[lvl.key]) {
        totalsByLevel[lvl.key] = { solved: 0, total: 0 };
      }
      totalsByLevel[lvl.key].solved += lvl.solvedCount || 0;
      totalsByLevel[lvl.key].total += lvl.questionCount || 0;
    }
  }

  const totalSolved = Object.values(totalsByLevel).reduce((s, v) => s + v.solved, 0);
  const totalQuestions = Object.values(totalsByLevel).reduce((s, v) => s + v.total, 0);

  const visibleLevels = LEVEL_SEGMENTS.filter(
    (seg) => totalsByLevel[seg.key].total > 0 || seg.key === activeLevelKey
  );

  const size = 128;
  const strokeWidth = 10;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  // Build segmented arcs proportional to solved count against totalQuestions
  let cumulativeFraction = 0;
  const arcs = visibleLevels
    .map((seg) => {
      const { solved } = totalsByLevel[seg.key];
      if (solved <= 0 || totalQuestions <= 0) return null;
      const fraction = solved / totalQuestions;
      const dashLength = Math.max(2, fraction * circumference);
      const dashOffset = -cumulativeFraction * circumference;
      cumulativeFraction += fraction;
      return {
        ...seg,
        dashLength,
        dashOffset,
      };
    })
    .filter(Boolean);

  return (
    <div className="al-tile rounded-[14px] p-4 flex items-center gap-4">
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="rgba(255,255,255,0.09)"
            strokeWidth={strokeWidth}
          />
          {arcs.map((arc) => (
            <circle
              key={arc.key}
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke={arc.color}
              strokeWidth={strokeWidth}
              strokeLinecap="round"
              strokeDasharray={`${arc.dashLength} ${circumference}`}
              strokeDashoffset={arc.dashOffset}
              className="transition-all duration-700"
            />
          ))}
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-2xl font-bold leading-none text-[#f4f4f5]">
            {totalSolved}
          </span>
          <span className="text-[11px] font-mono text-[#f4f4f5]/50 mt-1">
            /{totalQuestions}
          </span>
          <span className="text-[10px] font-semibold text-[#f4f4f5]/60 mt-0.5">
            Solved
          </span>
        </div>
      </div>

      <div className="flex-1 min-w-0 space-y-2">
        {visibleLevels.map((seg) => {
          const { solved, total } = totalsByLevel[seg.key];
          const pct = total > 0 ? Math.round((solved / total) * 100) : 0;
          return (
            <div key={seg.key} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#f4f4f5]/85">
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: seg.color }}
                  />
                  <span>{seg.label}</span>
                </span>
                <span className="font-mono text-[11px] text-[#f4f4f5]/65">
                  {solved}/{total}
                </span>
              </div>
              <div className="h-1 w-full rounded-full bg-white/10 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${solved > 0 ? Math.max(4, pct) : 0}%`,
                    backgroundColor: seg.color,
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
