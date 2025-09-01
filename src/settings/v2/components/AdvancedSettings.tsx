import { SettingItem } from "@/components/ui/setting-item";
import { updateSetting, useSettingsValue } from "@/settings/model";
import React from "react";

export const AdvancedSettings: React.FC = () => {
  const settings = useSettingsValue();

  return (
    <div className="tw-space-y-4">
      {/* Privacy Settings Section */}
      <section>
        <SettingItem
          type="textarea"
          title="ユーザーシステムプロンプト"
          description="すべてのメッセージのシステムプロンプトをカスタマイズします。予期しない動作を引き起こす可能性があります！"
          value={settings.userSystemPrompt}
          onChange={(value) => updateSetting("userSystemPrompt", value)}
          placeholder="ここにシステムプロンプトを入力してください..."
        />

        <div className="tw-space-y-4">
          <SettingItem
            type="switch"
            title="暗号化を有効にする"
            description="APIキーの暗号化を有効にします。"
            checked={settings.enableEncryption}
            onCheckedChange={(checked) => {
              updateSetting("enableEncryption", checked);
            }}
          />

          <SettingItem
            type="switch"
            title="デバッグモード"
            description="デバッグモードでは、いくつかのデバッグメッセージがコンソールに記録されます。"
            checked={settings.debug}
            onCheckedChange={(checked) => {
              updateSetting("debug", checked);
            }}
          />
        </div>
      </section>
    </div>
  );
};
