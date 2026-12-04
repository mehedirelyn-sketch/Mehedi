import type { InvitationEvent, InvitationRecord } from '../types/invitation';

export function downloadEventIcs(event: InvitationEvent, invitation: InvitationRecord): void {
  const start = new Date(event.isoDateTime || invitation.eventDateISO);
  const validStart = Number.isNaN(start.getTime()) ? new Date() : start;
  const end = new Date(validStart.getTime() + 3 * 60 * 60 * 1000);

  const fmt = (d: Date) =>
    d
      .toISOString()
      .replace(/[-:]/g, '')
      .replace(/\.\d{3}/, '');

  const summary = `${invitation.partnerOneName} & ${invitation.partnerTwoName} — ${event.name}`;
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Chiitra//Digital Invitations//EN',
    'BEGIN:VEVENT',
    `UID:${event.id}-${invitation.slug}@chiitra`,
    `DTSTAMP:${fmt(new Date())}`,
    `DTSTART:${fmt(validStart)}`,
    `DTEND:${fmt(end)}`,
    `SUMMARY:${summary}`,
    `LOCATION:${event.venueName}, ${event.venueAddress}`,
    `DESCRIPTION:${invitation.headlineLabel} (${invitation.hashtag})`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${invitation.slug}-${event.id}.ics`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function buildWhatsAppShareUrl(phone: string | undefined, message: string): string {
  const digits = (phone || '').replace(/[^\d]/g, '');
  const encoded = encodeURIComponent(message);
  if (digits.length >= 8) {
    return `https://wa.me/${digits}?text=${encoded}`;
  }
  return `https://wa.me/?text=${encoded}`;
}
