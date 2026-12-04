import { useCallback, useEffect, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { createStarterInvitationFromTemplate } from './data/designs';
import { DesignDetailView } from './components/DesignDetailView';
import { InvitationPlayer } from './components/InvitationPlayer';
import { Storefront } from './components/Storefront';
import { StudioView } from './components/StudioView';
import type { DesignTemplate, InvitationRecord, OpeningStyle } from './types/invitation';

type RouteState =
  | { view: 'storefront' }
  | { view: 'studio' }
  | { view: 'design'; designId: string; paletteId?: string; openingStyle?: OpeningStyle }
  | { view: 'invite'; slug: string; side?: 'bride' | 'groom'; guestId?: string };

function parseLocationRoute(): RouteState {
  const path = window.location.pathname;
  const params = new URLSearchParams(window.location.search);

  if (path.startsWith('/invite/')) {
    const slug = decodeURIComponent(path.replace('/invite/', '').replace(/\/$/, ''));
    const sideParam = params.get('side');
    const guestId = params.get('guest') || undefined;
    return {
      view: 'invite',
      slug,
      side: sideParam === 'bride' || sideParam === 'groom' ? sideParam : undefined,
      guestId,
    };
  }
  if (path.startsWith('/designs/')) {
    const designId = decodeURIComponent(path.replace('/designs/', '').replace(/\/$/, ''));
    const paletteId = params.get('colour') || undefined;
    const openingParam = params.get('opening') as OpeningStyle | null;
    return {
      view: 'design',
      designId,
      paletteId,
      openingStyle: openingParam || undefined,
    };
  }
  if (path.startsWith('/studio')) {
    return { view: 'studio' };
  }
  return { view: 'storefront' };
}

export default function App() {
  const [route, setRoute] = useState<RouteState>(() => parseLocationRoute());
  const [invitations, setInvitations] = useState<InvitationRecord[]>([]);
  const [activeStudioId, setActiveStudioId] = useState<string | null>(null);
  const [liveInvite, setLiveInvite] = useState<InvitationRecord | null>(null);
  const [liveError, setLiveError] = useState('');
  const [loadingInvite, setLoadingInvite] = useState(false);

  const navigate = useCallback((url: string) => {
    window.history.pushState({}, '', url);
    setRoute(parseLocationRoute());
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    const onPop = () => setRoute(parseLocationRoute());
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const fetchAllInvitations = useCallback(async () => {
    try {
      const res = await fetch('/api/invitations');
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data.invitations)) {
        setInvitations(data.invitations);
        setActiveStudioId((prev) => prev || data.invitations[0]?.id || null);
      }
    } catch {
      // Ignore transient network errors
    }
  }, []);

  useEffect(() => {
    fetchAllInvitations();
  }, [fetchAllInvitations]);

  useEffect(() => {
    if (route.view !== 'invite') return;
    let cancelled = false;
    setLoadingInvite(true);
    setLiveError('');

    const qs = new URLSearchParams({ track: '1' });
    if (route.guestId) qs.set('guest', route.guestId);

    fetch(`/api/invitations/${encodeURIComponent(route.slug)}?${qs.toString()}`)
      .then(async (res) => {
        if (!res.ok) {
          throw new Error('This invitation link could not be found.');
        }
        return res.json();
      })
      .then((data) => {
        if (!cancelled && data.invitation) {
          setLiveInvite(data.invitation);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setLiveError(err instanceof Error ? err.message : 'Unable to load invitation.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingInvite(false);
      });

    return () => {
      cancelled = true;
    };
  }, [route]);

  const handleCreateInvitation = async (record: InvitationRecord) => {
    const res = await fetch('/api/invitations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(record),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data.error || 'Could not create invitation');
    }
    const data = await res.json();
    const created = data.invitation as InvitationRecord;
    setInvitations((prev) => [created, ...prev]);
    return created;
  };

  const handleUpdateInvitation = async (id: string, updates: Partial<InvitationRecord>) => {
    const res = await fetch(`/api/invitations/${encodeURIComponent(id)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data.error || 'Could not update invitation');
    }
    const data = await res.json();
    const updated = data.invitation as InvitationRecord;
    setInvitations((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
    return updated;
  };

  const handleDeleteInvitation = async (id: string) => {
    const res = await fetch(`/api/invitations/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    if (!res.ok) return;
    setInvitations((prev) => {
      const next = prev.filter((i) => i.id !== id);
      if (activeStudioId === id) {
        setActiveStudioId(next[0]?.id || null);
      }
      return next;
    });
  };

  const handleToggleWish = async (invId: string, wishId: string, approved: boolean) => {
    const res = await fetch(
      `/api/invitations/${encodeURIComponent(invId)}/wishes/${encodeURIComponent(wishId)}`,
      {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ approved }),
      }
    );
    if (!res.ok) return;
    const data = await res.json();
    const updated = data.invitation as InvitationRecord;
    setInvitations((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
  };

  const handleCustomizeTemplate = async (
    template: DesignTemplate,
    paletteId: string,
    openingStyle: OpeningStyle
  ) => {
    const starter = createStarterInvitationFromTemplate(template, {
      paletteId,
      openingStyle,
      clientName: `New ${template.name} Client`,
      slug: `${template.id}-${Date.now().toString(36).slice(-4)}`,
      orderStatus: 'draft',
    });
    const created = await handleCreateInvitation(starter);
    setActiveStudioId(created.id);
    navigate('/studio');
  };

  const handleOpenLiveInvite = (slug: string, side?: 'bride' | 'groom', guestId?: string) => {
    const params = new URLSearchParams();
    if (side) params.set('side', side);
    if (guestId) params.set('guest', guestId);
    const qs = params.toString();
    navigate(`/invite/${encodeURIComponent(slug)}${qs ? `?${qs}` : ''}`);
  };

  if (route.view === 'invite') {
    if (loadingInvite) {
      return (
        <div className="min-h-screen bg-[#120E0D] text-[#FAF9F6] flex items-center justify-center p-6">
          <p className="font-display text-lg tracking-wide">Opening your invitation...</p>
        </div>
      );
    }
    if (liveError || !liveInvite) {
      return (
        <div className="min-h-screen bg-[#FAF9F6] text-[#1A1514] flex flex-col items-center justify-center p-6 text-center space-y-4">
          <h1 className="font-display text-2xl font-semibold">Invitation Not Found</h1>
          <p className="text-sm text-[#5A4E4A] max-w-md">
            {liveError || 'Please check the invitation link or return to Chiitra storefront.'}
          </p>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="px-4 py-2 text-xs font-semibold bg-[#7C1D2E] text-white rounded-lg"
          >
            Back to Chiitra
          </button>
        </div>
      );
    }

    return (
      <div className="relative">
        <button
          type="button"
          onClick={() => navigate('/studio')}
          className="fixed bottom-4 left-4 z-50 inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#1A1514]/85 text-white text-xs font-medium backdrop-blur-md border border-white/15 hover:bg-[#1A1514]"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Chiitra Studio</span>
        </button>

        <InvitationPlayer
          invitation={liveInvite}
          mode="fullscreen"
          sideOverride={route.side}
          guestId={route.guestId}
          liveApi
          onRsvpSubmitted={(updated) => {
            setLiveInvite(updated);
            setInvitations((prev) =>
              prev.map((item) => (item.id === updated.id ? updated : item))
            );
          }}
        />
      </div>
    );
  }

  if (route.view === 'studio') {
    return (
      <StudioView
        invitations={invitations}
        activeId={activeStudioId}
        onSelectId={setActiveStudioId}
        onBackToStorefront={() => navigate('/')}
        onOpenLiveInvite={handleOpenLiveInvite}
        onCreateInvitation={handleCreateInvitation}
        onUpdateInvitation={handleUpdateInvitation}
        onDeleteInvitation={handleDeleteInvitation}
        onToggleWish={handleToggleWish}
      />
    );
  }

  const handleOpenDesignDetail = (
    designId: string,
    paletteId?: string,
    openingStyle?: OpeningStyle
  ) => {
    const params = new URLSearchParams();
    if (paletteId) params.set('colour', paletteId);
    if (openingStyle) params.set('opening', openingStyle);
    const qs = params.toString();
    navigate(`/designs/${encodeURIComponent(designId)}${qs ? `?${qs}` : ''}`);
  };

  if (route.view === 'design') {
    return (
      <DesignDetailView
        designId={route.designId}
        initialPaletteId={route.paletteId}
        initialOpeningStyle={route.openingStyle}
        onBackToDesigns={() => navigate('/')}
        onOpenDesign={(id) => handleOpenDesignDetail(id)}
        onOpenStudio={() => navigate('/studio')}
        onCustomizeTemplate={handleCustomizeTemplate}
      />
    );
  }

  return (
    <Storefront
      onOpenStudio={() => navigate('/studio')}
      onOpenDesignDetail={handleOpenDesignDetail}
      onCustomizeTemplate={handleCustomizeTemplate}
      onOpenSampleInvite={(slug) => handleOpenLiveInvite(slug)}
    />
  );
}
