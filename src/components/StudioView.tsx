import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Copy,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  FilePlus2,
  MessageCircle,
  Plus,
  Save,
  Search,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import {
  DESIGN_TEMPLATES,
  calculateGuestAddonPrice,
  createStarterInvitationFromTemplate,
} from '../data/designs';
import type {
  DesignTemplate,
  EventCategory,
  FaithBlessing,
  InvitationEvent,
  InvitationRecord,
  MusicPreset,
  OpeningStyle,
  OrderStatus,
  PersonalGuestLink,
  StoryMoment,
} from '../types/invitation';
import { buildWhatsAppShareUrl } from '../utils/calendar';
import { InvitationPlayer } from './InvitationPlayer';

interface StudioViewProps {
  invitations: InvitationRecord[];
  activeId: string | null;
  onSelectId: (id: string | null) => void;
  onBackToStorefront: () => void;
  onOpenLiveInvite: (slug: string, side?: 'bride' | 'groom', guestId?: string) => void;
  onCreateInvitation: (record: InvitationRecord) => Promise<InvitationRecord>;
  onUpdateInvitation: (id: string, updates: Partial<InvitationRecord>) => Promise<InvitationRecord>;
  onDeleteInvitation: (id: string) => Promise<void>;
  onToggleWish: (invId: string, wishId: string, approved: boolean) => Promise<void>;
}

type StudioTab = 'orders' | 'customize' | 'guests' | 'rsvps';
type EditorSection = 'basics' | 'families' | 'events' | 'extras';

const CHIITRA_LOGO_SRC =
  '/assets/aistudio/409447392_122127171338059765_4038010136626463260_n__1__7b4ba4c7.png';

