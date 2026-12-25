import { useMemo, useState } from "react";
import { matchesQuery } from "@/lib/startup/matches-query";
import type { Startup } from "@/lib/startup/profile";
import type { Range } from "./_components/advanced-filters";
import {
  type Constraint,
  applyConstraints,
  toggleConstraint,
  locationConstraint,
  hiringConstraint,
  raisingConstraint,
  industryInConstraint,
  stageInConstraint,
  foundedRangeConstraint,
  teamSizeRangeConstraint,
  TEAM_SCALE,
} from "@/lib/startup/constraints";

// Team size uses a fixed non-linear scale, so its slider bounds are constant
// (not derived from the list). The top stop is an open-ended "1000+".
const TEAM_TOP = TEAM_SCALE[TEAM_SCALE.length - 1];
const TEAM_DOMAIN: Range = [TEAM_SCALE[0], TEAM_TOP];

export function useDirectoryFilters(
  startups: Startup[],
  query: string,
  initial: { hiring: boolean; raising: boolean },
) {
  const [hiring, setHiring] = useState(initial.hiring);
  const [raising, setRaising] = useState(initial.raising);
  const [constraints, setConstraints] = useState<Constraint[]>([]);
  const [industries, setIndustries] = useState<string[]>([]);
  const [stages, setStages] = useState<string[]>([]);
  // Range filters are null until narrowed; a full-domain selection resets to
  // null so it stops constraining and drops its chip.
  const [foundedRange, setFoundedRange] = useState<Range | null>(null);
  const [teamRange, setTeamRange] = useState<Range | null>(null);
  // Slider bounds derived from the loaded list. Values of 0 mean "unset" and are
  // excluded; the upper bound is forced above the lower so the slider is valid
  // even when every startup shares one value.
  const foundedDomain = useMemo<Range>(() => {
    const years = startups.map((s) => s.founded_year ?? 0).filter((y) => y > 0);
    if (years.length === 0) return [2000, new Date().getFullYear()];
    const lo = Math.min(...years);
    return [lo, Math.max(...years, lo + 1)];
  }, [startups]);

  // Location constraints (from map pins) plus the advanced-panel field filters,
  // combined into one AND-ed set. Field factories return null when unset.
  const activeConstraints = useMemo(() => {
    const fields = [
      hiring ? hiringConstraint() : null,
      raising ? raisingConstraint() : null,
      industryInConstraint(industries),
      stageInConstraint(stages),
      foundedRange && foundedRangeConstraint(foundedRange[0], foundedRange[1]),
      teamRange &&
        teamSizeRangeConstraint(
          teamRange[0],
          // Top stop is open-ended: "1000+" includes any larger team.
          teamRange[1] >= TEAM_TOP ? Infinity : teamRange[1],
        ),
    ].filter((c): c is Constraint => c !== null);
    return [...constraints, ...fields];
  }, [
    constraints,
    hiring,
    raising,
    industries,
    stages,
    foundedRange,
    teamRange,
  ]);

  const filtered = useMemo(() => {
    const constrained = applyConstraints(startups, activeConstraints);
    return constrained.filter((s) => matchesQuery(s, query));
  }, [startups, activeConstraints, query]);

  const activeLocations = useMemo(
    () =>
      constraints
        .filter((c) => c.id.startsWith("location:"))
        .map((c) => c.label),
    [constraints],
  );

  function handleToggleLocation(location: string) {
    setConstraints((cs) => toggleConstraint(cs, locationConstraint(location)));
  }

  function handleRemoveConstraint(id: string) {
    // Field-filter chips clear their panel selection; everything else (map
    // location pins) is a plain constraint removed by id.
    if (id === "hiring") {
      setHiring(false);
      return;
    }
    if (id === "raising") {
      setRaising(false);
      return;
    }
    if (id === "industries") {
      setIndustries([]);
      return;
    }
    if (id === "stages") {
      setStages([]);
      return;
    }
    if (id === "founded") {
      setFoundedRange(null);
      return;
    }
    if (id === "team") {
      setTeamRange(null);
      return;
    }
    setConstraints((cs) => cs.filter((c) => c.id !== id));
  }

  // A slider back at both domain ends means "no bound" — store null so the
  // field stops constraining and drops its chip.
  function setRange(
    setter: (range: Range | null) => void,
    domain: Range,
    next: Range,
  ) {
    setter(next[0] <= domain[0] && next[1] >= domain[1] ? null : next);
  }

  return {
    filtered,
    activeConstraints,
    activeLocations,
    handleToggleLocation,
    handleRemoveConstraint,
    panel: {
      hiring,
      onHiringChange: setHiring,
      raising,
      onRaisingChange: setRaising,
      industries,
      onIndustriesChange: setIndustries,
      stages,
      onStagesChange: setStages,
      foundedDomain,
      foundedRange: foundedRange ?? foundedDomain,
      onFoundedChange: (r: Range) =>
        setRange(setFoundedRange, foundedDomain, r),
      teamDomain: TEAM_DOMAIN,
      teamRange: teamRange ?? TEAM_DOMAIN,
      onTeamChange: (r: Range) => setRange(setTeamRange, TEAM_DOMAIN, r),
    },
  };
}
