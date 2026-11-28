import type { AnswerOp } from '../engine/answers';
import type { NodeKind } from '../engine/catalog';
import type { ArchDocument } from '../engine/document';
import type { Rule } from '../engine/rules/predicates';
import type { Selector } from '../engine/rules/selector';

/** 解説カードの対象。サービス・枠に加えて、ノードではない概念（SG）も扱う */
export type GuideTopic = NodeKind | 'sg';

export type ServiceGuide = {
  topic: GuideTopic;
  title: string;
  /** 一言で */
  tagline: string;
  /** 身近な例え */
  analogy: string;
  whatItDoes: string[];
  whenToUse: string[];
  /** 何に対して課金されるか */
  pricing: string;
  pitfalls: string[];
  related: GuideTopic[];
};

export type Course = {
  id: string;
  title: string;
  description: string;
  lessons: Lesson[];
};

/** 1 = 具体的に指示しハイライト / 2 = パレットだけハイライト / 3 = 目標のみ */
export type LessonLevel = 1 | 2 | 3;

export type Lesson = {
  id: string;
  title: string;
  level: LessonLevel;
  summary: string;
  goals: string[];
  start: LessonStart;
  steps: Step[];
  quiz: QuizQuestion[];
  wrapUp: string;
};

export type LessonStart =
  | { from: 'empty' }
  | { from: 'document'; doc: ArchDocument }
  /** そのレッスンの完成形から始める */
  | { from: 'lesson'; lessonId: string };

export type Highlight = {
  /** 光らせるパレット項目 */
  palette?: NodeKind[];
  /** 光らせるキャンバス上のノード（置き場所など） */
  nodes?: Selector[];
};

export type Checkpoint = {
  id: string;
  label: string;
  rule: Rule;
};

export type Step = {
  id: string;
  title: string;
  /** 指示文。**太字**、`コード`、- 箇条書き、空行での段落分けが使える */
  instruction: string;
  introduces?: GuideTopic[];
  highlight?: Highlight;
  checkpoints: Checkpoint[];
  hints: string[];
  answer: AnswerOp[];
  why: string;
  badExample?: string;
};

export type QuizQuestion = {
  question: string;
  choices: { text: string; correct: boolean; explanation: string }[];
};

/** 図鑑の「比べて覚える」。迷いやすいサービス・設定の違いを表にする */
export type Comparison = {
  id: string;
  title: string;
  /** 一言で違いを */
  summary: string;
  /** 比べる対象のトピック（図鑑の各ページからリンクする） */
  topics: GuideTopic[];
  /** 表の列見出し（比べる対象） */
  columns: string[];
  /** 表の行。cells は columns と同じ数・順 */
  rows: { label: string; cells: string[] }[];
  /** 選び方の目安 */
  choose: string[];
};

export type GlossaryCategory = 'network' | 'availability' | 'async' | 'security' | 'operation';

/** 用語集の 1 語 */
export type GlossaryTerm = {
  /** URL のアンカーに使う */
  id: string;
  term: string;
  /** 英語の正式名・略称の元など */
  aka?: string;
  category: GlossaryCategory;
  description: string;
  /** 関係するトピック（図鑑へのリンク） */
  topics?: GuideTopic[];
};

/**
 * 図鑑・比較・用語集に添える小さな図。マス目（列・行）に部品を置き、矢印でつなぐ。
 * 部品の位置はマス目の中心。枠（groups）は列・行の範囲を囲む。
 */
export type Diagram = {
  nodes: DiagramNode[];
  edges?: DiagramEdge[];
  groups?: DiagramGroup[];
  /** 図の下に出す一言 */
  caption?: string;
};

/** public / private は札をサブネットの色で塗る */
export type DiagramTone = 'normal' | 'accent' | 'bad' | 'muted' | 'public' | 'private';

export type DiagramNode = {
  id: string;
  /** アイコンにするトピック。省略すると label を書いた札になる */
  topic?: GuideTopic;
  /** アイコンの下（札のときは札の中）に出す文字。\n で改行 */
  label: string;
  col: number;
  row: number;
  tone?: DiagramTone;
};

export type DiagramEdge = {
  from: string;
  to: string;
  label?: string;
  /** bad: 届かない・やってはいけない通信（赤い点線に ✕）/ muted: 補助的な線 */
  tone?: 'normal' | 'accent' | 'bad' | 'muted';
  /** 両向きの矢印 */
  both?: boolean;
  /** 曲げる量（マスの幅に対する割合。正で進行方向の左へ膨らむ） */
  bend?: number;
};

export type DiagramGroup = {
  label: string;
  kind: 'aws' | 'vpc' | 'az' | 'public' | 'private' | 'plain' | 'bad';
  /** 囲む範囲 [始まり, 終わり]（両端を含む） */
  cols: [number, number];
  rows: [number, number];
  /** 強調する（その枠自体が説明の主役のとき） */
  accent?: boolean;
};