export const StudioView: React.FC<StudioViewProps> = ({
  invitations,
  activeId,
  onSelectId,
  onBackToStorefront,
  onOpenLiveInvite,
  onCreateInvitation,
  onUpdateInvitation,
  onDeleteInvitation,
  onToggleWish,
}) => {
  const [tab, setTab] = useState<StudioTab>(activeId ? 'customize' : 'orders');
  const [editorSection, setEditorSection] = useState<EditorSection>('basics');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | OrderStatus>('all');
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');
  const [copiedText, setCopiedText] = useState('');

  // New Order Modal state
  const [showNewModal, setShowNewModal] = useState(false);
  const [newDesignId, setNewDesignId] = useState(DESIGN_TEMPLATES[0].id);
  const [newClientName, setNewClientName] = useState('');
  const [newClientPhone, setNewClientPhone] = useState('+880 17');
  const [newPartnerOne, setNewPartnerOne] = useState('');
  const [newPartnerTwo, setNewPartnerTwo] = useState('');
  const [newSlug, setNewSlug] = useState('');

  // Guest add state
  const [guestNameInput, setGuestNameInput] = useState('');
  const [guestPhoneInput, setGuestPhoneInput] = useState('');
  const [guestSideInput, setGuestSideInput] = useState<'bride' | 'groom' | 'both'>('both');
  const [guestEventIdsInput, setGuestEventIdsInput] = useState<string[]>([]);
  const [bulkGuestText, setBulkGuestText] = useState('');

  // RSVP filter state
  const [rsvpSideFilter, setRsvpSideFilter] = useState<'all' | 'bride' | 'groom'>('all');

  const activeInv = useMemo(
    () => invitations.find((i) => i.id === activeId) || null,
    [invitations, activeId]
  );

  const [draft, setDraft] = useState<InvitationRecord | null>(activeInv);

  // Sync draft when activeInv switches
  React.useEffect(() => {
    setDraft(activeInv);
    if (activeInv) {
      setGuestEventIdsInput(activeInv.events.map((e) => e.id));
    }
  }, [activeInv]);

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedText(label);
    window.setTimeout(() => setCopiedText(''), 2200);
  };

  const getBaseOrigin = () => window.location.origin;

  const filteredOrders = useMemo(() => {
    return invitations.filter((inv) => {
      if (statusFilter !== 'all' && inv.orderStatus !== statusFilter) return false;
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        inv.clientName.toLowerCase().includes(q) ||
        inv.partnerOneName.toLowerCase().includes(q) ||
        inv.partnerTwoName.toLowerCase().includes(q) ||
        inv.slug.toLowerCase().includes(q) ||
        inv.clientPhone.toLowerCase().includes(q)
      );
    });
  }, [invitations, statusFilter, searchQuery]);

  const metrics = useMemo(() => {
    const paidOrders = invitations.filter((i) => i.orderStatus === 'paid-live');
    const totalRevenue = paidOrders.reduce(
      (sum, i) => sum + i.basePriceBdt + calculateGuestAddonPrice(i.guests.length),
      0
    );
    const totalRsvps = invitations.reduce((sum, i) => sum + i.rsvps.length, 0);
    return {
      totalClients: invitations.length,
      liveCount: paidOrders.length,
      totalRevenue,
      totalRsvps,
    };
  }, [invitations]);

  const handleSaveDraft = async () => {
    if (!draft) return;
    setSaving(true);
    setSaveMessage('');
    try {
      const saved = await onUpdateInvitation(draft.id, draft);
      setDraft(saved);
      setSaveMessage('Saved & live link updated');
      window.setTimeout(() => setSaveMessage(''), 2500);
    } catch (err) {
      setSaveMessage(err instanceof Error ? err.message : 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const handleCreateNewOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    const template =
      DESIGN_TEMPLATES.find((d) => d.id === newDesignId) || DESIGN_TEMPLATES[0];
    const p1 = newPartnerOne.trim() || newClientName.trim() || 'Ayesha';
    const p2 =
      newPartnerTwo.trim() ||
      (template.category === 'birthday' ? 'Birthday Celebration' : 'Farhan');
    const cleanSlug =
      newSlug.trim() ||
      `${p1}-${p2}`
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');

    const starter = createStarterInvitationFromTemplate(template, {
      clientName: newClientName.trim() || `${p1} & ${p2}`,
      clientPhone: newClientPhone.trim() || '+880 1700-000000',
      partnerOneName: p1,
      partnerTwoName: p2,
      slug: cleanSlug,
      orderStatus: 'draft',
    });

    const created = await onCreateInvitation(starter);
    onSelectId(created.id);
    setDraft(created);
    setShowNewModal(false);
    setNewClientName('');
    setNewPartnerOne('');
    setNewPartnerTwo('');
    setNewSlug('');
    setTab('customize');
  };

  const handleDuplicateOrder = async (source: InvitationRecord) => {
    const clone: InvitationRecord = {
      ...source,
      id: `inv_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
      slug: `${source.slug}-copy`,
      clientName: `${source.clientName} (Copy)`,
      orderStatus: 'draft',
      rsvps: [],
      wishes: [],
      views: 0,
    };
    const created = await onCreateInvitation(clone);
    onSelectId(created.id);
    setDraft(created);
    setTab('customize');
  };

  const handleDesignChange = (designId: string) => {
    if (!draft) return;
    const tmpl: DesignTemplate =
      DESIGN_TEMPLATES.find((d) => d.id === designId) || DESIGN_TEMPLATES[0];
    setDraft({
      ...draft,
      designId: tmpl.id,
      designName: tmpl.name,
      tier: tmpl.tier,
      basePriceBdt: tmpl.priceBdt,
      paletteId: tmpl.palettes[0].id,
      openingStyle: tmpl.defaultOpening,
    });
  };

  const handleAddEvent = () => {
    if (!draft) return;
    const nextEvent: InvitationEvent = {
      id: `ev_${Date.now()}`,
      name: 'New Celebration',
      dateLabel: '28 Dec 2026',
      isoDateTime: '2026-12-28T19:00',
      timeLabel: '7:00 PM onwards',
      venueName: 'Dhaka Convention Hall',
      venueAddress: 'Gulshan, Dhaka',
      mapsUrl: 'https://maps.google.com/?q=Dhaka',
      dressCodeTitle: 'Festive Formal',
      dressColors: ['#7C1D2E', '#D9AE5F'],
    };
    setDraft({ ...draft, events: [...draft.events, nextEvent] });
  };

  const handleAddStoryMoment = () => {
    if (!draft) return;
    const nextMoment: StoryMoment = {
      id: `st_${Date.now()}`,
      year: '2026',
      title: 'A Special Milestone',
      caption: 'Write a short memory about this moment.',
    };
    setDraft({ ...draft, storyMoments: [...draft.storyMoments, nextMoment] });
  };

  const handleAddSingleGuest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft || !guestNameInput.trim()) return;
    const idSlug =
      guestNameInput
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') || `guest-${Date.now()}`;
    const nextGuest: PersonalGuestLink = {
      id: `${idSlug}-${Math.random().toString(36).slice(2, 5)}`,
      guestName: guestNameInput.trim(),
      phone: guestPhoneInput.trim() || undefined,
      side: guestSideInput,
      invitedEventIds:
        guestEventIdsInput.length > 0 ? guestEventIdsInput : draft.events.map((ev) => ev.id),
    };
    const nextGuests = [nextGuest, ...draft.guests];
    const updated = await onUpdateInvitation(draft.id, { guests: nextGuests });
    setDraft(updated);
    setGuestNameInput('');
    setGuestPhoneInput('');
  };

  const handleBulkImportGuests = async () => {
    if (!draft || !bulkGuestText.trim()) return;
    const lines = bulkGuestText
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length === 0) return;

    const eventIds = draft.events.map((e) => e.id);
    const added: PersonalGuestLink[] = lines.map((line, i) => ({
      id: `${line
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .slice(0, 20)}-${Date.now().toString(36).slice(-3)}${i}`,
      guestName: line,
      side: guestSideInput,
      invitedEventIds: guestEventIdsInput.length > 0 ? guestEventIdsInput : eventIds,
    }));

    const updated = await onUpdateInvitation(draft.id, {
      guests: [...added, ...draft.guests],
    });
    setDraft(updated);
    setBulkGuestText('');
  };

  const handleRemoveGuest = async (guestId: string) => {
    if (!draft) return;
    const nextGuests = draft.guests.filter((g) => g.id !== guestId);
    const updated = await onUpdateInvitation(draft.id, { guests: nextGuests });
    setDraft(updated);
  };

  const activeTemplate = useMemo(() => {
    if (!draft) return DESIGN_TEMPLATES[0];
    return DESIGN_TEMPLATES.find((t) => t.id === draft.designId) || DESIGN_TEMPLATES[0];
  }, [draft]);

  const guestAddonBdt = draft ? calculateGuestAddonPrice(draft.guests.length) : 0;
  const totalClientPriceBdt = draft ? draft.basePriceBdt + guestAddonBdt : 0;

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#1A1514]">
      {/* STUDIO TOP BAR */}
      <header className="sticky top-0 z-40 bg-white border-b border-[#E5DDD4]">
        <div className="w-full px-4 sm:px-8 lg:px-10 h-16 flex items-center justify-between gap-6">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onBackToStorefront}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5A4E4A] hover:text-[#1A1514] whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Storefront</span>
            </button>
            <span className="text-[#D4C8BE]">/</span>
            <img
              src={CHIITRA_LOGO_SRC}
              alt="Chiitra logo"
              className="h-8 w-8 object-contain rounded shrink-0"
            />
            <span className="font-display text-lg font-semibold text-[#1A1514] whitespace-nowrap shrink-0">
              Chiitra Studio
            </span>
          </div>

          <nav className="flex items-center gap-1 p-1 bg-[#F3EFE9] rounded-lg overflow-x-auto">
            {(
              [
                { id: 'orders', label: 'Client Orders', disabled: false },
                { id: 'customize', label: 'Customize Card', disabled: !draft },
                { id: 'guests', label: 'Guest Links & WhatsApp', disabled: !draft },
                { id: 'rsvps', label: 'RSVPs & Wishes', disabled: !draft },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                disabled={item.disabled}
                onClick={() => setTab(item.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 disabled:opacity-40 ${
                  tab === item.id
                    ? 'bg-white text-[#1A1514] shadow-sm'
                    : 'text-[#5A4E4A] hover:text-[#1A1514]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            {copiedText && (
              <span className="text-xs font-medium text-[#166534] whitespace-nowrap">
                Copied {copiedText}
              </span>
            )}
            <button
              type="button"
              onClick={() => setShowNewModal(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#7C1D2E] rounded-lg hover:bg-[#641524] transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New Client Order</span>
            </button>
          </div>
        </div>
      </header>

      <main className="w-full px-4 sm:px-8 lg:px-10 py-8">
        {/* TAB 1: CLIENT ORDERS PIPELINE */}
        {tab === 'orders' && (
          <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <h1 className="font-display text-3xl font-semibold text-[#1A1514]">
                  Client Orders &amp; Custom Invitations
                </h1>
                <p className="text-sm text-[#5A4E4A] mt-1">
                  Customize any card with your buyer’s names, dates, and events, then share their
                  unique live link to sell.
                </p>
              </div>
            </div>

            {/* KPI Summary Row */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: 'Total Client Projects', value: metrics.totalClients },
                { label: 'Paid & Live Links', value: metrics.liveCount },
                { label: 'Paid Sales Revenue', value: `৳${metrics.totalRevenue.toLocaleString()}` },
                { label: 'Total Guest RSVPs', value: metrics.totalRsvps },
              ].map((kpi) => (
                <div
                  key={kpi.label}
                  className="p-5 bg-white rounded-xl border border-[#E5DDD4] space-y-1"
                >
                  <p className="text-xs text-[#6B5D57]">{kpi.label}</p>
                  <p className="font-mono-tabular text-2xl font-semibold text-[#1A1514]">
                    {kpi.value}
                  </p>
                </div>
              ))}
            </div>

            {/* Filter & Search Toolbar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="relative flex-1 max-w-sm">
                <Search className="w-4 h-4 text-[#7A6B64] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search client name, phone, or slug..."
                  className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-[#DDD3C8] rounded-lg outline-none focus:border-[#7C1D2E]"
                />
              </div>

              <div className="inline-flex items-center gap-1 p-1 bg-[#EFE9E0] rounded-lg self-start">
                {(
                  [
                    { id: 'all', label: 'All' },
                    { id: 'paid-live', label: 'Paid & Live' },
                    { id: 'unpaid', label: 'Unpaid' },
                    { id: 'draft', label: 'Draft' },
                  ] as const
                ).map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setStatusFilter(s.id)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                      statusFilter === s.id
                        ? 'bg-white text-[#1A1514] shadow-sm'
                        : 'text-[#5A4E4A] hover:text-[#1A1514]'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Client Table */}
            <div className="bg-white rounded-xl border border-[#E5DDD4] overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E5DDD4] text-[11px] uppercase tracking-wider text-[#6B5D57]">
                    <th className="py-3.5 px-4 font-medium">Client &amp; Celebration</th>
                    <th className="py-3.5 px-4 font-medium">Design Package</th>
                    <th className="py-3.5 px-4 font-medium">Live Link Slug</th>
                    <th className="py-3.5 px-4 font-medium text-right">Price</th>
                    <th className="py-3.5 px-4 font-medium">Status</th>
                    <th className="py-3.5 px-4 font-medium text-right">Views / RSVPs</th>
                    <th className="py-3.5 px-4 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1ECE6] text-xs">
                  {filteredOrders.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-10 text-center text-[#6B5D57]">
                        No client invitations match your filter. Click &ldquo;New Client Order&rdquo;
                        to create one.
                      </td>
                    </tr>
                  ) : (
                    filteredOrders.map((inv) => {
                      const total = inv.basePriceBdt + calculateGuestAddonPrice(inv.guests.length);
                      const statusStyle =
                        inv.orderStatus === 'paid-live'
                          ? 'text-[#166534]'
                          : inv.orderStatus === 'unpaid'
                          ? 'text-[#B45309]'
                          : 'text-[#5A4E4A]';
                      const statusLabel =
                        inv.orderStatus === 'paid-live'
                          ? 'Paid & Live'
                          : inv.orderStatus === 'unpaid'
                          ? 'Unpaid'
                          : inv.orderStatus === 'draft'
                          ? 'Draft'
                          : 'Archived';

                      return (
                        <tr key={inv.id} className="hover:bg-[#FAF9F6]">
                          <td className="py-3.5 px-4">
                            <div className="font-semibold text-[#1A1514] text-sm">
                              {inv.clientName}
                            </div>
                            <div className="text-[#6B5D57] mt-0.5">
                              {inv.partnerOneName} &amp; {inv.partnerTwoName} · {inv.clientPhone}
                            </div>
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="font-medium text-[#1A1514]">{inv.designName}</div>
                            <div className="text-[#6B5D57] capitalize">{inv.tier}</div>
                          </td>
                          <td className="py-3.5 px-4">
                            <span className="font-mono-tabular text-[#7C1D2E]">
                              /invite/{inv.slug}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-right font-mono-tabular font-semibold">
                            ৳{total.toLocaleString()}
                          </td>
                          <td className="py-3.5 px-4">
                            <span className={`font-semibold ${statusStyle}`}>{statusLabel}</span>
                          </td>
                          <td className="py-3.5 px-4 text-right font-mono-tabular text-[#4E4440]">
                            {inv.views} / {inv.rsvps.length}
                          </td>
                          <td className="py-3.5 px-4 text-right">
                            <div className="inline-flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  onSelectId(inv.id);
                                  setDraft(inv);
                                  setTab('customize');
                                }}
                                className="px-2.5 py-1.5 rounded-md bg-[#7C1D2E] text-white font-medium hover:bg-[#641524] whitespace-nowrap"
                              >
                                Customize
                              </button>
                              <button
                                type="button"
                                onClick={() => onOpenLiveInvite(inv.slug)}
                                title="Open Live Invitation"
                                className="p-1.5 rounded-md border border-[#DDD3C8] text-[#1A1514] hover:bg-[#F1ECE6]"
                              >
                                <ExternalLink className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  copyToClipboard(
                                    `${getBaseOrigin()}/invite/${inv.slug}`,
                                    inv.slug
                                  )
                                }
                                title="Copy Client Link"
                                className="p-1.5 rounded-md border border-[#DDD3C8] text-[#1A1514] hover:bg-[#F1ECE6]"
                              >
                                <Copy className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDuplicateOrder(inv)}
                                title="Clone for New Client"
                                className="p-1.5 rounded-md border border-[#DDD3C8] text-[#1A1514] hover:bg-[#F1ECE6]"
                              >
                                <FilePlus2 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => onDeleteInvitation(inv.id)}
                                title="Delete Order"
                                className="p-1.5 rounded-md border border-[#DDD3C8] text-[#991B1B] hover:bg-red-50"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 2: CUSTOMIZE CARD (SIDE-BY-SIDE LIVE BUILDER) */}
        {tab === 'customize' && draft && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* LEFT: CUSTOMIZATION FORM */}
            <div className="lg:col-span-7 space-y-6">
              <div className="bg-white p-5 rounded-xl border border-[#E5DDD4] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="text-xs text-[#6B5D57]">
                    Editing Order · <span className="font-mono-tabular">/invite/{draft.slug}</span>
                  </p>
                  <h2 className="font-display text-2xl font-semibold text-[#1A1514]">
                    {draft.clientName}
                  </h2>
                </div>
                <div className="flex items-center gap-2">
                  {saveMessage && (
                    <span className="text-xs font-medium text-[#166534]">{saveMessage}</span>
                  )}
                  <button
                    type="button"
                    onClick={handleSaveDraft}
                    disabled={saving}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#7C1D2E] text-white rounded-lg hover:bg-[#641524] disabled:opacity-50 whitespace-nowrap"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>{saving ? 'Saving...' : 'Save Changes'}</span>
                  </button>
                </div>
              </div>

              {/* Editor Section Sub-tabs */}
              <div className="flex items-center gap-1 p-1 bg-[#EFE9E0] rounded-lg overflow-x-auto">
                {(
                  [
                    { id: 'basics', label: '1. Style & Client Names' },
                    { id: 'families', label: '2. Blessing & Families' },
                    { id: 'events', label: '3. Events & Maps' },
                    { id: 'extras', label: '4. Story, Contacts & Toggles' },
                  ] as const
                ).map((sec) => (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => setEditorSection(sec.id)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                      editorSection === sec.id
                        ? 'bg-white text-[#1A1514] shadow-sm'
                        : 'text-[#5A4E4A] hover:text-[#1A1514]'
                    }`}
                  >
                    {sec.label}
                  </button>
                ))}
              </div>

              {/* SECTION 1: BASICS, DESIGN & CLIENT INFO */}
              {editorSection === 'basics' && (
                <div className="bg-white p-6 rounded-xl border border-[#E5DDD4] space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-[#4E4440] mb-1">
                        Client / Buyer Name
                      </label>
                      <input
                        type="text"
                        value={draft.clientName}
                        onChange={(e) => setDraft({ ...draft, clientName: e.target.value })}
                        className="w-full px-3 py-2 text-xs border border-[#DDD3C8] rounded-lg outline-none focus:border-[#7C1D2E]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#4E4440] mb-1">
                        Client WhatsApp / Phone
                      </label>
                      <input
                        type="text"
                        value={draft.clientPhone}
                        onChange={(e) => setDraft({ ...draft, clientPhone: e.target.value })}
                        className="w-full px-3 py-2 text-xs border border-[#DDD3C8] rounded-lg outline-none focus:border-[#7C1D2E]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#4E4440] mb-1">
                        Custom Share URL Slug
                      </label>
                      <input
                        type="text"
                        value={draft.slug}
                        onChange={(e) => setDraft({ ...draft, slug: e.target.value })}
                        className="w-full px-3 py-2 text-xs font-mono-tabular border border-[#DDD3C8] rounded-lg outline-none focus:border-[#7C1D2E]"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-xs font-medium text-[#4E4440] mb-1">
                          Order Status
                        </label>
                        <select
                          value={draft.orderStatus}
                          onChange={(e) =>
                            setDraft({ ...draft, orderStatus: e.target.value as OrderStatus })
                          }
                          className="w-full px-2.5 py-2 text-xs border border-[#DDD3C8] rounded-lg bg-white"
                        >
                          <option value="draft">Draft</option>
                          <option value="unpaid">Unpaid</option>
                          <option value="paid-live">Paid &amp; Live</option>
                          <option value="archived">Archived</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-[#4E4440] mb-1">
                          Payment
                        </label>
                        <select
                          value={draft.paymentMethod || 'bKash'}
                          onChange={(e) =>
                            setDraft({
                              ...draft,
                              paymentMethod: e.target.value as InvitationRecord['paymentMethod'],
                            })
                          }
                          className="w-full px-2.5 py-2 text-xs border border-[#DDD3C8] rounded-lg bg-white"
                        >
                          <option value="bKash">bKash</option>
                          <option value="Nagad">Nagad</option>
                          <option value="Rocket">Rocket</option>
                          <option value="Card">Card</option>
                          <option value="Cash">Cash</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-[#F1ECE6] grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-[#4E4440] mb-1">
                        Design Template
                      </label>
                      <select
                        value={draft.designId}
                        onChange={(e) => handleDesignChange(e.target.value)}
                        className="w-full px-3 py-2 text-xs border border-[#DDD3C8] rounded-lg bg-white"
                      >
                        {DESIGN_TEMPLATES.map((t) => (
                          <option key={t.id} value={t.id}>
                            {t.name} ({t.tier} · ৳{t.priceBdt})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#4E4440] mb-1">
                        Colour Palette
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {activeTemplate.palettes.map((p) => (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => setDraft({ ...draft, paletteId: p.id })}
                            className={`px-2.5 py-1.5 rounded-md text-xs border flex items-center gap-1.5 ${
                              draft.paletteId === p.id
                                ? 'bg-[#1A1514] text-white border-[#1A1514]'
                                : 'bg-[#FAF9F6] text-[#1A1514] border-[#DDD3C8]'
                            }`}
                          >
                            <span
                              className="w-3 h-3 rounded-full border border-white/40"
                              style={{ backgroundColor: p.bg }}
                            />
                            <span>{p.name}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#4E4440] mb-1">
                        Opening Animation Style
                      </label>
                      <select
                        value={draft.openingStyle}
                        onChange={(e) =>
                          setDraft({ ...draft, openingStyle: e.target.value as OpeningStyle })
                        }
                        className="w-full px-3 py-2 text-xs border border-[#DDD3C8] rounded-lg bg-white"
                      >
                        <option value="palace-doors">Palace Doors (3D)</option>
                        <option value="lace-doors">Lace Doors (3D)</option>
                        <option value="wax-envelope">Wax Seal Envelope (3D)</option>
                        <option value="floral-gatefold">Floral Gatefold (3D)</option>
                        <option value="silk-curtains">Silk Curtains (3D)</option>
                        <option value="cloth-book">Cloth Book (3D)</option>
                        <option value="lantern-sweep">Lantern Sweep (3D)</option>
                        <option value="newspaper-fold">Newspaper Unfold (3D)</option>
                      </select>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-xs font-medium text-[#4E4440] mb-1">
                          Language
                        </label>
                        <select
                          value={draft.language}
                          onChange={(e) =>
                            setDraft({
                              ...draft,
                              language: e.target.value as InvitationRecord['language'],
                            })
                          }
                          className="w-full px-2.5 py-2 text-xs border border-[#DDD3C8] rounded-lg bg-white"
                        >
                          <option value="bilingual">Bilingual (EN + বাংলা)</option>
                          <option value="en">English Only</option>
                          <option value="bn">বাংলা (Bangla)</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-[#4E4440] mb-1">
                          Music Track
                        </label>
                        <select
                          value={draft.musicPreset}
                          onChange={(e) =>
                            setDraft({ ...draft, musicPreset: e.target.value as MusicPreset })
                          }
                          className="w-full px-2.5 py-2 text-xs border border-[#DDD3C8] rounded-lg bg-white"
                        >
                          <option value="shehnai-royal">Shehnai Royal</option>
                          <option value="piano-serenade">Piano Serenade</option>
                          <option value="sitar-dawn">Sitar Dawn</option>
                          <option value="acoustic-waltz">Acoustic Waltz</option>
                          <option value="none">No Music</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-[#F1ECE6] grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-[#4E4440] mb-1">
                        Category
                      </label>
                      <select
                        value={draft.category}
                        onChange={(e) =>
                          setDraft({ ...draft, category: e.target.value as EventCategory })
                        }
                        className="w-full px-3 py-2 text-xs border border-[#DDD3C8] rounded-lg bg-white"
                      >
                        <option value="wedding">Wedding &amp; Holud</option>
                        <option value="engagement">Engagement</option>
                        <option value="birthday">Birthday</option>
                        <option value="anniversary">Anniversary</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#4E4440] mb-1">
                        Headline Label (Top Caption)
                      </label>
                      <input
                        type="text"
                        value={draft.headlineLabel}
                        onChange={(e) => setDraft({ ...draft, headlineLabel: e.target.value })}
                        className="w-full px-3 py-2 text-xs border border-[#DDD3C8] rounded-lg outline-none focus:border-[#7C1D2E]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#4E4440] mb-1">
                        {draft.category === 'birthday' ? 'Celebrant Name' : 'Bride / Partner 1 Name'}
                      </label>
                      <input
                        type="text"
                        value={draft.partnerOneName}
                        onChange={(e) => setDraft({ ...draft, partnerOneName: e.target.value })}
                        className="w-full px-3 py-2 text-xs border border-[#DDD3C8] rounded-lg outline-none focus:border-[#7C1D2E]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#4E4440] mb-1">
                        {draft.category === 'birthday' ? 'Milestone Subtitle' : 'Groom / Partner 2 Name'}
                      </label>
                      <input
                        type="text"
                        value={draft.partnerTwoName}
                        onChange={(e) => setDraft({ ...draft, partnerTwoName: e.target.value })}
                        className="w-full px-3 py-2 text-xs border border-[#DDD3C8] rounded-lg outline-none focus:border-[#7C1D2E]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#4E4440] mb-1">
                        Main Date Display Text
                      </label>
                      <input
                        type="text"
                        value={draft.eventDateDisplay}
                        onChange={(e) => setDraft({ ...draft, eventDateDisplay: e.target.value })}
                        className="w-full px-3 py-2 text-xs border border-[#DDD3C8] rounded-lg outline-none focus:border-[#7C1D2E]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#4E4440] mb-1">
                        Countdown Target Date &amp; Time
                      </label>
                      <input
                        type="datetime-local"
                        value={draft.eventDateISO}
                        onChange={(e) => setDraft({ ...draft, eventDateISO: e.target.value })}
                        className="w-full px-3 py-2 text-xs border border-[#DDD3C8] rounded-lg outline-none focus:border-[#7C1D2E]"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-medium text-[#4E4440] mb-1">
                        Wedding / Event Hashtag
                      </label>
                      <input
                        type="text"
                        value={draft.hashtag}
                        onChange={(e) => setDraft({ ...draft, hashtag: e.target.value })}
                        className="w-full px-3 py-2 text-xs border border-[#DDD3C8] rounded-lg outline-none focus:border-[#7C1D2E]"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* SECTION 2: BLESSING & FAMILIES */}
              {editorSection === 'families' && (
                <div className="bg-white p-6 rounded-xl border border-[#E5DDD4] space-y-5">
                  <div className="space-y-3">
                    <label className="block text-xs font-medium text-[#4E4440]">
                      Faith / Opening Blessing
                    </label>
                    <select
                      value={draft.blessingType}
                      onChange={(e) => {
                        const t = e.target.value as FaithBlessing;
                        const defaults: Record<FaithBlessing, string> = {
                          islamic:
                            'বিসমিল্লাহির রাহমানির রাহিম · In the name of Allah, the Most Gracious, the Most Merciful.',
                          hindu: 'শুভ বিবাহ · Om Sri Ganeshaya Namah — With the blessings of the elders.',
                          christian: 'With gratitude to God and the blessing of our families.',
                          custom: draft.blessingText,
                          none: '',
                        };
                        setDraft({ ...draft, blessingType: t, blessingText: defaults[t] });
                      }}
                      className="w-full px-3 py-2 text-xs border border-[#DDD3C8] rounded-lg bg-white"
                    >
                      <option value="islamic">Islamic (Bismillah)</option>
                      <option value="hindu">Hindu (Shubho Bibaho)</option>
                      <option value="christian">Christian Blessing</option>
                      <option value="custom">Custom Words</option>
                      <option value="none">Hide Blessing</option>
                    </select>
                    {draft.blessingType !== 'none' && (
                      <textarea
                        rows={2}
                        value={draft.blessingText}
                        onChange={(e) => setDraft({ ...draft, blessingText: e.target.value })}
                        className="w-full px-3 py-2 text-xs border border-[#DDD3C8] rounded-lg outline-none focus:border-[#7C1D2E]"
                      />
                    )}
                  </div>

                  <div className="pt-4 border-t border-[#F1ECE6] space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-semibold text-[#1A1514]">
                          Separate Bride &amp; Groom Side Links
                        </p>
                        <p className="text-xs text-[#6B5D57]">
                          Generate a separate link for each side with their family listed first.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setDraft({ ...draft, enableSideLinks: !draft.enableSideLinks })
                        }
                        className={`px-3 py-1.5 rounded-md text-xs font-semibold ${
                          draft.enableSideLinks
                            ? 'bg-[#7C1D2E] text-white'
                            : 'bg-[#EFE9E0] text-[#5A4E4A]'
                        }`}
                      >
                        {draft.enableSideLinks ? 'Enabled' : 'Disabled'}
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-medium text-[#4E4440] mb-1">
                          Bride Family Title
                        </label>
                        <input
                          type="text"
                          value={draft.brideFamilyTitle}
                          onChange={(e) =>
                            setDraft({ ...draft, brideFamilyTitle: e.target.value })
                          }
                          className="w-full px-3 py-2 text-xs border border-[#DDD3C8] rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-[#4E4440] mb-1">
                          Bride Parents Names
                        </label>
                        <input
                          type="text"
                          value={draft.brideParents}
                          onChange={(e) => setDraft({ ...draft, brideParents: e.target.value })}
                          className="w-full px-3 py-2 text-xs border border-[#DDD3C8] rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-[#4E4440] mb-1">
                          Groom Family Title
                        </label>
                        <input
                          type="text"
                          value={draft.groomFamilyTitle}
                          onChange={(e) =>
                            setDraft({ ...draft, groomFamilyTitle: e.target.value })
                          }
                          className="w-full px-3 py-2 text-xs border border-[#DDD3C8] rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-[#4E4440] mb-1">
                          Groom Parents Names
                        </label>
                        <input
                          type="text"
                          value={draft.groomParents}
                          onChange={(e) => setDraft({ ...draft, groomParents: e.target.value })}
                          className="w-full px-3 py-2 text-xs border border-[#DDD3C8] rounded-lg"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-xs font-medium text-[#4E4440] mb-1">
                          Elders Invitation Line
                        </label>
                        <input
                          type="text"
                          value={draft.eldersLine}
                          onChange={(e) => setDraft({ ...draft, eldersLine: e.target.value })}
                          className="w-full px-3 py-2 text-xs border border-[#DDD3C8] rounded-lg"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* SECTION 3: EVENTS & MAPS */}
              {editorSection === 'events' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold text-[#1A1514]">
                      Ceremony &amp; Event Cards ({draft.events.length})
                    </p>
                    <button
                      type="button"
                      onClick={handleAddEvent}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#1A1514] text-white rounded-lg hover:bg-[#332A28]"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Event</span>
                    </button>
                  </div>

                  {draft.events.map((ev, index) => (
                    <div
                      key={ev.id}
                      className="bg-white p-5 rounded-xl border border-[#E5DDD4] space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-[#7C1D2E]">
                          Event {index + 1}
                        </span>
                        {draft.events.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              setDraft({
                                ...draft,
                                events: draft.events.filter((item) => item.id !== ev.id),
                              })
                            }
                            className="text-xs text-[#991B1B] hover:underline"
                          >
                            Remove
                          </button>
                        )}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[11px] text-[#6B5D57] mb-1">
                            Event Name (e.g. Gaye Holud)
                          </label>
                          <input
                            type="text"
                            value={ev.name}
                            onChange={(e) => {
                              const next = [...draft.events];
                              next[index] = { ...ev, name: e.target.value };
                              setDraft({ ...draft, events: next });
                            }}
                            className="w-full px-3 py-2 text-xs border border-[#DDD3C8] rounded-lg"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] text-[#6B5D57] mb-1">
                            Date &amp; Time Label
                          </label>
                          <div className="grid grid-cols-2 gap-2">
                            <input
                              type="text"
                              value={ev.dateLabel}
                              onChange={(e) => {
                                const next = [...draft.events];
                                next[index] = { ...ev, dateLabel: e.target.value };
                                setDraft({ ...draft, events: next });
                              }}
                              className="w-full px-2.5 py-2 text-xs border border-[#DDD3C8] rounded-lg"
                            />
                            <input
                              type="text"
                              value={ev.timeLabel}
                              onChange={(e) => {
                                const next = [...draft.events];
                                next[index] = { ...ev, timeLabel: e.target.value };
                                setDraft({ ...draft, events: next });
                              }}
                              className="w-full px-2.5 py-2 text-xs border border-[#DDD3C8] rounded-lg"
                            />
                          </div>
                        </div>
                        <div>
                          <label className="block text-[11px] text-[#6B5D57] mb-1">
                            Venue Name
                          </label>
                          <input
                            type="text"
                            value={ev.venueName}
                            onChange={(e) => {
                              const next = [...draft.events];
                              next[index] = { ...ev, venueName: e.target.value };
                              setDraft({ ...draft, events: next });
                            }}
                            className="w-full px-3 py-2 text-xs border border-[#DDD3C8] rounded-lg"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] text-[#6B5D57] mb-1">
                            Venue Address
                          </label>
                          <input
                            type="text"
                            value={ev.venueAddress}
                            onChange={(e) => {
                              const next = [...draft.events];
                              next[index] = { ...ev, venueAddress: e.target.value };
                              setDraft({ ...draft, events: next });
                            }}
                            className="w-full px-3 py-2 text-xs border border-[#DDD3C8] rounded-lg"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] text-[#6B5D57] mb-1">
                            Google Maps URL
                          </label>
                          <input
                            type="url"
                            value={ev.mapsUrl}
                            onChange={(e) => {
                              const next = [...draft.events];
                              next[index] = { ...ev, mapsUrl: e.target.value };
                              setDraft({ ...draft, events: next });
                            }}
                            className="w-full px-3 py-2 text-xs border border-[#DDD3C8] rounded-lg"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] text-[#6B5D57] mb-1">
                            Dress Code Note
                          </label>
                          <input
                            type="text"
                            value={ev.dressCodeTitle}
                            onChange={(e) => {
                              const next = [...draft.events];
                              next[index] = { ...ev, dressCodeTitle: e.target.value };
                              setDraft({ ...draft, events: next });
                            }}
                            className="w-full px-3 py-2 text-xs border border-[#DDD3C8] rounded-lg"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* SECTION 4: STORY, CONTACTS & SECTION TOGGLES */}
              {editorSection === 'extras' && (
                <div className="space-y-5">
                  <div className="bg-white p-6 rounded-xl border border-[#E5DDD4] space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="font-display text-lg font-semibold">Show / Hide Sections</h3>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                      {(
                        [
                          { key: 'blessing', label: 'Faith Blessing' },
                          { key: 'families', label: 'Two Families' },
                          { key: 'story', label: 'Our Story' },
                          { key: 'events', label: 'Celebrations' },
                          { key: 'dressCode', label: 'Dress Code' },
                          { key: 'gifts', label: 'Gifts Note' },
                          { key: 'rsvp', label: 'RSVP Form' },
                          { key: 'wishes', label: 'Approved Wishes' },
                          { key: 'contacts', label: 'WhatsApp Contacts' },
                        ] as const
                      ).map((sec) => {
                        const enabled = draft.sections[sec.key];
                        return (
                          <button
                            key={sec.key}
                            type="button"
                            onClick={() =>
                              setDraft({
                                ...draft,
                                sections: { ...draft.sections, [sec.key]: !enabled },
                              })
                            }
                            className={`px-3 py-2 rounded-lg text-xs font-medium border flex items-center justify-between ${
                              enabled
                                ? 'bg-[#1A1514] text-white border-[#1A1514]'
                                : 'bg-[#FAF9F6] text-[#6B5D57] border-[#DDD3C8]'
                            }`}
                          >
                            <span>{sec.label}</span>
                            {enabled ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="bg-white p-6 rounded-xl border border-[#E5DDD4] space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="font-display text-lg font-semibold">Our Story Moments</h3>
                      <button
                        type="button"
                        onClick={handleAddStoryMoment}
                        className="text-xs font-semibold text-[#7C1D2E] hover:underline"
                      >
                        + Add Moment
                      </button>
                    </div>
                    {draft.storyMoments.map((m, idx) => (
                      <div key={m.id} className="p-3 rounded-lg bg-[#FAF9F6] border border-[#E5DDD4] space-y-2">
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            value={m.year}
                            onChange={(e) => {
                              const next = [...draft.storyMoments];
                              next[idx] = { ...m, year: e.target.value };
                              setDraft({ ...draft, storyMoments: next });
                            }}
                            className="w-20 px-2.5 py-1.5 text-xs font-mono-tabular border border-[#DDD3C8] rounded-md bg-white"
                          />
                          <input
                            type="text"
                            value={m.title}
                            onChange={(e) => {
                              const next = [...draft.storyMoments];
                              next[idx] = { ...m, title: e.target.value };
                              setDraft({ ...draft, storyMoments: next });
                            }}
                            className="flex-1 px-2.5 py-1.5 text-xs border border-[#DDD3C8] rounded-md bg-white"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setDraft({
                                ...draft,
                                storyMoments: draft.storyMoments.filter((x) => x.id !== m.id),
                              })
                            }
                            className="text-xs text-[#991B1B]"
                          >
                            Remove
                          </button>
                        </div>
                        <textarea
                          rows={2}
                          value={m.caption}
                          onChange={(e) => {
                            const next = [...draft.storyMoments];
                            next[idx] = { ...m, caption: e.target.value };
                            setDraft({ ...draft, storyMoments: next });
                          }}
                          className="w-full px-2.5 py-1.5 text-xs border border-[#DDD3C8] rounded-md bg-white"
                        />
                      </div>
                    ))}
                  </div>

                  <div className="bg-white p-6 rounded-xl border border-[#E5DDD4] space-y-4">
                    <h3 className="font-display text-lg font-semibold">
                      Gifts, Family Contacts &amp; Farewell
                    </h3>
                    <div>
                      <label className="block text-xs font-medium text-[#4E4440] mb-1">
                        Gifts Note
                      </label>
                      <input
                        type="text"
                        value={draft.giftsLine}
                        onChange={(e) => setDraft({ ...draft, giftsLine: e.target.value })}
                        className="w-full px-3 py-2 text-xs border border-[#DDD3C8] rounded-lg"
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-[#4E4440] mb-1">
                          Bride Side Contact Name
                        </label>
                        <input
                          type="text"
                          value={draft.brideContactName}
                          onChange={(e) =>
                            setDraft({ ...draft, brideContactName: e.target.value })
                          }
                          className="w-full px-3 py-2 text-xs border border-[#DDD3C8] rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-[#4E4440] mb-1">
                          Bride Side WhatsApp Number
                        </label>
                        <input
                          type="text"
                          value={draft.brideContactPhone}
                          onChange={(e) =>
                            setDraft({ ...draft, brideContactPhone: e.target.value })
                          }
                          className="w-full px-3 py-2 text-xs border border-[#DDD3C8] rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-[#4E4440] mb-1">
                          Groom Side Contact Name
                        </label>
                        <input
                          type="text"
                          value={draft.groomContactName}
                          onChange={(e) =>
                            setDraft({ ...draft, groomContactName: e.target.value })
                          }
                          className="w-full px-3 py-2 text-xs border border-[#DDD3C8] rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-[#4E4440] mb-1">
                          Groom Side WhatsApp Number
                        </label>
                        <input
                          type="text"
                          value={draft.groomContactPhone}
                          onChange={(e) =>
                            setDraft({ ...draft, groomContactPhone: e.target.value })
                          }
                          className="w-full px-3 py-2 text-xs border border-[#DDD3C8] rounded-lg"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#4E4440] mb-1">
                        Farewell Footer Line
                      </label>
                      <input
                        type="text"
                        value={draft.farewellNote}
                        onChange={(e) => setDraft({ ...draft, farewellNote: e.target.value })}
                        className="w-full px-3 py-2 text-xs border border-[#DDD3C8] rounded-lg"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* RIGHT: STICKY LIVE PHONE PREVIEW + SHARE LINKS */}
            <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#6B5D57]">
                  Live Client Preview (Updates as you type)
                </span>
                <button
                  type="button"
                  onClick={() => onOpenLiveInvite(draft.slug)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#7C1D2E] hover:underline"
                >
                  <span>Open Full Screen</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </button>
              </div>

              <InvitationPlayer invitation={draft} mode="phone" />

              {/* Shareable Client Links & Invoice Box */}
              <div className="bg-white p-5 rounded-xl border border-[#E5DDD4] space-y-3">
                <div className="flex items-baseline justify-between">
                  <h4 className="font-display text-base font-semibold">Client Links &amp; Total</h4>
                  <span className="font-mono-tabular text-base font-semibold text-[#7C1D2E]">
                    ৳{totalClientPriceBdt.toLocaleString()}
                  </span>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-[#FAF9F6] border border-[#E5DDD4]">
                    <span className="font-mono-tabular truncate text-[#4E4440]">
                      /invite/{draft.slug}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        copyToClipboard(`${getBaseOrigin()}/invite/${draft.slug}`, 'Main Link')
                      }
                      className="text-[#7C1D2E] font-semibold shrink-0 hover:underline"
                    >
                      Copy
                    </button>
                  </div>

                  {draft.enableSideLinks && (
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          copyToClipboard(
                            `${getBaseOrigin()}/invite/${draft.slug}?side=bride`,
                            'Bride Link'
                          )
                        }
                        className="py-2 px-3 rounded-lg border border-[#DDD3C8] text-xs font-medium hover:bg-[#FAF9F6]"
                      >
                        Copy Bride Side Link
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          copyToClipboard(
                            `${getBaseOrigin()}/invite/${draft.slug}?side=groom`,
                            'Groom Link'
                          )
                        }
                        className="py-2 px-3 rounded-lg border border-[#DDD3C8] text-xs font-medium hover:bg-[#FAF9F6]"
                      >
                        Copy Groom Side Link
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: GUEST LIST & PERSONALIZED LINKS */}
        {tab === 'guests' && draft && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 space-y-6">
              <div className="bg-white p-6 rounded-xl border border-[#E5DDD4] space-y-4">
                <div>
                  <h2 className="font-display text-xl font-semibold">
                    Add Guest Family (Personal Link)
                  </h2>
                  <p className="text-xs text-[#6B5D57] mt-1">
                    Each family gets a link showing their own name on the opening screen and only
                    the events they are invited to.
                  </p>
                </div>

                <form onSubmit={handleAddSingleGuest} className="space-y-3">
                  <div>
                    <label className="block text-xs font-medium text-[#4E4440] mb-1">
                      Family / Guest Name
                    </label>
                    <input
                      type="text"
                      value={guestNameInput}
                      onChange={(e) => setGuestNameInput(e.target.value)}
                      placeholder="e.g. Dr. Tariq & Family"
                      className="w-full px-3 py-2 text-xs border border-[#DDD3C8] rounded-lg"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-xs font-medium text-[#4E4440] mb-1">
                        WhatsApp (Optional)
                      </label>
                      <input
                        type="text"
                        value={guestPhoneInput}
                        onChange={(e) => setGuestPhoneInput(e.target.value)}
                        placeholder="+88017..."
                        className="w-full px-3 py-2 text-xs border border-[#DDD3C8] rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#4E4440] mb-1">
                        Family Side
                      </label>
                      <select
                        value={guestSideInput}
                        onChange={(e) =>
                          setGuestSideInput(e.target.value as 'bride' | 'groom' | 'both')
                        }
                        className="w-full px-2.5 py-2 text-xs border border-[#DDD3C8] rounded-lg bg-white"
                      >
                        <option value="both">Both / Common</option>
                        <option value="bride">Bride Side</option>
                        <option value="groom">Groom Side</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <p className="text-xs font-medium text-[#4E4440] mb-1.5">
                      Invited Events for This Guest
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {draft.events.map((ev) => {
                        const checked = guestEventIdsInput.includes(ev.id);
                        return (
                          <button
                            key={ev.id}
                            type="button"
                            onClick={() =>
                              setGuestEventIdsInput((prev) =>
                                prev.includes(ev.id)
                                  ? prev.filter((x) => x !== ev.id)
                                  : [...prev, ev.id]
                              )
                            }
                            className={`px-2.5 py-1 rounded-md text-[11px] font-medium border ${
                              checked
                                ? 'bg-[#7C1D2E] text-white border-[#7C1D2E]'
                                : 'bg-[#FAF9F6] text-[#5A4E4A] border-[#DDD3C8]'
                            }`}
                          >
                            {ev.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 px-4 rounded-lg text-xs font-semibold bg-[#1A1514] text-white hover:bg-[#332A28]"
                  >
                    + Add Guest &amp; Generate Link
                  </button>
                </form>
              </div>

              <div className="bg-white p-6 rounded-xl border border-[#E5DDD4] space-y-3">
                <h3 className="font-display text-lg font-semibold">Bulk Paste Guest List</h3>
                <p className="text-xs text-[#6B5D57]">
                  Paste one family name per line to generate personalized links in seconds.
                </p>
                <textarea
                  rows={4}
                  value={bulkGuestText}
                  onChange={(e) => setBulkGuestText(e.target.value)}
                  placeholder={'Karim Chacha & Family\nNusrat Apu & Family\nTanvir Ahmed'}
                  className="w-full px-3 py-2 text-xs border border-[#DDD3C8] rounded-lg"
                />
                <button
                  type="button"
                  onClick={handleBulkImportGuests}
                  className="w-full py-2 px-4 rounded-lg text-xs font-semibold bg-[#EFE9E0] text-[#1A1514] hover:bg-[#E3DACD]"
                >
                  Import All Lines
                </button>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-4">
              <div className="bg-white p-5 rounded-xl border border-[#E5DDD4] flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-xl font-semibold">
                    Personal Guest Links ({draft.guests.length})
                  </h2>
                  <p className="text-xs text-[#6B5D57]">
                    Add-on Fee: <span className="font-mono-tabular font-semibold">৳{guestAddonBdt}</span>{' '}
                    (Free up to 50 · ৳500 up to 200 · ৳1,000 for 200+)
                  </p>
                </div>
                <span className="font-mono-tabular text-sm font-semibold text-[#7C1D2E]">
                  Order Total: ৳{totalClientPriceBdt.toLocaleString()}
                </span>
              </div>

              <div className="bg-white rounded-xl border border-[#E5DDD4] divide-y divide-[#F1ECE6]">
                {draft.guests.length === 0 ? (
                  <div className="p-10 text-center text-xs text-[#6B5D57]">
                    No personal guest links yet. Add a family on the left to generate their link.
                  </div>
                ) : (
                  draft.guests.map((g) => {
                    const sideParam = g.side !== 'both' ? `&side=${g.side}` : '';
                    const fullUrl = `${getBaseOrigin()}/invite/${draft.slug}?guest=${g.id}${sideParam}`;
                    const waMsg = `Assalamu Alaikum ${g.guestName},\nYou are warmly invited to ${draft.partnerOneName} & ${draft.partnerTwoName}'s celebration.\n\nOpen your personal invitation here:\n${fullUrl}`;
                    return (
                      <div
                        key={g.id}
                        className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="space-y-0.5 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-semibold text-[#1A1514] truncate">
                              {g.guestName}
                            </span>
                            <span className="text-[11px] text-[#6B5D57] capitalize">
                              · {g.side}
                            </span>
                            {g.openedAt && (
                              <span className="text-[11px] text-[#166534] font-medium">
                                · Opened
                              </span>
                            )}
                          </div>
                          <p className="font-mono-tabular text-[11px] text-[#7C1D2E] truncate">
                            /invite/{draft.slug}?guest={g.id}
                          </p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() =>
                              onOpenLiveInvite(
                                draft.slug,
                                g.side === 'both' ? undefined : g.side,
                                g.id
                              )
                            }
                            className="px-2.5 py-1.5 rounded-md border border-[#DDD3C8] text-xs font-medium hover:bg-[#FAF9F6]"
                          >
                            Preview
                          </button>
                          <button
                            type="button"
                            onClick={() => copyToClipboard(fullUrl, g.guestName)}
                            className="px-2.5 py-1.5 rounded-md border border-[#DDD3C8] text-xs font-medium hover:bg-[#FAF9F6]"
                          >
                            Copy Link
                          </button>
                          <a
                            href={buildWhatsAppShareUrl(g.phone, waMsg)}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-[#166534] text-white text-xs font-medium hover:bg-[#14532D]"
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                            <span>WhatsApp</span>
                          </a>
                          <button
                            type="button"
                            onClick={() => handleRemoveGuest(g.id)}
                            className="p-1.5 rounded-md text-[#991B1B] hover:bg-red-50"
                            aria-label="Remove guest"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: RSVPS, WISHES MODERATION & CLIENT INVOICE */}
        {tab === 'rsvps' && draft && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl font-semibold text-[#1A1514]">
                  RSVPs, Wishes &amp; Client Handover — {draft.clientName}
                </h2>
                <p className="text-xs text-[#6B5D57] mt-0.5">
                  Track confirmed headcounts per ceremony, approve guest wishes, and export for
                  catering.
                </p>
              </div>
              <a
                href={`/api/invitations/${draft.id}/export-csv`}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#1A1514] text-white rounded-lg hover:bg-[#332A28] self-start"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download Caterer CSV</span>
              </a>
            </div>

            {/* Event-by-Event Headcount Strip */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {draft.events.map((ev) => {
                const count = draft.rsvps
                  .filter((r) => r.attending && r.eventIds.includes(ev.id))
                  .reduce((sum, r) => sum + r.guestCount, 0);
                return (
                  <div
                    key={ev.id}
                    className="p-5 bg-white rounded-xl border border-[#E5DDD4] flex items-center justify-between"
                  >
                    <div>
                      <p className="text-xs text-[#6B5D57]">{ev.dateLabel}</p>
                      <p className="font-display text-base font-semibold mt-0.5">{ev.name}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-mono-tabular text-2xl font-semibold text-[#7C1D2E]">
                        {count}
                      </p>
                      <p className="text-[11px] text-[#6B5D57]">Confirmed Guests</p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* RSVPs Table */}
              <div className="lg:col-span-7 bg-white rounded-xl border border-[#E5DDD4] overflow-hidden">
                <div className="p-4 border-b border-[#E5DDD4] flex items-center justify-between gap-3">
                  <h3 className="font-display text-lg font-semibold flex items-center gap-2">
                    <Users className="w-4 h-4 text-[#7C1D2E]" />
                    <span>Guest Replies ({draft.rsvps.length})</span>
                  </h3>
                  <div className="inline-flex items-center gap-1 p-1 bg-[#F3EFE9] rounded-md">
                    {(['all', 'bride', 'groom'] as const).map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setRsvpSideFilter(s)}
                        className={`px-2.5 py-1 text-[11px] font-medium rounded capitalize ${
                          rsvpSideFilter === s ? 'bg-white text-[#1A1514]' : 'text-[#5A4E4A]'
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="divide-y divide-[#F1ECE6]">
                  {draft.rsvps
                    .filter((r) => rsvpSideFilter === 'all' || r.side === rsvpSideFilter)
                    .map((r) => (
                      <div key={r.id} className="p-4 flex items-center justify-between gap-4 text-xs">
                        <div>
                          <p className="font-semibold text-sm text-[#1A1514]">{r.guestName}</p>
                          <p className="text-[#6B5D57] mt-0.5 capitalize">
                            {r.side} Side ·{' '}
                            {r.attending
                              ? `${r.guestCount} guest(s)`
                              : 'Unable to attend'}
                          </p>
                        </div>
                        <span
                          className={`font-semibold ${
                            r.attending ? 'text-[#166534]' : 'text-[#991B1B]'
                          }`}
                        >
                          {r.attending ? 'Coming' : 'Regrets'}
                        </span>
                      </div>
                    ))}
                  {draft.rsvps.length === 0 && (
                    <div className="p-8 text-center text-xs text-[#6B5D57]">
                      No RSVPs submitted yet for this client.
                    </div>
                  )}
                </div>
              </div>

              {/* Wishes Moderation & Client Invoice Summary */}
              <div className="lg:col-span-5 space-y-6">
                <div className="bg-white rounded-xl border border-[#E5DDD4] p-5 space-y-4">
                  <h3 className="font-display text-lg font-semibold">
                    Guest Wishes Moderation ({draft.wishes.length})
                  </h3>
                  <div className="space-y-3">
                    {draft.wishes.length === 0 ? (
                      <p className="text-xs text-[#6B5D57]">No wishes submitted yet.</p>
                    ) : (
                      draft.wishes.map((w) => (
                        <div
                          key={w.id}
                          className="p-3.5 rounded-lg bg-[#FAF9F6] border border-[#E5DDD4] space-y-2"
                        >
                          <p className="text-xs italic text-[#1A1514]">“{w.message}”</p>
                          <div className="flex items-center justify-between">
                            <span className="text-[11px] font-medium text-[#6B5D57]">
                              — {w.guestName}
                            </span>
                            <button
                              type="button"
                              onClick={() => onToggleWish(draft.id, w.id, !w.approved)}
                              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-semibold ${
                                w.approved
                                  ? 'bg-[#166534] text-white'
                                  : 'bg-[#EFE9E0] text-[#1A1514] hover:bg-[#E2D9CC]'
                              }`}
                            >
                              <Check className="w-3 h-3" />
                              <span>{w.approved ? 'Approved' : 'Approve'}</span>
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* Client Handover / Order Receipt */}
                <div className="bg-[#1A1514] text-[#FAF9F6] rounded-xl p-5 space-y-3">
                  <h3 className="font-display text-lg font-semibold">
                    Client Order Receipt &amp; Handover
                  </h3>
                  <div className="text-xs space-y-1.5 text-[#D8CEC9]">
                    <div className="flex justify-between">
                      <span>Design ({draft.designName})</span>
                      <span className="font-mono-tabular">৳{draft.basePriceBdt.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Personal Links ({draft.guests.length} guests)</span>
                      <span className="font-mono-tabular">৳{guestAddonBdt.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between pt-2 border-t border-[#38302D] text-white font-semibold text-sm">
                      <span>Total Payable</span>
                      <span className="font-mono-tabular text-[#D9AE5F]">
                        ৳{totalClientPriceBdt.toLocaleString()}
                      </span>
                    </div>
                  </div>
                  <a
                    href={buildWhatsAppShareUrl(
                      draft.clientPhone,
                      `Hello ${draft.clientName}, your custom Chiitra digital invitation (${draft.designName}) is ready!\n\nLive Link: ${getBaseOrigin()}/invite/${draft.slug}\nOrder Total: ৳${totalClientPriceBdt}\n\nThank you for choosing Chiitra · চিত্রা!`
                    )}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full py-2.5 px-4 rounded-lg bg-[#D9AE5F] text-[#1A1514] text-xs font-semibold inline-flex items-center justify-center gap-1.5 hover:bg-[#E5BE78]"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Send Live Link &amp; Invoice to Client</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* NEW CLIENT ORDER MODAL */}
      {showNewModal && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShowNewModal(false)}
        >
          <div
            className="bg-white rounded-2xl max-w-md w-full p-6 space-y-5 border border-[#E5DDD4] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl font-semibold">Create New Client Order</h3>
              <button
                type="button"
                onClick={() => setShowNewModal(false)}
                className="p-1.5 rounded-lg hover:bg-[#F3EFE9]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateNewOrder} className="space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-[#4E4440] mb-1">
                  Select Design Template
                </label>
                <select
                  value={newDesignId}
                  onChange={(e) => setNewDesignId(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-[#DDD3C8] rounded-lg bg-white"
                >
                  {DESIGN_TEMPLATES.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name} — {t.tier} (৳{t.priceBdt})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#4E4440] mb-1">
                  Client / Buyer Name
                </label>
                <input
                  type="text"
                  required
                  value={newClientName}
                  onChange={(e) => setNewClientName(e.target.value)}
                  placeholder="e.g. Rafi Ahmed"
                  className="w-full px-3 py-2 text-xs border border-[#DDD3C8] rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#4E4440] mb-1">
                  Client WhatsApp Number
                </label>
                <input
                  type="text"
                  value={newClientPhone}
                  onChange={(e) => setNewClientPhone(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-[#DDD3C8] rounded-lg"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-medium text-[#4E4440] mb-1">
                    Bride / Celebrant Name
                  </label>
                  <input
                    type="text"
                    required
                    value={newPartnerOne}
                    onChange={(e) => setNewPartnerOne(e.target.value)}
                    placeholder="e.g. Tania"
                    className="w-full px-3 py-2 text-xs border border-[#DDD3C8] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#4E4440] mb-1">
                    Groom / Event Subtitle
                  </label>
                  <input
                    type="text"
                    required
                    value={newPartnerTwo}
                    onChange={(e) => setNewPartnerTwo(e.target.value)}
                    placeholder="e.g. Rafi"
                    className="w-full px-3 py-2 text-xs border border-[#DDD3C8] rounded-lg"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#4E4440] mb-1">
                  Custom Link Slug (Optional)
                </label>
                <input
                  type="text"
                  value={newSlug}
                  onChange={(e) => setNewSlug(e.target.value)}
                  placeholder="tania-weds-rafi"
                  className="w-full px-3 py-2 text-xs font-mono-tabular border border-[#DDD3C8] rounded-lg"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 px-4 rounded-lg text-xs font-semibold bg-[#7C1D2E] text-white hover:bg-[#641524]"
              >
                Create &amp; Start Customizing
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
