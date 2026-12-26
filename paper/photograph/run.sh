#!/bin/zsh
# 写真を見て描く。zsh experiments/astronaut/run.sh 作業場所 → Codex（サブスク）。鍵は渡さない
set -e
R=${0:A:h}; D=$1; mkdir -p $D; cp $R/kit/* $R/../../npm/fude.js $R/../../data/astronaut/photo.png $D/
cd $D; P=$(cat $R/prompt.txt)
env -i HOME=$HOME PATH=$PATH USER=$USER TMPDIR=$TMPDIR LANG=en_US.UTF-8 codex exec --ignore-user-config --ephemeral --skip-git-repo-check -s workspace-write --web-search disabled -C $D -m gpt-6.3-astra -c 'model_reasoning_effort="high"' --json -o last.txt -i photo.png -- "$P" < /dev/null > events.jsonl 2> errors.txt
