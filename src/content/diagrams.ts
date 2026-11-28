import type { Diagram } from '../learning/types';

/**
 * 図鑑の「比べて覚える」と用語集に添える図。
 * 部品はマス目（col, row）に置く。col・row は 0.5 刻みなどの小数も使える。
 * 文章（comparisons.ts / glossary.ts）と分けて持ち、ID で対応させる。
 */

/** セキュリティグループの連鎖（SG のページと用語「SG の参照」で使う） */
export const SG_CHAIN: Diagram = {
  nodes: [
    { id: 'u', topic: 'client', label: 'ユーザー', col: 0, row: 0 },
    { id: 'alb', topic: 'alb', label: 'ALB\nalb-sg', col: 1.4, row: 0 },
    { id: 'ec2', topic: 'ec2', label: 'EC2\nweb-sg', col: 2.8, row: 0 },
    { id: 'rds', topic: 'rds', label: 'RDS\ndb-sg', col: 4.2, row: 0 },
  ],
  edges: [
    { from: 'u', to: 'alb', label: '443 誰でも' },
    { from: 'alb', to: 'ec2', label: '80 alb-sg から' },
    { from: 'ec2', to: 'rds', label: '3306 web-sg から' },
  ],
  groups: [{ label: 'VPC', kind: 'vpc', cols: [1, 4], rows: [0, 0] }],
  caption:
    '各 SG は「どこからの・どのポートを通すか」の許可リスト。奥へ進むほど手前の SG からだけに絞るので、ユーザーから DB へ直接は届かない',
};

