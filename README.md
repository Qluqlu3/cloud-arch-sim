# AWS Arch Sim

AWS サービスをボックスとして D&D で配置・接続し、構成図を作って学ぶシミュレーター。
設計は [docs/DESIGN.md](docs/DESIGN.md)（全体）と [docs/LEARNING.md](docs/LEARNING.md)（学習モード・ビジュアル刷新）を参照。

demolition リポジトリ（`aws-arch-sim/`）から履歴ごと切り出したリポジトリ。

## 起動

```bash
cd cloud-arch-sim
pnpm install
pnpm dev        # http://localhost:5173
```

## コマンド

| コマンド | 内容 |
|---|---|
| `pnpm dev` | 開発サーバー |
| `pnpm build` | 型チェック + 本番ビルド（`dist/`） |
| `pnpm test` | engine / store の単体テスト |
| `pnpm typecheck` | 型チェック |
| `pnpm check` | lint と format（自動修正）。TS / JS は Oxlint、CSS は Biome、整形は Oxfmt |
| `pnpm lint` | lint と format の検査だけ（書き換えない） |
| `pnpm typos` | 英単語のスペルミスの検査（typos） |
| `pnpm links` | Markdown のリンク切れの検査（lychee。通信が要る） |

git フック（`.pre-commit-config.yaml`、実行は prek）が、コミット時に typos・Oxlint・Biome（CSS の lint）・Oxfmt、push 時にそれらの全体検査と型チェック・テストを実行する。
コミット時に自動修正が入るとコミットは止まるので、差分を確認して `git add` し直す。
typos と lychee は、初回の実行時に prek が固定したバージョンを取得する。
フックは `pnpm install` したときにインストールされる。

## UI

基礎部品は Chakra UI v3、画面の配置とキャンバスは CSS Modules。方針は [DESIGN.md の 2 章](docs/DESIGN.md#ui-の方針chakra-ui-への移行後) を参照。

## 実装状況

- [x] フェーズ 1: サンドボックス（D&D 配置、VPC / AZ / サブネットの入れ子、接続、設定編集、SG、undo/redo、自動保存、JSON 入出力）
- [x] フェーズ 2: ビジュアル刷新（立体シェイプ・公式アイコン）
- [x] フェーズ 3: 判定エンジン
- [x] フェーズ 4: 学習モードの枠組み（コース 0 の 5 レッスンを収録）
- [x] フェーズ 5: 学習コンテンツ（全 8 コース・34 レッスン、サービス解説 31 件）
- [x] フェーズ 6: 問題モード（5 問、月額コストの概算と予算判定）
- [x] フェーズ 7: シミュレーター・インシデントモード（5 件）
- [x] フェーズ 8: 仕上げ（ベストプラクティスの Linter、サンドボックスのシミュレーション、PNG 書き出し、画面ごとの分割読み込み、トップの進み具合）
