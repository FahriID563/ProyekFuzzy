/**
 * action.ts — Modul Action Dispatcher
 */

export interface ModerationAction {
  level: string;
  status: 'safe' | 'warning' | 'muted' | 'flagged';
  color: string;
  icon: string;
  scoreRange: string;
  message: string;
  muteDuration: number;
  flagged: boolean;
  description: string;
}

export function dispatch(score: number): ModerationAction {
  if (score <= 30) {
    return {
      level: 'AMAN',
      status: 'safe',
      color: '#22c55e',
      icon: '✅',
      scoreRange: '0 – 30',
      message: 'Pesan diteruskan secara normal.',
      muteDuration: 0,
      flagged: false,
      description: 'Tidak ada tindakan diperlukan. Pesan aman dan dicatat ke log dengan label "safe".',
    };
  }
  if (score <= 55) {
    return {
      level: 'PERINGATAN',
      status: 'warning',
      color: '#eab308',
      icon: '⚠️',
      scoreRange: '31 – 55',
      message: 'Peringatan: Pesan Anda terdeteksi mengandung konten berpotensi toksik.',
      muteDuration: 0,
      flagged: false,
      description: 'Notifikasi peringatan dikirim ke pemain. Pesan tetap terkirim ke chat.',
    };
  }
  if (score <= 75) {
    return {
      level: 'MUTE SATU RONDE',
      status: 'muted',
      color: '#f97316',
      icon: '🔇',
      scoreRange: '56 – 75',
      message: 'Anda telah di-mute untuk sisa ronde ini karena perilaku toksik.',
      muteDuration: 1,
      flagged: false,
      description: 'Pemain di-mute selama sisa ronde. Pesan tidak terkirim. Mute dicabut di awal ronde berikutnya.',
    };
  }
  return {
    level: 'MUTE & FLAG',
    status: 'flagged',
    color: '#ef4444',
    icon: '🚨',
    scoreRange: '76 – 100',
    message: 'Anda telah di-mute dan pesan Anda di-flag untuk ditinjau oleh moderator.',
    muteDuration: 1,
    flagged: true,
    description: 'Pemain di-mute DAN pesan beserta konteksnya di-flag ke antrian moderator.',
  };
}
