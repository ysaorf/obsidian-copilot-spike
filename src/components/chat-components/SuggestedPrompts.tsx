import { useChainType } from "@/aiParams";
import { ChainType } from "@/chainFactory";
import { Button } from "@/components/ui/button";
import { Card, CardTitle, CardContent, CardHeader } from "@/components/ui/card";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { VAULT_VECTOR_STORE_STRATEGY } from "@/constants";
import { useSettingsValue } from "@/settings/model";
import { PlusCircle, TriangleAlert } from "lucide-react";
import React, { useMemo } from "react";

interface NotePrompt {
  title: string;
  prompts: string[];
}
const SUGGESTED_PROMPTS: Record<string, NotePrompt> = {
  activeNote: {
    title: "アクティブなノートのインサイト",
    prompts: [
      `{activeNote}に基づいて、私があなたに尋ねているかのように3つのフォローアップの質問を提供してください。`,
      `{activeNote}はどのような重要な質問に答えていますか？`,
      `{activeNote}を2文で簡単に要約してください。`,
    ],
  },
  quoteNote: {
    title: "ノートリンクチャット",
    prompts: [
      `[[<note>]]に基づいて、次にどのような改善に焦点を当てるべきですか？`,
      `[[<note>]]の要点をまとめてください。`,
      `[[<note>]]の最近の更新を要約してください。`,
      `[[<note>]]の私の文章を批評し、具体的で実行可能なフィードバックをください`,
    ],
  },
  fun: {
    title: "LLMをテスト",
    prompts: [
      `9.11と9.8、どちらが大きいですか？`,
      `世界で最も長い川は何ですか？`,
      `鉛の玉と羽を同じ高さから同時に落とした場合、どちらが先に地面に到達しますか？`,
    ],
  },
  qaVault: {
    title: "Vault Q&A",
    prompts: [
      `私のノートから<topic>についてどのような洞察が得られますか？`,
      `保存されているノートに基づいて<concept>を説明してください。`,
      `私のノートから<topic>に関する重要な詳細を強調してください。`,
      `<topic>に関する私のノートに基づいて、私が尋ねるべきでありながら尋ねていない質問は何ですか？`,
    ],
  },
  copilotPlus: {
    title: "Copilot Plus",
    prompts: [
      `先週の要約を教えて @vault`,
      `<topic>に関する私のノートからの重要なポイントは何ですか @vault`,
      `<url>を10個の箇条書きで要約してください`,
      `@youtube <video_url>`,
      `@websearch AI業界の最新の更新情報は何ですか`,
      `この論文<arxiv_url>からの重要な洞察は何ですか`,
      `この論文[[<note_with_embedded_pdf>]]で提案されている新しい方法は何ですか`,
    ],
  },
};

const PROMPT_KEYS: Record<ChainType, Array<keyof typeof SUGGESTED_PROMPTS>> = {
  [ChainType.LLM_CHAIN]: ["activeNote", "quoteNote", "fun"],
  [ChainType.VAULT_QA_CHAIN]: ["qaVault", "qaVault", "quoteNote"],
  [ChainType.COPILOT_PLUS_CHAIN]: ["copilotPlus", "copilotPlus", "copilotPlus"],
  [ChainType.PROJECT_CHAIN]: ["copilotPlus", "copilotPlus", "copilotPlus"],
};

function getRandomPrompt(chainType: ChainType = ChainType.LLM_CHAIN) {
  const keys = PROMPT_KEYS[chainType] || PROMPT_KEYS[ChainType.LLM_CHAIN];

  // For repeated keys, shuffle once and take multiple items
  const shuffledPrompts: Record<string, string[]> = {};

  return keys.map((key) => {
    if (!shuffledPrompts[key]) {
      shuffledPrompts[key] = [...SUGGESTED_PROMPTS[key].prompts].sort(() => Math.random() - 0.5);
    }
    return {
      title: SUGGESTED_PROMPTS[key].title,
      text: shuffledPrompts[key].pop() || SUGGESTED_PROMPTS[key].prompts[0],
    };
  });
}

interface SuggestedPromptsProps {
  onClick: (text: string) => void;
}

export const SuggestedPrompts: React.FC<SuggestedPromptsProps> = ({ onClick }) => {
  const [chainType] = useChainType();
  const prompts = useMemo(() => getRandomPrompt(chainType), [chainType]);
  const settings = useSettingsValue();
  const indexVaultToVectorStore = settings.indexVaultToVectorStore as VAULT_VECTOR_STORE_STRATEGY;

  return (
    <div className="tw-flex tw-flex-col tw-gap-4">
      <Card className="tw-w-full tw-bg-transparent">
        <CardHeader className="tw-px-2">
          <CardTitle>提案プロンプト</CardTitle>
        </CardHeader>
        <CardContent className="tw-p-2 tw-pt-0">
          <div className="tw-flex tw-flex-col tw-gap-2">
            {prompts.map((prompt, i) => (
              <div
                key={i}
                className="tw-flex tw-justify-between tw-gap-2 tw-rounded-md tw-border tw-border-solid tw-border-border tw-p-2 tw-text-sm"
              >
                <div className="tw-flex tw-flex-col tw-gap-1">
                  <div className="tw-text-muted">{prompt.title}</div>
                  <div>{prompt.text}</div>
                </div>
                <div className="tw-flex tw-h-full tw-items-start">
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        variant="ghost2"
                        size="fit"
                        className="tw-text-muted"
                        onClick={() => onClick(prompt.text)}
                      >
                        <PlusCircle className="tw-size-4" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>チャットに追加</TooltipContent>
                  </Tooltip>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
      {chainType === ChainType.VAULT_QA_CHAIN && (
        <div className="tw-rounded-md tw-border tw-border-solid tw-border-border tw-p-2 tw-text-sm">
          これは検索ベースのQAであることに注意してください。質問には、Vaultに文字通り存在するキーワードと概念を含める必要があります
        </div>
      )}
      {chainType === ChainType.VAULT_QA_CHAIN &&
        indexVaultToVectorStore === VAULT_VECTOR_STORE_STRATEGY.NEVER && (
          <div className="tw-rounded-md tw-border tw-border-solid tw-border-border tw-p-2 tw-text-sm">
            <div>
              <TriangleAlert className="tw-size-4" />{" "}
              自動インデックス戦略がNEVERに設定されています。続行する前に、下の
              <span className="tw-text-accent">インデックスの更新</span> ボタンをクリックするか、
              <span className="tw-text-accent">
                Copilotコマンド: QAのためにVaultをインデックス(更新)
              </span>
              を実行してインデックスを更新してください。
            </div>
          </div>
        )}
    </div>
  );
};
