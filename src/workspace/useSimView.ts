import { useMemo } from 'react';
import type { SimResult } from '../engine/simulator/types';
import type { SelectedNode } from '../incidents/IncidentPanel';
import { useSelectedService } from '../store/hooks';

/** シミュレーション結果の状態（ok / warn / crit / down）を、ノードに付ける class にする */
export function useSimNodeClasses(sim: SimResult | null): ReadonlyMap<string, string> {
  return useMemo(
    () =>
      new Map(
        Object.values(sim?.nodes ?? {})
          .filter((m) => m.status !== 'idle')
          .map((m) => [m.nodeId, `sim-${m.status}`]),
      ),
    [sim],
  );
}

/** 選択中のサービスに、シミュレーション結果のメトリクスを添える */
export function useSelectedWithMetrics(sim: SimResult | null): SelectedNode | null {
  const selectedService = useSelectedService();
  return useMemo(
    () =>
      selectedService ? { ...selectedService, metrics: sim?.nodes[selectedService.id] } : null,
    [selectedService, sim],
  );
}