/** 比べて覚える: 列（columns）と同じ順に並べる */
export const COMPARISON_DIAGRAMS: Record<string, Diagram[]> = {
  'alb-nlb': [
    {
      nodes: [
        { id: 'u', topic: 'client', label: 'ユーザー', col: 0, row: 0.5 },
        { id: 'lb', topic: 'alb', label: 'ALB', col: 1, row: 0.5, tone: 'accent' },
        { id: 'a', topic: 'ec2', label: 'API サーバー', col: 2.2, row: 0 },
        { id: 'b', topic: 'ec2', label: '画像サーバー', col: 2.2, row: 1 },
      ],
      edges: [
        { from: 'u', to: 'lb', label: 'HTTPS' },
        { from: 'lb', to: 'a', label: '/api/*' },
        { from: 'lb', to: 'b', label: '/images/*' },
      ],
      caption: 'URL を見て、送る先のサーバー群を選ぶ（L7）',
    },
    {
      nodes: [
        { id: 'u', topic: 'external', label: 'ゲーム機・IoT', col: 0, row: 0.5 },
        { id: 'lb', topic: 'nlb', label: 'NLB\n固定 IP', col: 1, row: 0.5, tone: 'accent' },
        { id: 'a', topic: 'ec2', label: 'サーバー', col: 2.2, row: 0 },
        { id: 'b', topic: 'ec2', label: 'サーバー', col: 2.2, row: 1 },
      ],
      edges: [
        { from: 'u', to: 'lb', label: 'TCP / UDP' },
        { from: 'lb', to: 'a' },
        { from: 'lb', to: 'b' },
      ],
      caption: '中身は見ず、ポート番号だけで速く振り分ける（L4）',
    },
  ],

  'apigw-alb': [
    {
      nodes: [
        { id: 'u', topic: 'client', label: 'ユーザー', col: 0, row: 0 },
        { id: 'gw', topic: 'apigw', label: 'API Gateway', col: 1, row: 0, tone: 'accent' },
        { id: 'fn', topic: 'lambda', label: 'Lambda', col: 2, row: 0 },
        { id: 'db', topic: 'dynamodb', label: 'DynamoDB', col: 3, row: 0 },
      ],
      edges: [
        { from: 'u', to: 'gw' },
        { from: 'gw', to: 'fn' },
        { from: 'fn', to: 'db' },
      ],
      caption: 'VPC の外にあり、リクエストの数だけ課金。後ろは Lambda が定番',
    },
    {
      nodes: [
        { id: 'u', topic: 'client', label: 'ユーザー', col: 0, row: 0.5 },
        { id: 'lb', topic: 'alb', label: 'ALB', col: 1.2, row: 0.5, tone: 'accent' },
        { id: 'a', topic: 'ec2', label: 'EC2', col: 2.3, row: 0 },
        { id: 'b', topic: 'ec2', label: 'EC2', col: 2.3, row: 1 },
      ],
      edges: [
        { from: 'u', to: 'lb' },
        { from: 'lb', to: 'a' },
        { from: 'lb', to: 'b' },
      ],
      groups: [{ label: 'VPC', kind: 'vpc', cols: [1, 3], rows: [0, 1] }],
      caption: 'VPC の中に置き、動いている時間で課金。常に動くサーバーの前に置く',
    },
  ],

  'vpc-exits': [
    {
      nodes: [
        { id: 'u', topic: 'client', label: 'インターネット', col: 0, row: 0 },
        { id: 'gw', topic: 'igw', label: 'IGW', col: 1, row: 0, tone: 'accent' },
        { id: 'w', topic: 'ec2', label: 'Web', col: 2, row: 0 },
      ],
      edges: [
        { from: 'u', to: 'gw', both: true },
        { from: 'gw', to: 'w', both: true },
      ],
      groups: [
        { label: 'VPC', kind: 'vpc', cols: [1, 2], rows: [0, 0] },
        { label: 'Public', kind: 'public', cols: [2, 2], rows: [0, 0] },
      ],
      caption: '外から入る・外へ出る、両方向の出入口',
    },
    {
      nodes: [
        { id: 'x', topic: 'external', label: '外部 API', col: 0, row: 0 },
        { id: 'gw', topic: 'igw', label: 'IGW', col: 1, row: 0 },
        { id: 'nat', topic: 'natgw', label: 'NAT', col: 2, row: 0, tone: 'accent' },
        { id: 's', topic: 'ec2', label: 'サーバー', col: 2, row: 1 },
      ],
      edges: [
        { from: 's', to: 'nat', label: '外へ' },
        { from: 'nat', to: 'gw' },
        { from: 'gw', to: 'x' },
        { from: 'x', to: 's', label: '外からは入れない', tone: 'bad' },
      ],
      groups: [
        { label: 'VPC', kind: 'vpc', cols: [1, 2], rows: [0, 1] },
        { label: 'Public', kind: 'public', cols: [2, 2], rows: [0, 0] },
        { label: 'Private', kind: 'private', cols: [2, 2], rows: [1, 1] },
      ],
      caption: 'Private サブネットから外へ出るだけ。外からは入れない',
    },
    {
      nodes: [
        { id: 's', topic: 'ec2', label: 'サーバー', col: 0, row: 0 },
        { id: 'ep', topic: 'vpce', label: 'エンドポイント', col: 1, row: 0, tone: 'accent' },
        { id: 's3', topic: 's3', label: 'S3', col: 2.2, row: 0 },
      ],
      edges: [
        { from: 's', to: 'ep' },
        { from: 'ep', to: 's3', label: 'AWS の中だけ' },
      ],
      groups: [
        { label: 'VPC', kind: 'vpc', cols: [0, 1], rows: [0, 0] },
        { label: 'Private', kind: 'private', cols: [0, 0], rows: [0, 0] },
      ],
      caption: 'インターネットを通らずに、AWS のサービスへ直接つなぐ',
    },
  ],

  messaging: [
    {
      nodes: [
        { id: 'p', topic: 'ec2', label: 'Web', col: 0, row: 0 },
        { id: 'q', topic: 'sqs', label: 'SQS', col: 1, row: 0, tone: 'accent' },
        { id: 'c', topic: 'ec2', label: 'ワーカー', col: 2, row: 0 },
      ],
      edges: [
        { from: 'p', to: 'q', label: '入れる' },
        { from: 'c', to: 'q', label: '取りに行く' },
      ],
      caption: 'ためておき、受け手が自分のペースで 1 件ずつ取り出す（1 対 1）',
    },
    {
      nodes: [
        { id: 'p', topic: 'ec2', label: '注文', col: 0, row: 1 },
        { id: 't', topic: 'sns', label: 'SNS', col: 1, row: 1, tone: 'accent' },
        { id: 'a', topic: 'sqs', label: '在庫', col: 2, row: 0 },
        { id: 'b', topic: 'lambda', label: '発送', col: 2, row: 1 },
        { id: 'c', topic: 'external', label: 'メール', col: 2, row: 2 },
      ],
      edges: [
        { from: 'p', to: 't' },
        { from: 't', to: 'a' },
        { from: 't', to: 'b' },
        { from: 't', to: 'c' },
      ],
      caption: '同じ通知を、登録した全員へ一斉に配る（1 対 多）',
    },
    {
      nodes: [
        { id: 's3', topic: 's3', label: 'ファイルが\n置かれた', col: 0, row: 0 },
        { id: 'cron', label: '毎日 3:00', col: 0, row: 1 },
        {
          id: 'eb',
          topic: 'eventbridge',
          label: 'EventBridge',
          col: 1.1,
          row: 0.5,
          tone: 'accent',
        },
        { id: 'a', topic: 'lambda', label: 'サムネイル作成', col: 2.2, row: 0 },
        { id: 'b', topic: 'ecs', label: '集計バッチ', col: 2.2, row: 1 },
      ],
      edges: [
        { from: 's3', to: 'eb' },
        { from: 'cron', to: 'eb' },
        { from: 'eb', to: 'a', label: 'ルール A' },
        { from: 'eb', to: 'b', label: 'ルール B' },
      ],
      caption: '出来事や時刻をきっかけに、ルールで振り分けて届ける',
    },
  ],

  databases: [
    {
      nodes: [
        { id: 'app', topic: 'ec2', label: 'アプリ', col: 0, row: 0 },
        { id: 'db', topic: 'rds', label: 'RDS', col: 1.2, row: 0, tone: 'accent' },
        { id: 't', label: '注文 ⋈ 顧客\n表を結合して集計', col: 2.4, row: 0 },
      ],
      edges: [
        { from: 'app', to: 'db', label: 'SQL' },
        { from: 'db', to: 't', tone: 'muted' },
      ],
      caption: 'おなじみのリレーショナル DB（MySQL / PostgreSQL など）',
    },
    {
      nodes: [
        { id: 'app', topic: 'ec2', label: 'アプリ', col: 0, row: 0.5 },
        { id: 'w', topic: 'aurora', label: 'ライター', col: 1.2, row: 0, tone: 'accent' },
        { id: 'r', topic: 'aurora', label: 'リーダー', col: 1.2, row: 1, tone: 'accent' },
        { id: 'st', label: '共有ストレージ\n3 AZ に 6 コピー', col: 2.4, row: 0.5 },
      ],
      edges: [
        { from: 'app', to: 'w', label: '書き込み' },
        { from: 'app', to: 'r', label: '読み取り' },
        { from: 'w', to: 'st', tone: 'muted', both: true },
        { from: 'r', to: 'st', tone: 'muted', both: true },
      ],
      caption: 'RDS と同じように使え、ストレージを共有して速く・止まりにくくしたもの',
    },
    {
      nodes: [
        { id: 'fn', topic: 'lambda', label: 'Lambda', col: 0, row: 0 },
        { id: 'db', topic: 'dynamodb', label: 'DynamoDB', col: 1.2, row: 0, tone: 'accent' },
        { id: 'k', label: 'キー: user#42\n→ カートの中身', col: 2.4, row: 0 },
      ],
      edges: [
        { from: 'fn', to: 'db', label: 'キーで読み書き' },
        { from: 'db', to: 'k', tone: 'muted' },
      ],
      caption: 'サーバーの管理なし。キーを指定した読み書きを、量が増えても同じ速さで',
    },
  ],

  'multiaz-replica': [
    {
      nodes: [
        { id: 'app', topic: 'ec2', label: 'アプリ', col: 0.5, row: 0 },
        { id: 'p', topic: 'rds', label: 'プライマリ', col: 0, row: 1, tone: 'accent' },
        { id: 's', topic: 'rds', label: 'スタンバイ', col: 1, row: 1, tone: 'muted' },
      ],
      edges: [
        { from: 'app', to: 'p', label: '読み書き' },
        { from: 'p', to: 's', label: '同期コピー', tone: 'accent' },
      ],
      groups: [
        { label: 'AZ a', kind: 'az', cols: [0, 0], rows: [1, 1] },
        { label: 'AZ c', kind: 'az', cols: [1, 1], rows: [1, 1] },
      ],
      caption: 'スタンバイは普段は使わない。プライマリが止まると自動で引き継ぐ',
    },
    {
      nodes: [
        { id: 'app', topic: 'ec2', label: 'アプリ', col: 0.5, row: 0 },
        { id: 'p', topic: 'rds', label: 'プライマリ', col: 0, row: 1 },
        { id: 'r', topic: 'rds', label: 'リードレプリカ', col: 1, row: 1, tone: 'accent' },
      ],
      edges: [
        { from: 'app', to: 'p', label: '書き込み' },
        { from: 'app', to: 'r', label: '読み取り' },
        { from: 'p', to: 'r', label: '非同期コピー', tone: 'muted' },
      ],
      caption: '読み取りを別の DB に逃がして、プライマリの負荷を減らす',
    },
  ],

  compute: [
    {
      nodes: [
        { id: 'i', topic: 'ec2', label: 'EC2', col: 0, row: 0.45 },
        { id: 'a', label: 'アプリ', col: 1.2, row: 0, tone: 'accent' },
        { id: 'o', label: 'OS・ミドルウェア', col: 1.2, row: 0.45, tone: 'accent' },
        { id: 'h', label: '仮想サーバー', col: 1.2, row: 0.9, tone: 'muted' },
      ],
      caption: 'オレンジ枠が自分で管理する範囲。OS の更新も自分で',
    },
    {
      nodes: [
        { id: 'i', topic: 'ecs', label: 'ECS', col: 0, row: 0.45 },
        { id: 'a', label: 'アプリ', col: 1.2, row: 0, tone: 'accent' },
        { id: 'o', label: 'コンテナイメージ', col: 1.2, row: 0.45, tone: 'accent' },
        { id: 'h', label: 'OS・サーバー', col: 1.2, row: 0.9, tone: 'muted' },
      ],
      caption: 'コンテナを渡せば、動かすサーバーは AWS が用意する',
    },
    {
      nodes: [
        { id: 'i', topic: 'lambda', label: 'Lambda', col: 0, row: 0.45 },
        { id: 'a', label: '関数のコード', col: 1.2, row: 0, tone: 'accent' },
        { id: 'o', label: 'ランタイム', col: 1.2, row: 0.45, tone: 'muted' },
        { id: 'h', label: 'OS・サーバー', col: 1.2, row: 0.9, tone: 'muted' },
      ],
      caption: 'コードだけ渡す。呼ばれたときだけ動き、その分だけ課金',
    },
  ],

  'read-speed': [
    {
      nodes: [
        { id: 'u', topic: 'client', label: 'ユーザー', col: 0, row: 0 },
        {
          id: 'cf',
          topic: 'cloudfront',
          label: 'CloudFront\n（近くのエッジ）',
          col: 1,
          row: 0,
          tone: 'accent',
        },
        { id: 'o', topic: 's3', label: 'オリジン', col: 2.2, row: 0 },
      ],
      edges: [
        { from: 'u', to: 'cf', label: 'すぐ返る', tone: 'accent' },
        { from: 'cf', to: 'o', label: 'ないときだけ', tone: 'muted' },
      ],
      caption: 'ユーザーの近くで、ファイルや画面をそのまま返す',
    },
    {
      nodes: [
        { id: 'app', topic: 'ec2', label: 'アプリ', col: 0, row: 0.5 },
        { id: 'c', topic: 'elasticache', label: 'ElastiCache', col: 1.2, row: 0, tone: 'accent' },
        { id: 'db', topic: 'rds', label: 'DB', col: 1.2, row: 1 },
      ],
      edges: [
        { from: 'app', to: 'c', label: '① まず見る', tone: 'accent' },
        { from: 'app', to: 'db', label: '② なければ', tone: 'muted' },
      ],
      caption: 'よく使う検索結果をメモリに置き、DB へ行く回数を減らす',
    },
    {
      nodes: [
        { id: 'app', topic: 'ec2', label: 'アプリ', col: 0, row: 0.5 },
        { id: 'w', topic: 'aurora', label: 'ライター', col: 1.2, row: 0 },
        { id: 'r', topic: 'aurora', label: 'リーダー', col: 1.2, row: 1, tone: 'accent' },
        { id: 'more', label: '足りなければ\n増やす', col: 2.3, row: 1, tone: 'muted' },
      ],
      edges: [
        { from: 'app', to: 'w', label: '書き込み' },
        { from: 'app', to: 'r', label: '読み取り' },
        { from: 'r', to: 'more', tone: 'muted' },
      ],
      caption: 'DB そのものを増やして、読み取りを分ける',
    },
  ],

  'sg-waf': [
    {
      nodes: [
        { id: 'u', topic: 'client', label: 'ユーザー', col: 0, row: 0 },
        { id: 'x', label: 'ポート 22\n（SSH）', col: 0, row: 1, tone: 'bad' },
        { id: 'sg', topic: 'sg', label: 'SG', col: 1.2, row: 0.5, tone: 'accent' },
        { id: 'lb', topic: 'alb', label: 'ALB', col: 2.3, row: 0.5 },
      ],
      edges: [
        { from: 'u', to: 'sg', label: '443' },
        { from: 'x', to: 'sg', label: '許可なし', tone: 'bad' },
        { from: 'sg', to: 'lb', label: '通す' },
      ],
      caption: '「どこから・どのポートか」だけを見る。中身は見ない',
    },
    {
      nodes: [
        { id: 'u', topic: 'client', label: 'ユーザー', col: 0, row: 0 },
        { id: 'x', label: "443 で\n' OR 1=1 --", col: 0, row: 1, tone: 'bad' },
        { id: 'waf', topic: 'waf', label: 'WAF', col: 1.2, row: 0.5, tone: 'accent' },
        { id: 'lb', topic: 'alb', label: 'ALB', col: 2.3, row: 0.5 },
      ],
      edges: [
        { from: 'u', to: 'waf', label: 'ふつうの要求' },
        { from: 'x', to: 'waf', label: '攻撃', tone: 'bad' },
        { from: 'waf', to: 'lb', label: '通す' },
      ],
      caption: '同じ 443 番でも、リクエストの中身を見て攻撃を止める',
    },
  ],
};

