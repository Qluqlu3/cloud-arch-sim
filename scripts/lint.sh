#!/bin/sh
# 全体の lint と整形の検査（書き換えない）。並列に動かし、1 つでも失敗したら失敗にする
bin=node_modules/.bin

$bin/oxlint --deny-warnings & code=$!
$bin/oxfmt --check & format=$!
$bin/biome lint --error-on-warnings . & css=$!

status=0
wait $code || status=1
wait $format || status=1
wait $css || status=1
exit $status
