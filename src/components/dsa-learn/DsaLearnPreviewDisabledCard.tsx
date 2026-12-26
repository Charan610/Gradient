'use client';

import Link from 'next/link';
import { ArrowLeft, Settings } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { useDsaLearnPreviewFlag } from './useDsaLearnPreviewFlag';

export function DsaLearnPreviewDisabledCard() {
  const { setOverride } = useDsaLearnPreviewFlag();

  return (
    <AppShell>
      <section
        style={{
          maxWidth: 680,
          margin: '32px auto',
          padding: 24,
          borderRadius: 16,
          border: '1px solid var(--hairline)',
          background: 'var(--surface)',
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
        }}
        aria-label="DSA Learn preview disabled"
      >
        <h1 style={{ fontSize: 22, fontWeight: 800 }}>DSA Learn preview is currently off</h1>
        <p style={{ color: 'var(--ink-secondary)', lineHeight: 1.6 }}>
          Legacy DSA pattern practice and guided C++ lessons remain active. Turning the preview flag back on restores your saved DSA Learn progress, notes, stars, bookmarks, and offline downloads immediately—nothing was deleted.
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
          <Link href="/app/subjects/dsa" className="buttonPrimary">
            <ArrowLeft size={16} aria-hidden="true" />
            Return to DSA Practice
          </Link>
          <button
            type="button"
            className="buttonSecondary"
            onClick={() => setOverride(true)}
          >
            Enable DSA Learn Preview Locally
          </button>
          <Link href="/app/settings" className="buttonSecondary">
            <Settings size={15} aria-hidden="true" />
            Settings
          </Link>
        </div>
      </section>
    </AppShell>
  );
}
