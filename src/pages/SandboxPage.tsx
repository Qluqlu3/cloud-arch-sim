import { ReactFlowProvider, useReactFlow } from '@xyflow/react';
import { type ChangeEvent, useMemo, useRef, useState } from 'react';
import { emptyDocument } from '../engine/document';
import { buildModel } from '../engine/model';
import { lint } from '../engine/rules/linter';
import { simulate } from '../engine/simulator/simulate';
import type { Fault } from '../engine/simulator/types';
import {
  DEFAULT_SIM,
  SandboxPanel,
  type SandboxTab,
  type SimSettings,
} from '../panels/SandboxPanel';
import { currentDocument, useCanvasStore } from '../store/canvasStore';
import { downloadJson, loadStored, readJsonFile, SANDBOX_KEY } from '../store/persistence';
import { ToolbarButton } from '../ui/buttons';
import { confirmDialog } from '../ui/confirm';
import { fitBesidePanel } from '../workspace/fit';
import { useDocumentAutosave } from '../workspace/useDocumentAutosave';
import { useExportPng } from '../workspace/useExportPng';
import { useSelectedWithMetrics, useSimNodeClasses } from '../workspace/useSimView';
import { useThrottledDocument } from '../workspace/useThrottledDocument';
import {
  CanvasEmptyHint,
  ToolbarSeparator,
  UndoRedoButtons,
  useAddVpcTemplate,
  Workspace,
} from '../workspace/Workspace';

function Toolbar() {
  const loadDocument = useCanvasStore((s) => s.loadDocument);
  const notify = useCanvasStore((s) => s.notify);
  const isEmpty = useCanvasStore((s) => s.nodes.length === 0);
  const addVpc = useAddVpcTemplate();
  const { fitView } = useReactFlow();
  const fileInput = useRef<HTMLInputElement>(null);
  const exportPng = useExportPng();

  const exportJson = () => {
    const date = new Date().toLocaleDateString('sv-SE'); // ローカル日付の YYYY-MM-DD
    downloadJson(currentDocument(), `aws-arch-${date}.json`);
  };

  const exportImage = async () => {
    const date = new Date().toLocaleDateString('sv-SE');
    try {
      await exportPng(`aws-arch-${date}.png`);
    } catch (err) {
      notify(
        `PNG の書き出しに失敗しました: ${err instanceof Error ? err.message : String(err)}`,
        'error',
      );
    }
  };

  const importJson = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      loadDocument(await readJsonFile(file));
      requestAnimationFrame(() => fitView(SANDBOX_FIT));
      notify(`${file.name} を読み込みました（元に戻すで取り消せます）`);
    } catch (err) {
      notify(
        `読み込みに失敗しました: ${err instanceof Error ? err.message : String(err)}`,
        'error',
      );
    }
  };

  const clearAll = async () => {
    const ok = await confirmDialog({
      title: 'キャンバスをすべて消去しますか？',
      message: '「元に戻す」で取り消せます。',
      confirmLabel: '消去する',
      danger: true,
    });
    if (ok) loadDocument(emptyDocument());
  };

  const addVpcTemplate = () => {
    addVpc();
    // 置いた雛形が左上のパネルに隠れないよう、全体が見える位置に寄せる
    requestAnimationFrame(() => fitView(SANDBOX_FIT));
  };

  return (
    <>
      <UndoRedoButtons />
      <ToolbarSeparator />
      <ToolbarButton onClick={addVpcTemplate}>VPC 雛形を追加</ToolbarButton>
      <ToolbarSeparator />
      <ToolbarButton onClick={exportJson} disabled={isEmpty}>
        書き出し
      </ToolbarButton>
      <ToolbarButton onClick={exportImage} disabled={isEmpty}>
        PNG
      </ToolbarButton>
      <ToolbarButton onClick={() => fileInput.current?.click()}>読み込み</ToolbarButton>
      <input
        ref={fileInput}
        type='file'
        accept='application/json,.json'
        hidden
        onChange={importJson}
      />
      <ToolbarButton onClick={clearAll} disabled={isEmpty}>
        全消去
      </ToolbarButton>
    </>
  );
}

/** サンドボックスのパネルは左上・幅 400px */
const SANDBOX_FIT = fitBesidePanel(400);

function SandboxLayout() {
  useDocumentAutosave(SANDBOX_KEY, () => loadStored(SANDBOX_KEY) ?? emptyDocument(), SANDBOX_FIT);
  const doc = useThrottledDocument();
  const model = useMemo(() => buildModel(doc), [doc]);
  const [tab, setTab] = useState<SandboxTab>('check');
  const [focusedIssue, setFocusedIssue] = useState<string | null>(null);
  const [settings, setSettings] = useState<SimSettings>(DEFAULT_SIM);

  const issues = useMemo(() => lint(model), [model]);
  const sim = useMemo(() => {
    // ユーザーがいなければリクエストの起点がないので計算しない（パネルに案内を出す）
    if (tab !== 'simulate' || !model.nodes.some((n) => n.kind === 'client')) return null;
    const faults: Fault[] = [
      ...(settings.azDown ? [{ type: 'az-down' as const, az: settings.azDown }] : []),
      ...settings.failed.map((f) => ({
        type: 'instance-fail' as const,
        target: { kind: model.byId.get(f.id)?.kind ?? 'client', where: { id: f.id } },
      })),
    ];
    return simulate(model, settings.traffic, faults);
  }, [tab, model, settings]);
  const azNames = useMemo(
    () =>
      [
        ...new Set(model.nodes.filter((n) => n.kind === 'az').map((n) => String(n.config.azName))),
      ].sort(),
    [model],
  );

  const problemIds = useMemo(
    () =>
      new Set(tab === 'check' ? (issues.find((i) => i.id === focusedIssue)?.nodeIds ?? []) : []),
    [tab, issues, focusedIssue],
  );
  const nodeClasses = useSimNodeClasses(sim);
  const selected = useSelectedWithMetrics(sim);

  return (
    <Workspace
      mode='サンドボックス'
      toolbar={<Toolbar />}
      problemIds={problemIds}
      nodeClasses={nodeClasses}
      fitViewOptions={SANDBOX_FIT}
      overlay={
        <>
          {model.nodes.length === 0 && (
            <CanvasEmptyHint>
              <strong>まずは何か置いてみましょう</strong>
              <ol>
                <li>上の「VPC 雛形を追加」で、2 AZ × Public / Private の土台を置く</li>
                <li>左のパレットからサービスをドラッグして配置する</li>
                <li>ノードの縁の点からドラッグして、別のノードへ接続する</li>
              </ol>
            </CanvasEmptyHint>
          )}
          <SandboxPanel
            tab={tab}
            onTab={setTab}
            issues={issues}
            focusedIssue={focusedIssue}
            onFocusIssue={setFocusedIssue}
            settings={settings}
            onSettings={setSettings}
            azNames={azNames}
            sim={sim}
            selected={selected}
          />
        </>
      }
    />
  );
}

export function SandboxPage() {
  return (
    <ReactFlowProvider>
      <SandboxLayout />
    </ReactFlowProvider>
  );
}
