'use client';

import Image from 'next/image';
import { useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Maximize2, X } from 'lucide-react';

const views = [
  {
    src: '/jetis/papan-jetis.webp',
    width: 765,
    height: 820,
    title: 'Papan nama',
    alt: "Papan Warkop Ya'reh yang menyala di depan cabang Jetis Kulon pada malam hari",
  },
  {
    src: '/jetis/sofa-8.webp',
    width: 574,
    height: 1020,
    title: 'Meja nomor 8',
    alt: 'Sofa dan meja kayu bernomor delapan di ruang dalam Jetis Kulon',
  },
];

function Picture({
  index,
  eager = false,
  small = false,
}: {
  index: number;
  eager?: boolean;
  small?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  const view = views[index];
  if (failed) return <span className="photo-failed">Foto {view.title.toLowerCase()} tidak bisa dimuat.</span>;
  return (
    <Image
      src={view.src}
      alt={view.alt}
      width={view.width}
      height={view.height}
      sizes={small ? '220px' : '(max-width: 740px) 90vw, 620px'}
      loading={eager ? 'eager' : 'lazy'}
      fetchPriority={eager ? 'high' : 'auto'}
      onError={() => setFailed(true)}
      className={index === 0 ? 'sign-photo' : 'table-photo'}
    />
  );
}

export function JetisPhotos({ gallery = false }: { gallery?: boolean }) {
  const [current, setCurrent] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const other = (current + 1) % views.length;
  const step = (by: number) => setCurrent((i) => (i + by + views.length) % views.length);
  function expand(index: number, trigger: HTMLButtonElement) {
    trigger.focus({ preventScroll: true });
    setCurrent(index);
    dialog.current?.showModal();
  }

  const controls = (
    <div className="photo-controls">
      <button type="button" aria-label="Foto sebelumnya" onClick={() => step(-1)}>
        <ArrowLeft size={19} />
      </button>
      <span aria-live="polite" aria-atomic="true">
        <span className="sr-only">{views[current].title}, foto </span>
        {String(current + 1).padStart(2, '0')}{' '}
        <span aria-hidden="true">/</span>
        <span className="sr-only">dari</span> {String(views.length).padStart(2, '0')}
      </span>
      <button type="button" aria-label="Foto berikutnya" onClick={() => step(1)}>
        <ArrowRight size={19} />
      </button>
    </div>
  );

  return (
    <section className={gallery ? 'photo-grid' : 'jetis-album'} aria-label="Foto Jetis Kulon">
      {gallery ? (
        views.map((view, index) => (
          <figure key={view.src}>
            <button
              type="button"
              className="photo-open"
              onClick={(event) => expand(index, event.currentTarget)}
              aria-label={'Perbesar foto ' + view.title}
            >
              <Picture index={index} />
              <Maximize2 className="photo-zoom" size={20} aria-hidden />
            </button>
            <figcaption>{view.title}</figcaption>
          </figure>
        ))
      ) : (
        <>
          <div className="photo-stage">
            <button
              className="photo-open"
              type="button"
              onClick={(event) => expand(current, event.currentTarget)}
              aria-label={'Perbesar foto ' + views[current].title}
            >
              <Picture key={current} index={current} eager />
              <Maximize2 className="photo-zoom" size={20} aria-hidden />
            </button>
            <button
              className="photo-print"
              type="button"
              onClick={() => step(1)}
              aria-label={'Tampilkan foto ' + views[other].title}
            >
              <span>
                <Picture key={other} index={other} small />
              </span>
              <i>Jetis Kulon</i>
            </button>
          </div>
          {controls}
        </>
      )}
      <dialog
        ref={dialog}
        className="photo-dialog"
        aria-label="Foto Jetis Kulon diperbesar"
        onClick={(event) => {
          if (event.target === dialog.current) dialog.current.close();
        }}
        onKeyDown={(event) => {
          if (event.key === 'ArrowLeft') step(-1);
          if (event.key === 'ArrowRight') step(1);
        }}
      >
        <div className="photo-viewer">
          <button
            type="button"
            className="photo-close"
            aria-label="Tutup foto"
            onClick={() => dialog.current?.close()}
          >
            <X size={20} />
          </button>
          <div className="photo-large">
            <Picture key={current} index={current} />
          </div>
          <div className="photo-caption">
            <strong>{views[current].title} · Jetis Kulon</strong>
            {controls}
          </div>
        </div>
      </dialog>
    </section>
  );
}
