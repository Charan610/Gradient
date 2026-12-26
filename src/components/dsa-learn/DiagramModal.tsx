'use client';

import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { Maximize2, X, ZoomIn } from 'lucide-react';
import { getDiagramById, type DsaLearnDiagramMeta } from '@/lib/dsa-learn/diagrams';
import styles from './DiagramModal.module.scss';

export interface DiagramModalProps {
  diagram?: DsaLearnDiagramMeta;
  diagramId?: string;
  className?: string;
}

const ZOOM_LEVELS = [1, 1.5, 2] as const;
type ZoomLevel = (typeof ZOOM_LEVELS)[number];

export function DiagramModal({ diagram, diagramId, className }: DiagramModalProps) {
  const resolved = diagram ?? (diagramId ? getDiagramById(diagramId) : undefined);
  const titleId = useId();
  const descId = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const pressedOutsideRef = useRef(false);

  const [isOpen, setIsOpen] = useState(false);
  const [zoom, setZoom] = useState<ZoomLevel>(1);

  const openModal = useCallback(() => {
    setZoom(1);
    setIsOpen(true);
  }, []);

  const closeModal = useCallback(() => {
    setIsOpen(false);
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen) {
      if (!dialog.open) {
        dialog.showModal();
      }
      return;
    }

    if (dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  const handleDialogClose = useCallback(() => {
    setIsOpen(false);
    if (triggerRef.current && triggerRef.current.isConnected) {
      triggerRef.current.focus();
    }
  }, []);

  const isOutsideDialogBounds = (clientX: number, clientY: number, dialog: HTMLDialogElement) => {
    const rect = dialog.getBoundingClientRect();
    return (
      clientX < rect.left ||
      clientX > rect.right ||
      clientY < rect.top ||
      clientY > rect.bottom
    );
  };

  if (!resolved) return null;

  return (
    <figure className={`${styles.figure} ${className ?? ''}`}>
      <button
        ref={triggerRef}
        type="button"
        className={styles.previewButton}
        onClick={openModal}
        aria-label={`Zoom diagram: ${resolved.title}`}
      >
        <div className={styles.previewToolbar}>
          <span className={styles.previewBadge}>Local offline SVG</span>
          <span className={styles.zoomHint}>
            <Maximize2 size={14} aria-hidden="true" />
            Click to zoom
          </span>
        </div>
        <img
          src={resolved.svgPath}
          alt={resolved.alt}
          width={resolved.width}
          height={resolved.height}
          loading="lazy"
          decoding="async"
          className={styles.previewImage}
        />
      </button>

      <figcaption className={styles.caption}>
        <strong>{resolved.title}</strong>
        <span>{resolved.caption}</span>
      </figcaption>

      <dialog
        ref={dialogRef}
        className={styles.dialog}
        aria-labelledby={titleId}
        aria-describedby={descId}
        {...({ closedby: 'any' } as Record<string, string>)}
        onCancel={event => {
          event.preventDefault();
          closeModal();
        }}
        onClose={handleDialogClose}
        onPointerDown={event => {
          const dialog = event.currentTarget;
          pressedOutsideRef.current =
            event.target === dialog && isOutsideDialogBounds(event.clientX, event.clientY, dialog);
        }}
        onPointerUp={event => {
          const dialog = event.currentTarget;
          const releasedOutside =
            event.target === dialog && isOutsideDialogBounds(event.clientX, event.clientY, dialog);
          const wasPressedOutside = pressedOutsideRef.current;
          pressedOutsideRef.current = false;
          if (wasPressedOutside && releasedOutside) {
            closeModal();
          }
        }}
      >
        {isOpen && (
          <div className={styles.dialogInner}>
            <header className={styles.modalHeader}>
              <div className={styles.modalTitleGroup}>
                <h1 id={titleId} className={styles.modalTitle}>
                  {resolved.title}
                </h1>
                <p id={descId} className={styles.modalAlt}>
                  {resolved.caption}
                </p>
              </div>
              <div className={styles.modalControls}>
                <div className={styles.zoomGroup} role="group" aria-label="Diagram zoom level">
                  <ZoomIn size={15} aria-hidden="true" />
                  {ZOOM_LEVELS.map(level => (
                    <button
                      key={level}
                      type="button"
                      className={styles.zoomBtn}
                      aria-pressed={zoom === level}
                      onClick={() => setZoom(level)}
                    >
                      {level}x
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  className={styles.closeBtn}
                  onClick={closeModal}
                  aria-label="Close diagram viewer"
                  autoFocus
                >
                  <X size={18} aria-hidden="true" />
                </button>
              </div>
            </header>

            <div className={styles.stage} tabIndex={0} aria-label="Zoomable diagram viewport">
              <img
                src={resolved.svgPath}
                alt={resolved.alt}
                width={resolved.width}
                height={resolved.height}
                className={styles.modalImage}
                style={
                  zoom === 1
                    ? undefined
                    : { width: `${zoom * 100}%`, maxWidth: 'none', height: 'auto' }
                }
              />
            </div>

            <footer className={styles.modalFooter}>
              <p className={styles.altText}>{resolved.alt}</p>
              <span className={styles.shortcutHint}>
                <kbd>Esc</kbd> Close
              </span>
            </footer>
          </div>
        )}
      </dialog>
    </figure>
  );
}
