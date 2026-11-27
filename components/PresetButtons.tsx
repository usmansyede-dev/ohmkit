"use client";

export type Preset = {
  id: string;
  label: string;
  /** Optional small colour dot, e.g. for LED colours. */
  swatch?: string;
  /** Optional detail shown after the label, e.g. "2.0 V". */
  detail?: string;
};

type PresetButtonsProps = {
  label: string;
  presets: Preset[];
  /** id of the preset that matches the current input, if any. */
  activeId?: string | null;
  onSelect: (id: string) => void;
};

/** A row of quick-fill buttons, like "Red 2.0 V" or "20 mA". */
export function PresetButtons({ label, presets, activeId, onSelect }: PresetButtonsProps) {
  return (
    <div className="mb-4">
      <p className="mb-1.5 text-xs text-muted">{label}</p>
      <div className="flex flex-wrap gap-1.5">
        {presets.map((preset) => {
          const active = preset.id === activeId;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => onSelect(preset.id)}
              aria-pressed={active}
              className={[
                "flex h-8 items-center gap-1.5 rounded border px-2.5 text-xs transition-colors",
                active
                  ? "border-accent bg-accent-soft text-fg"
                  : "border-border bg-surface text-muted hover:border-border-strong hover:text-fg",
              ].join(" ")}
            >
              {preset.swatch && (
                <span
                  aria-hidden="true"
                  className="size-2.5 rounded-full border border-black/15"
                  style={{ backgroundColor: preset.swatch }}
                />
              )}
              {preset.label}
              {preset.detail && <span className="font-mono text-[11px] opacity-75">{preset.detail}</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
}
