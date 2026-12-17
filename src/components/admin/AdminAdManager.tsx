import React, { useEffect, useState } from 'react';
import { Code2, LayoutTemplate, Loader2, PlayCircle, Save } from 'lucide-react';
import { saveAdSettings } from '../../services/firestoreService';
import { AdSettings, VALIDATION_LIMITS } from '../../types';

interface AdminAdManagerProps {
  settings: AdSettings;
  adminUid: string;
  onSettingsSaved: (updated: AdSettings) => void;
  onNotify: (type: 'success' | 'error' | 'info', title: string, description?: string) => void;
}

export function AdminAdManager({
  settings,
  adminUid,
  onSettingsSaved,
  onNotify,
}: AdminAdManagerProps) {
  const [draft, setDraft] = useState<AdSettings>(settings);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setDraft(settings);
  }, [settings]);

  const updateField = <K extends keyof AdSettings>(key: K, value: AdSettings[K]) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveAdSettings(draft, adminUid);
      onSettingsSaved(draft);
      onNotify(
        'success',
        'Ad slots saved',
        'All mobile banner, direct link, and script placements are updated.'
      );
    } catch (err) {
      onNotify(
        'error',
        'Save failed',
        err instanceof Error ? err.message : 'Check your admin permissions.'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-4 pb-6">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-display text-base font-bold text-white">
          Ad Slots Manager
        </h2>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-lg bg-[#e50914] hover:bg-[#f6121d] disabled:opacity-50 text-white text-xs font-semibold transition-colors whitespace-nowrap"
        >
          {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
          <span>Save All</span>
        </button>
      </div>

      {/* Slot 1: Direct Link / Video Ad Slot */}
      <section className="rounded-xl bg-[#12141d] border border-white/[0.08] p-3.5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <PlayCircle className="w-4 h-4 text-[#e50914] shrink-0" />
            <h3 className="text-xs font-semibold text-white">
              Direct Link / Video Ad Slot
            </h3>
          </div>
          <input
            type="checkbox"
            checked={draft.preRollEnabled}
            onChange={(e) => updateField('preRollEnabled', e.target.checked)}
            className="w-4 h-4 accent-[#e50914]"
          />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => updateField('preRollMode', 'direct_link')}
            className={`py-2 px-2.5 rounded-lg text-xs font-semibold border transition-colors ${
              draft.preRollMode === 'direct_link'
                ? 'bg-[#e50914]/15 border-[#e50914] text-white'
                : 'bg-[#0b0c10] border-white/10 text-[#9ca3af]'
            }`}
          >
            Direct Link
          </button>
          <button
            type="button"
            onClick={() => updateField('preRollMode', 'video')}
            className={`py-2 px-2.5 rounded-lg text-xs font-semibold border transition-colors ${
              draft.preRollMode === 'video'
                ? 'bg-[#e50914]/15 border-[#e50914] text-white'
                : 'bg-[#0b0c10] border-white/10 text-[#9ca3af]'
            }`}
          >
            Video Ad
          </button>
        </div>

        <input
          type="text"
          maxLength={VALIDATION_LIMITS.HEADLINE_MAX}
          value={draft.preRollHeadline}
          onChange={(e) => updateField('preRollHeadline', e.target.value)}
          placeholder="Ad slot headline"
          className="w-full bg-[#0b0c10] border border-white/10 focus:border-[#e50914] rounded-lg px-3 py-2 text-xs text-white focus:outline-none"
        />

        {draft.preRollMode === 'direct_link' ? (
          <input
            type="url"
            value={draft.directLinkUrl}
            onChange={(e) => updateField('directLinkUrl', e.target.value)}
            placeholder="https://your-adsterra-direct-link"
            className="w-full bg-[#0b0c10] border border-white/10 focus:border-[#e50914] rounded-lg px-3 py-2 text-xs font-mono text-white focus:outline-none"
          />
        ) : (
          <div className="space-y-2">
            <input
              type="url"
              value={draft.preRollVideoUrl}
              onChange={(e) => updateField('preRollVideoUrl', e.target.value)}
              placeholder="https://cdn.example.com/ad.mp4"
              className="w-full bg-[#0b0c10] border border-white/10 focus:border-[#e50914] rounded-lg px-3 py-2 text-xs font-mono text-white focus:outline-none"
            />
            <input
              type="url"
              value={draft.preRollVideoClickUrl}
              onChange={(e) => updateField('preRollVideoClickUrl', e.target.value)}
              placeholder="https://sponsor-landing-url (optional)"
              className="w-full bg-[#0b0c10] border border-white/10 focus:border-[#e50914] rounded-lg px-3 py-2 text-xs font-mono text-white focus:outline-none"
            />
          </div>
        )}

        <label className="flex items-center justify-between text-xs text-[#9ca3af]">
          <span>Timer / Skip Delay (sec)</span>
          <input
            type="number"
            min={VALIDATION_LIMITS.PRE_ROLL_MIN_SEC}
            max={VALIDATION_LIMITS.PRE_ROLL_MAX_SEC}
            value={draft.preRollCountdownSec}
            onChange={(e) => updateField('preRollCountdownSec', Number(e.target.value))}
            className="w-16 bg-[#0b0c10] border border-white/10 rounded px-2 py-1 text-right font-mono tabular-nums text-white"
          />
        </label>
      </section>

      {/* Banner Ad Slots */}
      <section className="rounded-xl bg-[#12141d] border border-white/[0.08] p-3.5 space-y-3.5">
        <div className="flex items-center gap-2">
          <LayoutTemplate className="w-4 h-4 text-amber-400 shrink-0" />
          <h3 className="text-xs font-semibold text-white">Banner &amp; Native Slots</h3>
        </div>

        {(
          [
            {
              title: 'Top Banner (320×50)',
              enabledKey: 'topLeaderboardEnabled',
              htmlKey: 'topLeaderboardHtml',
            },
            {
              title: 'Native Ad Slot (300×250)',
              enabledKey: 'inFeedNativeEnabled',
              htmlKey: 'inFeedNativeHtml',
            },
            {
              title: 'Mid Banner (320×100)',
              enabledKey: 'abovePlayerEnabled',
              htmlKey: 'abovePlayerHtml',
            },
            {
              title: 'Bottom Native Banner',
              enabledKey: 'belowPlayerEnabled',
              htmlKey: 'belowPlayerHtml',
            },
            {
              title: 'Sticky Bottom Anchor (320×50)',
              enabledKey: 'mobileAnchorEnabled',
              htmlKey: 'mobileAnchorHtml',
            },
          ] as const
        ).map((slot) => (
          <div key={slot.htmlKey} className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#d1d5db]">{slot.title}</span>
              <input
                type="checkbox"
                checked={draft[slot.enabledKey]}
                onChange={(e) => updateField(slot.enabledKey, e.target.checked)}
                className="w-4 h-4 accent-[#e50914]"
              />
            </div>
            <textarea
              rows={2}
              maxLength={VALIDATION_LIMITS.AD_HTML_MAX}
              value={draft[slot.htmlKey]}
              onChange={(e) => updateField(slot.htmlKey, e.target.value)}
              placeholder="Paste HTML/JS ad code..."
              className="w-full bg-[#0b0c10] border border-white/10 focus:border-[#e50914] rounded-lg px-2.5 py-2 text-[11px] font-mono text-[#e5e7eb] placeholder-[#6b7280] focus:outline-none"
            />
          </div>
        ))}
      </section>

      {/* Global Scripts */}
      <section className="rounded-xl bg-[#12141d] border border-white/[0.08] p-3.5 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Code2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <h3 className="text-xs font-semibold text-white">
              Global Popunder / Social Bar
            </h3>
          </div>
          <input
            type="checkbox"
            checked={draft.enableGlobalScripts}
            onChange={(e) => updateField('enableGlobalScripts', e.target.checked)}
            className="w-4 h-4 accent-[#e50914]"
          />
        </div>

        <textarea
          rows={2}
          maxLength={VALIDATION_LIMITS.AD_HTML_MAX}
          value={draft.globalHeadScript}
          onChange={(e) => updateField('globalHeadScript', e.target.value)}
          placeholder="Global <head> script (Popunder)"
          className="w-full bg-[#0b0c10] border border-white/10 focus:border-[#e50914] rounded-lg px-2.5 py-2 text-[11px] font-mono text-[#e5e7eb] placeholder-[#6b7280] focus:outline-none"
        />

        <textarea
          rows={2}
          maxLength={VALIDATION_LIMITS.AD_HTML_MAX}
          value={draft.globalBodyScript}
          onChange={(e) => updateField('globalBodyScript', e.target.value)}
          placeholder="Global <body> script (Social Bar)"
          className="w-full bg-[#0b0c10] border border-white/10 focus:border-[#e50914] rounded-lg px-2.5 py-2 text-[11px] font-mono text-[#e5e7eb] placeholder-[#6b7280] focus:outline-none"
        />
      </section>

      <button
        type="submit"
        disabled={saving}
        className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#e50914] hover:bg-[#f6121d] disabled:opacity-50 text-white text-sm font-semibold transition-colors"
      >
        {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
        <span>Save Ad Configuration</span>
      </button>
    </form>
  );
}
