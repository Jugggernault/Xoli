"use client";

// ─── WhatsApp Flow JSON types ─────────────────────────────────────────────────

interface FlowDataSource {
  id: string;
  title: string;
  description?: string;
}

interface FlowComponent {
  type: string;
  text?: string;
  label?: string;
  name?: string;
  "input-type"?: string;
  required?: boolean;
  "data-source"?: FlowDataSource[];
  children?: FlowComponent[];
  "min-date"?: string;
  "max-date"?: string;
  "on-click-action"?: Record<string, unknown>;
  src?: string;
  alt?: string;
  "scale-type"?: string;
  caption?: string;
  "helper-text"?: string;
  "min-value"?: number;
  "max-value"?: number;
  step?: number;
}

interface FlowScreen {
  id: string;
  title?: string;
  layout: {
    type: string;
    children: FlowComponent[];
  };
}

interface FlowJson {
  version: string;
  screens: FlowScreen[];
}

// ─── Individual component renderers ──────────────────────────────────────────

function renderComponent(comp: FlowComponent, key: string | number): React.ReactNode {
  switch (comp.type) {
    case "TextHeading":
      return (
        <p key={key} className="text-[15px] font-bold text-[#111b21] leading-tight">
          {comp.text}
        </p>
      );
    case "TextSubheading":
      return (
        <p key={key} className="text-[13px] font-semibold text-[#111b21]">
          {comp.text}
        </p>
      );
    case "TextBody":
      return (
        <p key={key} className="text-[12px] text-[#667781] leading-snug">
          {comp.text}
        </p>
      );
    case "TextCaption":
      return (
        <p key={key} className="text-[10px] text-[#8696a0]">
          {comp.text}
        </p>
      );
    case "Form":
      return (
        <div key={key} className="space-y-4">
          {comp.children?.map((c, i) => renderComponent(c, `${key}-${i}`))}
        </div>
      );
    case "TextInput":
      return (
        <div key={key} className="space-y-0.5">
          <label className="text-[10px] text-[#008069] font-medium block">
            {comp.label}
            {comp.required && <span className="text-red-500 ml-0.5">*</span>}
          </label>
          <input
            type={comp["input-type"] ?? "text"}
            className="w-full border-b border-[#d1d7db] pb-1 text-[12px] bg-transparent text-[#111b21] placeholder-[#8696a0] outline-none"
            placeholder={comp["helper-text"] ?? comp.label}
            readOnly
          />
        </div>
      );
    case "Dropdown":
    case "OptIn":
      return (
        <div key={key} className="space-y-0.5">
          <label className="text-[10px] text-[#008069] font-medium block">
            {comp.label}
            {comp.required && <span className="text-red-500 ml-0.5">*</span>}
          </label>
          <div className="flex items-center justify-between border-b border-[#d1d7db] pb-1">
            <span className="text-[12px] text-[#8696a0]">Sélectionner…</span>
            <svg width="10" height="10" viewBox="0 0 24 24" fill="#8696a0">
              <path d="M7 10l5 5 5-5z" />
            </svg>
          </div>
        </div>
      );
    case "RadioButtonsGroup":
      return (
        <div key={key} className="space-y-1.5">
          <label className="text-[10px] text-[#008069] font-medium block">
            {comp.label}
            {comp.required && <span className="text-red-500 ml-0.5">*</span>}
          </label>
          <div className="space-y-1">
            {comp["data-source"]?.slice(0, 3).map((opt) => (
              <label key={opt.id} className="flex items-center gap-2 text-[11px] text-[#111b21]">
                <span className="w-3.5 h-3.5 rounded-full border-2 border-[#8696a0] shrink-0" />
                {opt.title}
              </label>
            ))}
            {(comp["data-source"]?.length ?? 0) > 3 && (
              <p className="text-[10px] text-[#8696a0]">
                +{(comp["data-source"]?.length ?? 0) - 3} options…
              </p>
            )}
          </div>
        </div>
      );
    case "CheckboxGroup":
      return (
        <div key={key} className="space-y-1.5">
          <label className="text-[10px] text-[#008069] font-medium block">
            {comp.label}
            {comp.required && <span className="text-red-500 ml-0.5">*</span>}
          </label>
          <div className="space-y-1">
            {comp["data-source"]?.slice(0, 3).map((opt) => (
              <label key={opt.id} className="flex items-center gap-2 text-[11px] text-[#111b21]">
                <span className="w-3.5 h-3.5 rounded border border-[#8696a0] shrink-0" />
                {opt.title}
              </label>
            ))}
          </div>
        </div>
      );
    case "CalendarPicker":
    case "DatePicker":
      return (
        <div key={key} className="space-y-0.5">
          <label className="text-[10px] text-[#008069] font-medium block">
            {comp.label}
            {comp.required && <span className="text-red-500 ml-0.5">*</span>}
          </label>
          <div className="flex items-center justify-between border-b border-[#d1d7db] pb-1">
            <span className="text-[12px] text-[#8696a0]">jj/mm/aaaa</span>
            <svg width="11" height="11" viewBox="0 0 24 24" fill="#8696a0">
              <path d="M19 3h-1V1h-2v2H8V1H6v2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V8h14v11z" />
            </svg>
          </div>
        </div>
      );
    case "Image":
      if (!comp.src) return null;
      return (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={key}
          src={comp.src}
          alt={comp.alt ?? ""}
          className="w-full rounded-lg object-cover max-h-28"
        />
      );
    case "EmbeddedLink":
      return (
        <a key={key} href="#" className="text-[11px] text-[#008069] underline" onClick={(e) => e.preventDefault()}>
          {comp.text}
        </a>
      );
    case "Footer":
      return null; // Rendered separately
    default:
      return null;
  }
}