const EDGE_TO_ORIGIN: Diagram = {
  nodes: [
    { id: 'u1', topic: 'client', label: 'ユーザー（大阪）', col: 0, row: 0 },
    { id: 'u2', topic: 'client', label: 'ユーザー（ロンドン）', col: 0, row: 1 },
    { id: 'e1', topic: 'cloudfront', label: 'エッジ（大阪）', col: 1.2, row: 0, tone: 'accent' },
    {
      id: 'e2',
      topic: 'cloudfront',
      label: 'エッジ（ロンドン）',
      col: 1.2,
      row: 1,
      tone: 'accent',
    },
    { id: 'o', topic: 's3', label: 'オリジン（東京）', col: 2.5, row: 0.5 },
  ],
  edges: [
    { from: 'u1', to: 'e1', label: '近い' },
    { from: 'u2', to: 'e2', label: '近い' },
    { from: 'e1', to: 'o', tone: 'muted' },
    { from: 'e2', to: 'o', tone: 'muted' },
  ],
  caption:
    'ユーザーは近くのエッジから受け取る。エッジに無いときだけ、元データのあるオリジンへ取りに行く',
};

const ROUTES: Diagram = {
  nodes: [
    { id: 'pub', label: 'Public サブネット\n0.0.0.0/0 → IGW', col: 0, row: 0, tone: 'public' },
    { id: 'pri', label: 'Private サブネット\n0.0.0.0/0 → NAT', col: 0, row: 1, tone: 'private' },
    { id: 'nat', topic: 'natgw', label: 'NAT Gateway', col: 1.3, row: 1 },
    { id: 'igw', topic: 'igw', label: 'IGW', col: 1.3, row: 0 },
    { id: 'net', topic: 'client', label: 'インターネット', col: 2.5, row: 0 },
  ],
  edges: [
    { from: 'pub', to: 'igw', tone: 'accent' },
    { from: 'pri', to: 'nat', tone: 'accent' },
    { from: 'nat', to: 'igw' },
    { from: 'igw', to: 'net', both: true },
  ],
  caption:
    'ルートテーブルは「宛先 → 送り先」の表。0.0.0.0/0（VPC の外ぜんぶ）をどこへ送るかで、Public と Private が分かれる',
};

