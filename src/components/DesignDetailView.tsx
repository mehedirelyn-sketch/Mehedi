import React, { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Maximize2, Minimize2 } from 'lucide-react';
import { DESIGN_TEMPLATES, createStarterInvitationFromTemplate } from '../data/designs';
import type { DesignTemplate, OpeningStyle } from '../types/invitation';
import { CardArtwork3D } from './CardArtwork3D';
import { InvitationPlayer } from './InvitationPlayer';

const CHIITRA_LOGO_PNG =
  '/assets/aistudio/409447392_122127171338059765_4038010136626463260_n__1__7b4ba4c7.png';

interface DesignDetailViewProps {
  designId: string;
  initialPaletteId?: string;
  initialOpeningStyle?: OpeningStyle;
  onBackToDesigns: () => void;
  onOpenDesign: (designId: string) => void;
  onOpenStudio: () => void;
  onCustomizeTemplate: (
    template: DesignTemplate,
    paletteId: string,
    openingStyle: OpeningStyle
  ) => void;
}

export const DesignDetailView: React.FC<DesignDetailViewProps> = ({
  designId,
  initialPaletteId,
  initialOpeningStyle,
  onBackToDesigns,
  onOpenDesign,
  onOpenStudio,
  onCustomizeTemplate,
}) => {
  const template = useMemo(
    () => DESIGN_TEMPLATES.find((d) => d.id === designId) || DESIGN_TEMPLATES[0],
    [designId]
  );

  const [paletteId, setPaletteId] = useState(
    () => initialPaletteId || template.palettes[0].id
  );
  const [openingStyle, setOpeningStyle] = useState<OpeningStyle>(
    () => initialOpeningStyle || template.defaultOpening
  );
  const [fullScreenPreview, setFullScreenPreview] = useState(false);

  React.useEffect(() => {
    setPaletteId(initialPaletteId || template.palettes[0].id);
    setOpeningStyle(initialOpeningStyle || template.defaultOpening);
  }, [template, initialPaletteId, initialOpeningStyle]);

  const activePalette = useMemo(
    () => template.palettes.find((p) => p.id === paletteId) || template.palettes[0],
    [template, paletteId]
  );

  const liveSampleInvitation = useMemo(
    () =>
      createStarterInvitationFromTemplate(template, {
        paletteId: activePalette.id,
        openingStyle,
      }),
    [template, activePalette.id, openingStyle]
  );

  const relatedDesigns = useMemo(
    () => DESIGN_TEMPLATES.filter((d) => d.id !== template.id).slice(0, 4),
    [template.id]
  );

  if (fullScreenPreview) {
    return (
      <div className="relative min-h-screen bg-[#120E0D]">
        <button
          type="button"
          onClick={() => setFullScreenPreview(false)}
          className="fixed top-4 right-4 z-50 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white/95 text-[#1A1514] text-xs font-semibold shadow-lg hover:bg-white"
        >
          <Minimize2 className="w-3.5 h-3.5" />
          <span>Exit Full Screen</span>
        </button>
        <InvitationPlayer invitation={liveSampleInvitation} mode="fullscreen" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FBF7F0] text-[#1A1311]">
      {/* TOP BAR CONTRACT */}
      <header className="sticky top-0 z-40 bg-[#1D0910]/95 text-[#FAF5EC] backdrop-blur-md border-b border-[#DFB668]/25">
        <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 h-16 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={onBackToDesigns}
            className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0"
          >
            <div className="bg-white/95 rounded-lg p-0.5 shrink-0">
              <img
                src={CHIITRA_LOGO_PNG}
                alt="Chiitra logo"
                className="h-9 w-9 object-contain"
              />
            </div>
            <span className="font-display text-xl font-semibold tracking-tight text-[#FAF5EC]">
              Chiitra · চিত্রা
            </span>
          </button>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#E5DACE]">
            <button
              type="button"
              onClick={onBackToDesigns}
              className="hover:text-[#DFB668] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
            >
              All Designs
            </button>
            <span className="text-[#DFB668]/50">/</span>
            <span className="text-[#DFB668] capitalize whitespace-nowrap shrink-0">
              {template.tier} · {template.name}
            </span>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={onOpenStudio}
              className="px-4 py-2 text-xs font-semibold text-[#1D0910] bg-[#DFB668] rounded-lg hover:bg-[#E7C682] transition-colors whitespace-nowrap shrink-0"
            >
              Client Studio
            </button>
          </div>
        </div>
      </header>

      <main className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 py-10 lg:py-14 space-y-16">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-xs text-[#6B5D57]">
          <button
            type="button"
            onClick={onBackToDesigns}
            className="inline-flex items-center gap-1 hover:text-[#1A1514] hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Designs</span>
          </button>
          <span>›</span>
          <span className="capitalize">{template.tier}</span>
          <span>›</span>
          <span className="text-[#1A1514] font-medium">{template.name}</span>
        </div>

        {/* MAIN SPLIT: LEFT LIVE INTERACTIVE SAMPLE + RIGHT DESIGN SPECS */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* LEFT: LIVE INTERACTIVE SAMPLE */}
          <div className="lg:col-span-5 xl:col-span-4 flex flex-col items-center space-y-5">
            <div className="w-full max-w-[380px] flex items-center justify-between text-xs text-[#6B5D57]">
              <span>Live sample · Click to open</span>
              <button
                type="button"
                onClick={() => setFullScreenPreview(true)}
                className="inline-flex items-center gap-1 font-medium text-[#7C1D2E] hover:underline"
              >
                <Maximize2 className="w-3.5 h-3.5" />
                <span>See it full screen</span>
              </button>
            </div>

            <InvitationPlayer invitation={liveSampleInvitation} mode="phone" />

            {/* Colour Swatches & Opening Switcher Below Phone */}
            <div className="w-full max-w-[380px] bg-white p-4 rounded-xl border border-[#E5DDD4] space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-[#5A4E4A]">Colour Palette</span>
                <div className="flex items-center gap-2 flex-wrap justify-end">
                  {template.palettes.map((pal) => {
                    const isSel = pal.id === activePalette.id;
                    return (
                      <button
                        key={pal.id}
                        type="button"
                        onClick={() => setPaletteId(pal.id)}
                        className={`px-2.5 py-1 rounded-md text-[11px] font-medium border flex items-center gap-1.5 ${
                          isSel
                            ? 'bg-[#1A1514] text-white border-[#1A1514]'
                            : 'bg-[#FAF9F6] text-[#1A1514] border-[#DDD3C8]'
                        }`}
                      >
                        <span
                          className="w-3 h-3 rounded-full border border-white/40"
                          style={{ backgroundColor: pal.bg }}
                        />
                        <span>{pal.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#F1ECE6]">
                <span className="text-xs font-medium text-[#5A4E4A]">Opening</span>
                <div className="flex items-center gap-1.5 flex-wrap justify-end">
                  {template.availableOpenings.map((op) => (
                    <button
                      key={op.id}
                      type="button"
                      onClick={() => setOpeningStyle(op.id)}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-medium border ${
                        openingStyle === op.id
                          ? 'bg-[#7C1D2E] text-white border-[#7C1D2E]'
                          : 'bg-[#FAF9F6] text-[#1A1514] border-[#DDD3C8]'
                      }`}
                    >
                      {op.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT: EDITORIAL DESIGN DETAILS & PURCHASE / CUSTOMIZE MODULE */}
          <div className="lg:col-span-7 xl:col-span-8 space-y-7">
            <div className="space-y-3">
              <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#7C1D2E]">
                {template.tier} · {template.category}
              </p>
              <h1 className="font-display text-4xl lg:text-5xl font-semibold text-[#1A1514]">
                {template.name}
              </h1>
              <p className="text-lg text-[#4E4440] font-display italic">
                {template.subtitle}
              </p>
            </div>

            <p className="text-base leading-relaxed text-[#4E4440] max-w-[74ch]">
              {template.description} Every section inside—from the blessing and both families to
              each celebration card, Google Maps link, dress code swatches, and RSVP—follows this
              bespoke wedding card aesthetic in English, বাংলা, or both with an instant switcher.
            </p>

            {/* Pricing & Spec Table */}
            <div className="bg-white rounded-xl border border-[#E5DDD4] p-6 space-y-5">
              <div className="flex items-baseline justify-between gap-4 pb-4 border-b border-[#F1ECE6]">
                <div>
                  <span className="font-mono-tabular text-3xl font-semibold text-[#1A1514]">
                    ৳{template.priceBdt.toLocaleString()}
                  </span>
                  <p className="text-xs text-[#6B5D57] mt-1">
                    One payment · No subscription · Link stays live
                  </p>
                </div>
                <span className="text-xs font-medium text-[#7C1D2E]">
                  Ready instantly after editing
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                <div>
                  <p className="text-[#7A6B64]">Opening</p>
                  <p className="font-semibold text-[#1A1514] mt-0.5">
                    {template.availableOpenings.map((o) => o.label).join(' / ')}
                  </p>
                </div>
                <div>
                  <p className="text-[#7A6B64]">Colours</p>
                  <p className="font-semibold text-[#1A1514] mt-0.5">
                    {template.palettes.length} curated palettes
                  </p>
                </div>
                <div>
                  <p className="text-[#7A6B64]">Your Story</p>
                  <p className="font-semibold text-[#1A1514] mt-0.5">Included</p>
                </div>
                <div>
                  <p className="text-[#7A6B64]">Languages</p>
                  <p className="font-semibold text-[#1A1514] mt-0.5">English &amp; বাংলা</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() =>
                    onCustomizeTemplate(template, activePalette.id, openingStyle)
                  }
                  className="flex-1 min-w-[220px] py-3.5 px-6 rounded-lg text-sm font-semibold bg-[#7C1D2E] text-white hover:bg-[#641524] transition-colors inline-flex items-center justify-center gap-2"
                >
                  <span>Customize &amp; Sell This Design</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setFullScreenPreview(true)}
                  className="py-3.5 px-5 rounded-lg text-sm font-medium border border-[#DDD3C8] bg-[#FAF9F6] text-[#1A1514] hover:bg-[#EFE9E0] inline-flex items-center gap-2"
                >
                  <Maximize2 className="w-4 h-4" />
                  <span>Full View</span>
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-4 text-xs text-[#6B5D57] pt-1">
                {['Free preview until published', 'Edit details any time', 'Personal guest links included'].map(
                  (note) => (
                    <span key={note} className="inline-flex items-center gap-1.5">
                      <Check className="w-3.5 h-3.5 text-[#7C1D2E]" />
                      <span>{note}</span>
                    </span>
                  )
                )}
              </div>
            </div>
          </div>
        </div>

        {/* YOU MAY ALSO LOVE */}
        <section className="pt-8 border-t border-[#E5DDD4] space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl font-semibold text-[#1A1514]">
              You May Also Love
            </h2>
            <button
              type="button"
              onClick={onBackToDesigns}
              className="text-xs font-semibold text-[#7C1D2E] hover:underline"
            >
              All Designs →
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {relatedDesigns.map((rel) => {
              const pal = rel.palettes[0];
              return (
                <button
                  key={rel.id}
                  type="button"
                  onClick={() => onOpenDesign(rel.id)}
                  className="text-left rounded-xl p-4 flex flex-col gap-3 transition-transform hover:-translate-y-1 shadow-md"
                  style={{ backgroundColor: pal.bg, color: pal.fg }}
                >
                  <div
                    className="w-full aspect-[3/4] rounded-xl overflow-hidden shadow-xl"
                    style={{ border: `1.5px solid ${pal.accent}66` }}
                  >
                    <CardArtwork3D
                      motifType={rel.motifType}
                      openingStyle={rel.defaultOpening}
                      palette={pal}
                      isOpen={false}
                      partnerOne="Ishani"
                      partnerTwo="Souvik"
                      dateDisplay="24 Dec 2026"
                      headline="Wedding Invitation"
                      designName={rel.name}
                      imageUrl={rel.imageUrl}
                      compact
                    />
                  </div>
                  <div className="flex items-baseline justify-between gap-2">
                    <div>
                      <p className="font-display text-base font-semibold">{rel.name}</p>
                      <p className="text-[11px] capitalize opacity-75">{rel.tier}</p>
                    </div>
                    <span className="font-mono-tabular text-sm font-semibold">
                      ৳{rel.priceBdt.toLocaleString()}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
};
