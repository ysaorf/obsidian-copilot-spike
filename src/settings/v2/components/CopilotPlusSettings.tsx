import { AcceptKeyOption } from "@/autocomplete/codemirrorIntegration";
import { WordCompletionManager } from "@/autocomplete/wordCompletion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SettingItem } from "@/components/ui/setting-item";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { ToolSettingsSection } from "./ToolSettingsSection";
import { AUTOCOMPLETE_CONFIG } from "@/constants";
import { cn } from "@/lib/utils";
import { updateSetting, useSettingsValue } from "@/settings/model";
import { HelpCircle, RefreshCw } from "lucide-react";
import { Notice } from "obsidian";
import React, { useState } from "react";

export const CopilotPlusSettings: React.FC = () => {
  const settings = useSettingsValue();
  const currentShortcut = settings.autocompleteAcceptKey || AUTOCOMPLETE_CONFIG.KEYBIND;
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Available key options
  const keyOptions: { value: AcceptKeyOption; label: string }[] = [
    { value: "Tab", label: "Tab" },
    { value: "Space", label: "Space" },
    { value: "ArrowRight", label: "右矢印" },
  ];

  // Handle key option change
  const handleKeyChange = (value: AcceptKeyOption) => {
    updateSetting("autocompleteAcceptKey", value);
    new Notice(`オートコンプリートの受け入れキーを ${value} に設定しました`);
  };

  // Reset to default
  const resetToDefault = () => {
    updateSetting("autocompleteAcceptKey", AUTOCOMPLETE_CONFIG.KEYBIND as AcceptKeyOption);
    new Notice(
      `オートコンプリートの受け入れキーを ${AUTOCOMPLETE_CONFIG.KEYBIND} にリセットしました`
    );
  };

  // Handle refresh word index
  const handleRefreshWordIndex = async () => {
    if (isRefreshing) return;

    setIsRefreshing(true);
    new Notice("単語インデックスを再構築しています...");

    try {
      const wordManager = WordCompletionManager.getInstance(app.vault);
      const result = await wordManager.rescan((progress) => {
        if (progress.processedFiles === progress.totalFiles) {
          new Notice(
            `単語インデックスが完了しました！${progress.processedFiles}個のファイルから${progress.foundWords}個の単語が見つかりました。`
          );
        }
      });

      new Notice(
        `単語インデックスが正常に再構築されました！${result.wordCount}個の一意の単語がインデックス化されました。`
      );
    } catch (error) {
      console.error("単語インデックスの更新に失敗しました:", error);
      new Notice("単語インデックスの更新に失敗しました。詳細はコンソールを確認してください。");
    } finally {
      setIsRefreshing(false);
    }
  };

  return (
    <div className="tw-flex tw-flex-col tw-gap-4">
      <section className="tw-flex tw-flex-col tw-gap-4">
        <div className="tw-flex tw-items-center tw-py-4">
          <Badge variant="secondary" className="tw-text-accent">
            Plusが必要です
          </Badge>
        </div>
        <div className="tw-flex tw-flex-col tw-gap-4">
          <SettingItem
            type="switch"
            title="現在のノートをコンテキストメニューに含める"
            description="AIにメッセージを送信する際、デフォルトで現在のノートをチャットのコンテキストメニューに自動的に含めます。"
            checked={settings.includeActiveNoteAsContext}
            onCheckedChange={(checked) => {
              updateSetting("includeActiveNoteAsContext", checked);
            }}
          />

          <SettingItem
            type="switch"
            title="Markdown内の画像"
            description="Markdownに埋め込まれた画像をテキストと一緒にAIに渡します。多モーダルモデルでのみ機能します。"
            checked={settings.passMarkdownImages}
            onCheckedChange={(checked) => {
              updateSetting("passMarkdownImages", checked);
            }}
          />

          <div className="tw-pt-4 tw-text-xl tw-font-semibold">自律エージェント</div>

          <SettingItem
            type="switch"
            title="自律エージェントを有効にする"
            description="Plusチャットで自律エージェントモードを有効にします。AIが段階的に推論し、使用するツールを自動的に決定するため、複雑なクエリに対する応答の品質が向上します。"
            checked={settings.enableAutonomousAgent}
            onCheckedChange={(checked) => {
              updateSetting("enableAutonomousAgent", checked);
            }}
          />

          {settings.enableAutonomousAgent && (
            <>
              <ToolSettingsSection />
            </>
          )}

          <div className="tw-pt-4 tw-text-xl tw-font-semibold">オートコンプリート</div>

          <SettingItem
            type="switch"
            title="文章のオートコンプリート"
            description={
              <div className="tw-flex tw-items-center tw-gap-1.5">
                <span className="tw-leading-none">
                  入力中にAIによる文章のオートコンプリート候補を表示します
                </span>
              </div>
            }
            checked={settings.enableAutocomplete}
            onCheckedChange={(checked) => updateSetting("enableAutocomplete", checked)}
          />

          <SettingItem
            type="switch"
            title="単語補完"
            description="入力された単語の一部に基づいて、Vaultのコンテンツから補完候補を提案します。トリガーするには最低3文字必要です。"
            checked={settings.enableWordCompletion}
            onCheckedChange={(checked) => {
              updateSetting("enableWordCompletion", checked);
            }}
          />

          <SettingItem
            type="custom"
            title="単語インデックスの管理"
            description="Vaultから新しい単語を含めるために単語インデックスを再構築します。インデックスはプラグインの読み込み時に自動的に構築されます。"
          >
            <Button
              onClick={handleRefreshWordIndex}
              disabled={isRefreshing}
              className="tw-flex tw-items-center tw-gap-2"
            >
              <RefreshCw className={cn("tw-size-4", isRefreshing && "tw-animate-spin")} />
              {isRefreshing ? "再構築中..." : "単語インデックスを更新"}
            </Button>
          </SettingItem>

          <SettingItem
            type="custom"
            title="オートコンプリート候補の受け入れキー"
            description={
              <div className="tw-flex tw-items-center tw-gap-1.5">
                <span className="tw-leading-none">
                  オートコンプリートの候補を受け入れるために使用するキー
                </span>
                <TooltipProvider delayDuration={0}>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <HelpCircle className="tw-size-4" />
                    </TooltipTrigger>
                    <TooltipContent className="tw-flex tw-max-w-96 tw-flex-col tw-gap-2">
                      <div className="tw-text-sm tw-text-muted">
                        候補を受け入れるために使用するキーを選択します。デフォルトは「Tab」です。
                      </div>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </div>
            }
          >
            <div className="tw-flex tw-items-center tw-gap-2">
              <Select value={currentShortcut} onValueChange={handleKeyChange}>
                <SelectTrigger className="tw-w-[180px]">
                  <SelectValue placeholder="キーを選択" />
                </SelectTrigger>
                <SelectContent>
                  {keyOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label === "Right Arrow" ? "右矢印" : option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {currentShortcut && currentShortcut !== AUTOCOMPLETE_CONFIG.KEYBIND && (
                <Button variant="ghost" onClick={resetToDefault} className="tw-h-8 tw-text-xs">
                  デフォルトにリセット
                </Button>
              )}
            </div>
          </SettingItem>

          <SettingItem
            type="switch"
            title="追加のコンテキストを許可"
            description="AIが関連ノートにアクセスして、より関連性の高い候補を提供できるようにします。オフの場合、AIは現在のノートのコンテキストしか見ることができません。"
            checked={settings.allowAdditionalContext}
            onCheckedChange={(checked) => {
              updateSetting("allowAdditionalContext", checked);
            }}
          />
        </div>
      </section>
    </div>
  );
};