function findFooter(children: FlowComponent[]): FlowComponent | undefined {
  for (const c of children) {
    if (c.type === "Footer") return c;
    if (c.children) {
      const f = findFooter(c.children);
      if (f) return f;
    }
  }
  return undefined;
}

// ─── Main component ───────────────────────────────────────────────────────────

interface FlowJsonPreviewProps {
  flowJson: string;
}

export function FlowJsonPreview({ flowJson }: FlowJsonPreviewProps) {
  let parsed: FlowJson | null = null;
  try {
    parsed = JSON.parse(flowJson);
  } catch {
    return (
      <div className="flex items-center justify-center h-full text-sm text-muted-foreground">
        JSON invalide
      </div>
    );
  }

  const screens = parsed?.screens ?? [];
  if (screens.length === 0) {
    return (
      <div className="flex items-center justify-center h-full text-sm text-muted-foreground">
        Aucun écran dans ce flux
      </div>
    );
  }

  return (
    <div className="h-full bg-[#f0f2f5] overflow-x-auto">
      <div
        className="flex items-center gap-6 h-full px-8 py-6"
        style={{ minWidth: "max-content" }}
      >
        {screens.map((screen, screenIdx) => {
          const children = screen.layout?.children ?? [];
          const footer = findFooter(children);
          return (
            <div key={screen.id} className="flex items-center gap-6">
              <div className="flex flex-col items-center gap-2 shrink-0">
              {/* Screen label */}
              <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">
                Écran {screenIdx + 1}
              </span>

              {/* Phone frame */}
              <div
                className="relative w-55 bg-white rounded-[24px] shadow-xl overflow-hidden border-[3px] border-gray-800 flex flex-col"
                style={{ height: 420 }}
              >
                {/* WhatsApp status bar */}
                <div className="bg-[#008069] px-3 pt-2 pb-0 shrink-0">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-white text-[9px] font-medium opacity-80">9:41</span>
                    <div className="flex gap-1 opacity-80">
                      <svg width="10" height="10" viewBox="0 0 24 24" fill="white"><path d="M1 9l2 2c4.97-4.97 13.03-4.97 18 0l2-2C16.93 2.93 7.08 2.93 1 9zm8 8l3 3 3-3a4.237 4.237 0 0 0-6 0zm-4-4 2 2a7.074 7.074 0 0 1 10 0l2-2C15.14 9.14 8.87 9.14 5 13z" /></svg>
                      <svg width="10" height="10" viewBox="0 0 24 24" fill="white"><path d="M15.67 4H14V2h-4v2H8.33C7.6 4 7 4.6 7 5.33v15.33C7 21.4 7.6 22 8.33 22h7.33c.74 0 1.34-.6 1.34-1.33V5.33C17 4.6 16.4 4 15.67 4z" /></svg>
                    </div>
                  </div>
                  {/* Flow header */}
                  <div className="flex items-center gap-2 pb-2.5">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="white" className="opacity-80 shrink-0">
                      <path d="M15.41 16.59L10.83 12l4.58-4.59L14 6l-6 6 6 6z" />
                    </svg>
                    <span className="text-white text-[11px] font-semibold truncate">{screen.title ?? "Flow"}</span>
                  </div>
                </div>

                {/* Progress bar */}
                {screens.length > 1 && (
                  <div className="bg-[#008069] px-3 pb-2 flex gap-1 shrink-0">
                    {screens.map((_, i) => (
                      <div
                        key={i}
                        className={`h-0.75 flex-1 rounded-full ${i <= screenIdx ? "bg-white" : "bg-white/30"}`}
                      />
                    ))}
                  </div>
                )}

                {/* Form body */}
                <div className="flex-1 overflow-y-auto px-3 py-3 space-y-3">
                  {children.map((comp, i) =>
                    comp.type !== "Footer" ? renderComponent(comp, i) : null
                  )}
                </div>

                {/* Footer button */}
                {footer && (
                  <div className="px-3 py-2.5 bg-white border-t border-[#f0f2f5] shrink-0">
                    <button className="w-full bg-[#008069] text-white text-[11px] font-semibold py-1.5 rounded-lg">
                      {footer.label ?? "Continuer"}
                    </button>
                  </div>
                )}
              </div>


              </div>

              {/* Arrow to next screen */}
              {screenIdx < screens.length - 1 && (
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="text-muted-foreground shrink-0 mt-5">
                  <path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