/** 用語集: 用語の id ごと */
export const TERM_DIAGRAMS: Record<string, Diagram> = {
  region: {
    nodes: [
      { id: 'a', label: 'データセンター群', col: 0, row: 0 },
      { id: 'c', label: 'データセンター群', col: 1, row: 0 },
      { id: 'd', label: 'データセンター群', col: 2, row: 0 },
    ],
    groups: [
      { label: 'リージョン（東京）', kind: 'aws', cols: [0, 2], rows: [0, 0], accent: true },
      { label: 'AZ a', kind: 'az', cols: [0, 0], rows: [0, 0] },
      { label: 'AZ c', kind: 'az', cols: [1, 1], rows: [0, 0] },
      { label: 'AZ d', kind: 'az', cols: [2, 2], rows: [0, 0] },
    ],
    caption: '1 つのリージョンの中に、離れた場所にある AZ が複数ある',
  },
  cidr: {
    nodes: [
      { id: 'a', label: '10.0.1.0/24\n256 個', col: 0, row: 0, tone: 'public' },
      { id: 'b', label: '10.0.2.0/24\n256 個', col: 1, row: 0, tone: 'private' },
      { id: 'c', label: '10.0.3.0/24\n256 個', col: 2, row: 0, tone: 'private' },
    ],
    groups: [{ label: 'VPC 10.0.0.0/16（約 6.5 万個）', kind: 'vpc', cols: [0, 2], rows: [0, 0] }],
    caption: '/ の後ろの数字が大きいほど範囲は狭い。サブネットは VPC の範囲を小分けにしたもの',
  },
  'route-table': ROUTES,
  'default-route': ROUTES,
  'public-subnet': {
    nodes: [
      { id: 'u', topic: 'client', label: 'インターネット', col: 0, row: 0.5 },
      { id: 'gw', topic: 'igw', label: 'IGW', col: 1, row: 0.5 },
      { id: 'w', topic: 'ec2', label: 'Web', col: 2.2, row: 0 },
      { id: 'd', topic: 'rds', label: 'DB', col: 2.2, row: 1 },
    ],
    edges: [
      { from: 'u', to: 'gw' },
      { from: 'gw', to: 'w', label: '届く' },
      { from: 'gw', to: 'd', label: '届かない', tone: 'bad' },
    ],
    groups: [
      { label: 'VPC', kind: 'vpc', cols: [1, 3], rows: [0, 1] },
      { label: 'Public', kind: 'public', cols: [2, 3], rows: [0, 0] },
      { label: 'Private', kind: 'private', cols: [2, 3], rows: [1, 1] },
    ],
    caption: 'IGW へのルートがあるのが Public。無いのが Private で、外から直接は入れない',
  },
  'osi-layer': {
    nodes: [
      { id: 'h', label: 'GET /api/users\nHost: shop.example', col: 0, row: 0 },
      { id: 'alb', topic: 'alb', label: 'ALB（L7）', col: 1.5, row: 0, tone: 'accent' },
      { id: 't', label: 'TCP 宛先ポート 443', col: 0, row: 1 },
      { id: 'nlb', topic: 'nlb', label: 'NLB（L4）', col: 1.5, row: 1, tone: 'accent' },
    ],
    edges: [
      { from: 'h', to: 'alb', label: '中身まで読む' },
      { from: 't', to: 'nlb', label: '宛先だけ見る' },
    ],
    caption: 'L7 は HTTP の中身（URL・ヘッダー）まで見る。L4 は IP アドレスとポート番号だけを見る',
  },
  'edge-location': EDGE_TO_ORIGIN,
  origin: EDGE_TO_ORIGIN,
  redundancy: {
    nodes: [
      { id: 'lb', topic: 'alb', label: 'ALB', col: 0.5, row: 0 },
      { id: 'a', topic: 'ec2', label: 'Web', col: 0, row: 1 },
      { id: 'c', topic: 'ec2', label: 'Web', col: 1, row: 1 },
    ],
    edges: [
      { from: 'lb', to: 'a' },
      { from: 'lb', to: 'c' },
    ],
    groups: [
      { label: 'AZ a', kind: 'az', cols: [0, 0], rows: [1, 1] },
      { label: 'AZ c', kind: 'az', cols: [1, 1], rows: [1, 1] },
    ],
    caption: '同じ役割のものを複数（別々の AZ に）置き、1 つ止まっても続けられるようにする',
  },
  spof: {
    nodes: [
      { id: 'u', topic: 'client', label: 'ユーザー', col: 0, row: 0 },
      { id: 'lb', topic: 'alb', label: 'ALB', col: 1, row: 0 },
      { id: 'w', topic: 'ec2', label: 'Web が 1 台だけ', col: 2, row: 0, tone: 'bad' },
      { id: 'd', topic: 'rds', label: 'DB', col: 3, row: 0 },
    ],
    edges: [
      { from: 'u', to: 'lb' },
      { from: 'lb', to: 'w' },
      { from: 'w', to: 'd' },
    ],
    caption: 'ここが止まると全体が止まる、という 1 か所。2 つ以上にして無くす',
  },
  failover: {
    nodes: [
      { id: 'app', topic: 'ec2', label: 'アプリ', col: 0.5, row: 0 },
      { id: 'p', topic: 'rds', label: 'プライマリ（障害）', col: 0, row: 1, tone: 'bad' },
      { id: 's', topic: 'rds', label: 'スタンバイ → 昇格', col: 1, row: 1, tone: 'accent' },
    ],
    edges: [
      { from: 'app', to: 'p', tone: 'bad' },
      { from: 'app', to: 's', label: '自動で切り替え', tone: 'accent' },
    ],
    groups: [
      { label: 'AZ a', kind: 'az', cols: [0, 0], rows: [1, 1] },
      { label: 'AZ c', kind: 'az', cols: [1, 1], rows: [1, 1] },
    ],
    caption: '動いている側が止まったら、予備に自動で切り替えて処理を続ける',
  },
  'health-check': {
    nodes: [
      { id: 'lb', topic: 'alb', label: 'ALB', col: 0, row: 0.5, tone: 'accent' },
      { id: 'a', topic: 'ec2', label: '200 OK', col: 1.3, row: 0 },
      { id: 'b', topic: 'ec2', label: '応答なし', col: 1.3, row: 1, tone: 'bad' },
    ],
    edges: [
      { from: 'lb', to: 'a', label: '送る' },
      { from: 'lb', to: 'b', label: '外す', tone: 'bad' },
    ],
    caption: '定期的に「元気？」と確かめ、応答しない宛先にはリクエストを送らない',
  },
  'scale-out': {
    nodes: [
      { id: 'a', topic: 'ec2', label: 't3.small', col: 0, row: 0 },
      { id: 'b', topic: 'ec2', label: 't3.small', col: 1, row: 0 },
      { id: 'c', topic: 'ec2', label: '追加', col: 2, row: 0, tone: 'accent' },
      { id: 's', topic: 'ec2', label: 't3.small', col: 0, row: 1 },
      { id: 'l', topic: 'ec2', label: 't3.xlarge', col: 2, row: 1, tone: 'accent' },
    ],
    edges: [{ from: 's', to: 'l', label: '大きくする' }],
    groups: [
      { label: 'スケールアウト（台数を増やす）', kind: 'plain', cols: [0, 2], rows: [0, 0] },
      { label: 'スケールアップ（1 台を大きく）', kind: 'plain', cols: [0, 2], rows: [1, 1] },
    ],
    caption: 'クラウドではスケールアウトが基本。止めずに増減でき、1 台壊れても残りで続けられる',
  },
  'cache-hit': {
    nodes: [
      { id: 'app', topic: 'ec2', label: 'アプリ', col: 0, row: 0.5 },
      { id: 'c', topic: 'elasticache', label: 'キャッシュ', col: 1.3, row: 0, tone: 'accent' },
      { id: 'db', topic: 'rds', label: 'DB', col: 1.3, row: 1 },
    ],
    edges: [
      { from: 'app', to: 'c', label: 'ヒット: 速い', tone: 'accent' },
      { from: 'app', to: 'db', label: 'ミス: DB へ', tone: 'muted' },
    ],
    caption: 'ヒット率 = キャッシュに答えがあった割合。高いほど DB の負荷が減る',
  },
  'replication-lag': {
    nodes: [
      { id: 'app', topic: 'ec2', label: 'アプリ', col: 0.5, row: 0 },
      { id: 'p', topic: 'rds', label: 'プライマリ（新）', col: 0, row: 1 },
      { id: 'r', topic: 'rds', label: 'レプリカ（少し古い）', col: 1, row: 1, tone: 'accent' },
    ],
    edges: [
      { from: 'app', to: 'p', label: '書き込み' },
      { from: 'p', to: 'r', label: '遅れてコピー', tone: 'muted' },
      { from: 'app', to: 'r', label: '直後に読む' },
    ],
    caption: '書いた直後にレプリカから読むと、まだ反映されていないことがある',
  },
  'loose-coupling': {
    nodes: [
      { id: 'a1', topic: 'ec2', label: 'Web', col: 0, row: 0 },
      { id: 'b1', topic: 'ec2', label: '処理（停止中）', col: 2, row: 0, tone: 'bad' },
      { id: 'a2', topic: 'ec2', label: 'Web', col: 0, row: 1 },
      { id: 'q', topic: 'sqs', label: 'SQS', col: 1, row: 1, tone: 'accent' },
      { id: 'b2', topic: 'ec2', label: '処理（停止中）', col: 2, row: 1, tone: 'muted' },
    ],
    edges: [
      { from: 'a1', to: 'b1', label: '失敗する', tone: 'bad' },
      { from: 'a2', to: 'q', label: '受け付ける' },
      { from: 'b2', to: 'q', label: '復旧後に取る', tone: 'muted' },
    ],
    groups: [
      { label: '直接つなぐ（密結合）', kind: 'bad', cols: [0, 2], rows: [0, 0] },
      { label: '間に SQS を挟む（疎結合）', kind: 'plain', cols: [0, 2], rows: [1, 1] },
    ],
    caption: '相手が止まっていても、こちらは受け付けを続けられる',
  },
  'visibility-timeout': {
    nodes: [
      { id: 'q', topic: 'sqs', label: 'SQS', col: 0, row: 0.5 },
      { id: 'a', topic: 'ec2', label: 'ワーカー A\n処理中', col: 1.4, row: 0, tone: 'accent' },
      { id: 'b', topic: 'ec2', label: 'ワーカー B', col: 1.4, row: 1 },
    ],
    edges: [
      { from: 'q', to: 'a', label: '受け取る' },
      { from: 'q', to: 'b', label: 'その間は見えない', tone: 'bad' },
    ],
    caption:
      '受け取ったメッセージは、一定時間ほかの受け手から見えなくなる。時間内に削除しないと再び配られる',
  },
  dlq: {
    nodes: [
      { id: 'q', topic: 'sqs', label: 'キュー', col: 0, row: 0.5 },
      { id: 'w', topic: 'lambda', label: '処理', col: 1.3, row: 0 },
      { id: 'd', topic: 'sqs', label: 'DLQ', col: 1.3, row: 1, tone: 'accent' },
    ],
    edges: [
      { from: 'q', to: 'w', label: '何度も失敗' },
      { from: 'q', to: 'd', label: '回数を超えたら移す', tone: 'accent' },
    ],
    caption: '処理できないメッセージを別のキューへ隔離し、ほかの処理を詰まらせない',
  },
  fanout: COMPARISON_DIAGRAMS.messaging?.[1] ?? { nodes: [] },
  'sg-reference': SG_CHAIN,
  oac: {
    nodes: [
      { id: 'u', topic: 'client', label: 'ユーザー', col: 0, row: 0.6 },
      { id: 'cf', topic: 'cloudfront', label: 'CloudFront', col: 1.2, row: 0 },
      { id: 's3', topic: 's3', label: 'S3（非公開）', col: 2.4, row: 0.6, tone: 'accent' },
    ],
    edges: [
      { from: 'u', to: 'cf' },
      { from: 'cf', to: 's3', label: 'OAC で許可', tone: 'accent' },
      { from: 'u', to: 's3', label: '直接は届かない', tone: 'bad' },
    ],
    caption: 'S3 は非公開のまま、CloudFront からのアクセスだけを許可する',
  },
  'event-driven': COMPARISON_DIAGRAMS.messaging?.[2] ?? { nodes: [] },
};
