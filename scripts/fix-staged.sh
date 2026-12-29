#!/bin/sh
# コミット時に、渡されたファイルを整形し、lint の違反を直せるものは直す。
#
# 同時に書き換えるとファイルが壊れるおそれがあるため、並列に動かす間に書き換えるのは
# oxfmt だけにする。lint は検査だけを行い、違反があったときに限って 1 つずつ直す。
bin=node_modules/.bin

$bin/oxlint --deny-warnings --no-error-on-unmatched-pattern "$@" >/dev/null 2>&1 & code=$!
$bin/biome lint --error-on-warnings --no-errors-on-unmatched "$@" >/dev/null 2>&1 & css=$!
$bin/oxfmt --no-error-on-unmatched-pattern "$@" & format=$!

fix_code=0
fix_css=0
status=0
wait $code || fix_code=1
wait $css || fix_css=1
wait $format || status=1

if [ $fix_code = 1 ]; then
  $bin/oxlint --fix --deny-warnings --no-error-on-unmatched-pattern "$@" || status=1
fi
if [ $fix_css = 1 ]; then
  $bin/biome lint --write --error-on-warnings --no-errors-on-unmatched "$@" || status=1
fi
if [ $fix_code = 1 ] || [ $fix_css = 1 ]; then
  $bin/oxfmt --no-error-on-unmatched-pattern "$@" || status=1
fi
exit $status
