import { PatternMatchingModal } from "@/components/modals/PatternMatchingModal";
import { RebuildIndexConfirmModal } from "@/components/modals/RebuildIndexConfirmModal";
import { SemanticSearchToggleModal } from "@/components/modals/SemanticSearchToggleModal";
import { Button } from "@/components/ui/button";
import { getModelDisplayWithIcons } from "@/components/ui/model-display";
import { SettingItem } from "@/components/ui/setting-item";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { VAULT_VECTOR_STORE_STRATEGIES } from "@/constants";
import { getModelKeyFromModel, updateSetting, useSettingsValue } from "@/settings/model";
import { HelpCircle } from "lucide-react";
import React from "react";

export const QASettings: React.FC = () => {
  const settings = useSettingsValue();

  const handleSetDefaultEmbeddingModel = async (modelKey: string) => {
    if (modelKey !== settings.embeddingModelKey) {
      new RebuildIndexConfirmModal(app, async () => {
        updateSetting("embeddingModelKey", modelKey);
        const VectorStoreManager = (await import("@/search/vectorStoreManager")).default;
        await VectorStoreManager.getInstance().indexVaultToVectorStore();
      }).open();
    }
  };

  // Partitions are automatically managed in v3 (150MB per JSONL partition).
  // Remove UI control; keep handler stub to avoid accidental usage.
  // const handlePartitionsChange = (_value: string) => {};

  return (
    <div className="tw-space-y-4">
      <section>
        <div className="tw-space-y-4">
          {/* Enable Semantic Search (v3) */}
          <SettingItem
            type="switch"
            title="セマンティック検索を有効にする"
            description="意味に基づいたドキュメント検索のためにセマンティック検索を有効にします。無効にすると、高速なレキシカル検索のみが使用されます。埋め込みインデックスを構築するには、「Vaultインデックスの更新」または「Vaultの強制再インデックス」を使用してください。"
            checked={settings.enableSemanticSearchV3}
            onCheckedChange={(checked) => {
              // Show confirmation modal with appropriate message
              new SemanticSearchToggleModal(
                app,
                () => updateSetting("enableSemanticSearchV3", checked),
                checked // true = enabling, false = disabling
              ).open();
            }}
          />

          {/* Embedding Model - Only shown when semantic search is enabled */}
          {settings.enableSemanticSearchV3 && (
            <SettingItem
              type="select"
              title="埋め込みモデル"
              description={
                <div className="tw-space-y-2">
                  <div className="tw-flex tw-items-center tw-gap-1.5">
                    <span className="tw-font-medium tw-leading-none tw-text-accent">
                      セマンティックローカルVault検索を強化します
                    </span>
                    <TooltipProvider delayDuration={0}>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <HelpCircle className="tw-size-4" />
                        </TooltipTrigger>
                        <TooltipContent className="tw-flex tw-max-w-96 tw-flex-col tw-gap-2">
                          <div className="tw-pt-2 tw-text-sm tw-text-muted">
                            このモデルはテキストをベクトル表現に変換し、セマンティック検索と質問応答（QA）機能に不可欠です。埋め込みモデルを変更すると、次のようになります。
                          </div>
                          <ul className="tw-pl-4 tw-text-sm tw-text-muted">
                            <li>Vaultのベクトルインデックスの再構築が必要になります</li>
                            <li>セマンティック検索の品質に影響します</li>
                            <li>質問応答機能のパフォーマンスに影響します</li>
                          </ul>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </div>
                </div>
              }
              value={settings.embeddingModelKey}
              onChange={handleSetDefaultEmbeddingModel}
              options={settings.activeEmbeddingModels.map((model) => ({
                label: getModelDisplayWithIcons(model),
                value: getModelKeyFromModel(model),
              }))}
              placeholder="Model"
            />
          )}

          {/* Auto-Index Strategy */}
          <SettingItem
            type="select"
            title="自動インデックス戦略"
            description={
              <div className="tw-flex tw-items-center tw-gap-1.5">
                <span className="tw-leading-none">
                  Vaultをインデックスするタイミングを決定します。
                </span>
                <TooltipProvider delayDuration={0}>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <HelpCircle className="tw-size-4" />
                    </TooltipTrigger>
                    <TooltipContent>
                      <div className="tw-space-y-2 tw-py-2">
                        <div className="tw-space-y-1">
                          <div className="tw-text-sm tw-text-muted">
                            Vaultをインデックスするタイミングを選択してください:
                          </div>
                          <ul className="tw-list-disc tw-space-y-1 tw-pl-2 tw-text-sm">
                            <li>
                              <div className="tw-flex tw-items-center tw-gap-1">
                                <strong className="tw-inline-block tw-whitespace-nowrap">
                                  しない:
                                </strong>
                                <span>コマンドまたは更新による手動インデックスのみ</span>
                              </div>
                            </li>
                            <li>
                              <div className="tw-flex tw-items-center tw-gap-1">
                                <strong className="tw-inline-block tw-whitespace-nowrap">
                                  起動時:
                                </strong>
                                <span>
                                  プラグインの読み込みまたは再読み込み時にインデックスを更新します
                                </span>
                              </div>
                            </li>
                            <li>
                              <div className="tw-flex tw-items-center tw-gap-1">
                                <strong className="tw-inline-block tw-whitespace-nowrap">
                                  モード切り替え時:
                                </strong>
                                <span>QAモードに入るときに更新します（推奨）</span>
                              </div>
                            </li>
                          </ul>
                        </div>
                        <p className="tw-text-sm tw-text-callout-warning">
                          警告: 有料モデルを使用する大規模なVaultではコストがかかる場合があります
                        </p>
                      </div>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </div>
            }
            value={settings.indexVaultToVectorStore}
            onChange={(value) => {
              updateSetting("indexVaultToVectorStore", value);
            }}
            options={VAULT_VECTOR_STORE_STRATEGIES.map((strategy) => ({
              label: strategy,
              value: strategy,
            }))}
            placeholder="戦略"
          />

          {/* Max Sources */}
          <SettingItem
            type="slider"
            title="最大ソース数"
            description="CopilotはVaultを調べて関連するノートを見つけ、上位N個をLLMに渡します。Nのデフォルトは15です。回答生成ステップに含めるノートを増やしたい場合は、この値を増やしてください。"
            min={1}
            max={128}
            step={1}
            value={settings.maxSourceChunks}
            onChange={(value) => updateSetting("maxSourceChunks", value)}
          />

          {/* Embedding-related settings - Only shown when semantic search is enabled */}
          {settings.enableSemanticSearchV3 && (
            <>
              {/* Requests per Minute */}
              <SettingItem
                type="slider"
                title="1分あたりのリクエスト数"
                description="デフォルトは60です。埋め込みプロバイダーによってレート制限されている場合は、この値を減らしてください。"
                min={10}
                max={60}
                step={10}
                value={Math.min(settings.embeddingRequestsPerMin, 60)}
                onChange={(value) => updateSetting("embeddingRequestsPerMin", value)}
              />

              {/* Embedding batch size */}
              <SettingItem
                type="slider"
                title="埋め込みバッチサイズ"
                description="デフォルトは16です。埋め込みプロバイダーによってレート制限されている場合は、この値を増やしてください。"
                min={1}
                max={128}
                step={1}
                value={settings.embeddingBatchSize}
                onChange={(value) => updateSetting("embeddingBatchSize", value)}
              />

              {/* Number of Partitions */}
              <SettingItem
                type="select"
                title="パーティション数"
                description="Copilotインデックスのパーティション数。デフォルトは1です。大規模なVaultのインデックス作成に問題がある場合は、この値を増やしてください。警告: 変更にはインデックスのクリアと再構築が必要です！"
                value={String(settings.numPartitions || 1)}
                onChange={(value) => updateSetting("numPartitions", Number(value))}
                options={[
                  { label: "1", value: "1" },
                  { label: "2", value: "2" },
                  { label: "4", value: "4" },
                  { label: "8", value: "8" },
                  { label: "16", value: "16" },
                  { label: "32", value: "32" },
                  { label: "40", value: "40" },
                ]}
                placeholder="パーティションを選択"
              />
            </>
          )}

          {/* Lexical Search RAM Limit */}
          <SettingItem
            type="slider"
            title="レキシカル検索RAM制限"
            description="全文検索インデックスの最大RAM使用量。値を低くするとメモリ使用量は少なくなりますが、大規模なVaultでの検索パフォーマンスが制限される場合があります。デフォルトは100MBです。"
            min={20}
            max={1000}
            step={20}
            value={settings.lexicalSearchRamLimit || 100}
            onChange={(value) => updateSetting("lexicalSearchRamLimit", value)}
            suffix=" MB"
          />

          {/* Enable Folder and Graph Boosts */}
          <SettingItem
            type="switch"
            title="フォルダーとグラフのブーストを有効にする"
            description="レキシカル検索結果のフォルダーおよびグラフベースの関連性ブーストを有効にします。無効にすると、フォルダーや接続ベースの調整なしで、純粋なキーワードベースの関連性スコアリングが提供されます。"
            checked={settings.enableLexicalBoosts}
            onCheckedChange={(checked) => updateSetting("enableLexicalBoosts", checked)}
          />

          {/* Exclusions */}
          <SettingItem
            type="custom"
            title="除外"
            description={
              <>
                <p>
                  フォルダー、タグ、ノートのタイトル、またはファイルの拡張子をインデックスから除外します。以前にインデックスされたファイルは、強制的に再インデックスされるまで残ります。
                </p>
              </>
            }
          >
            <Button
              variant="secondary"
              onClick={() =>
                new PatternMatchingModal(
                  app,
                  (value) => updateSetting("qaExclusions", value),
                  settings.qaExclusions,
                  "除外の管理"
                ).open()
              }
            >
              管理
            </Button>
          </SettingItem>

          {/* Inclusions */}
          <SettingItem
            type="custom"
            title="包含"
            description={
              <p>
                指定されたパス、タグ、またはノートのタイトルのみをインデックスします。除外は包含よりも優先されます。以前にインデックスされたファイルは、強制的に再インデックスされるまで残ります。
              </p>
            }
          >
            <Button
              variant="secondary"
              onClick={() =>
                new PatternMatchingModal(
                  app,
                  (value) => updateSetting("qaInclusions", value),
                  settings.qaInclusions,
                  "包含の管理"
                ).open()
              }
            >
              管理
            </Button>
          </SettingItem>

          {/* Enable Obsidian Sync */}
          <SettingItem
            type="switch"
            title="CopilotインデックスのObsidian Syncを有効にする"
            description="有効にすると、セマンティックインデックスが.obsidianに保存され、Obsidian Syncと同期します。無効にすると、Vaultのルートにある.copilot/に保存されます。"
            checked={settings.enableIndexSync}
            onCheckedChange={(checked) => updateSetting("enableIndexSync", checked)}
          />

          {/* Disable index loading on mobile */}
          <SettingItem
            type="switch"
            title="モバイルでのインデックス読み込みを無効にする"
            description="有効にすると、リソースを節約するためにCopilotインデックスがモバイルデバイスに読み込まれなくなります。チャットモードのみが利用可能です。デスクトップ同期からの既存のインデックスは保持されます。モバイルでQAモードを有効にするには、チェックを外してください。"
            checked={settings.disableIndexOnMobile}
            onCheckedChange={(checked) => updateSetting("disableIndexOnMobile", checked)}
          />
        </div>
      </section>
    </div>
  );
};
