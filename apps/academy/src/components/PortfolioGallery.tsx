"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Play, X } from "lucide-react";
import type { ApprovedGalleryMedia, PortfolioCategory } from "@/lib/public-content";

export function PortfolioGallery({ categories }: { categories: readonly PortfolioCategory[] }) {
  const [selectedMedia, setSelectedMedia] = useState<ApprovedGalleryMedia | null>(null);
  const dialogRef = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (selectedMedia && !dialog.open) dialog.showModal();
    if (!selectedMedia && dialog.open) dialog.close();
  }, [selectedMedia]);

  const closePreview = () => dialogRef.current?.close();

  return (
    <>
      <div className="portfolio-category-list">
        {categories.map((category) => (
          <section key={category.id} id={category.id} className="portfolio-category" aria-labelledby={`${category.id}-heading`}>
            <div className="portfolio-category__heading">
              <div>
                <p className="public-eyebrow">GDI portfolio · owner-approved media only</p>
                <h2 id={`${category.id}-heading`}>{category.title}</h2>
              </div>
              <span className="portfolio-category__count">{category.media.length ? `${category.media.length} item${category.media.length === 1 ? "" : "s"}` : "Awaiting approved media"}</span>
            </div>
            <p className="portfolio-category__description">{category.description}</p>
            {category.media.length ? (
              <div className="portfolio-media-grid">
                {category.media.map((media) => (
                  <button
                    className="portfolio-media-card"
                    type="button"
                    key={media.id}
                    aria-haspopup="dialog"
                    aria-label={`Preview ${category.title}: ${media.caption}`}
                    onClick={() => setSelectedMedia(media)}
                  >
                    <span className="portfolio-media-card__visual">
                      {media.kind === "image" ? (
                        <Image src={media.src} alt={media.alt} fill sizes="(max-width: 700px) 100vw, (max-width: 1080px) 50vw, 33vw" loading="lazy" />
                      ) : media.poster ? (
                        <Image src={media.poster} alt="" fill sizes="(max-width: 700px) 100vw, (max-width: 1080px) 50vw, 33vw" loading="lazy" />
                      ) : (
                        <span className="portfolio-media-card__video-placeholder" aria-hidden="true" />
                      )}
                      {media.kind === "video" ? <span className="portfolio-media-card__play" aria-hidden="true"><Play fill="currentColor" /></span> : null}
                    </span>
                    <span className="portfolio-media-card__caption">{media.caption}</span>
                  </button>
                ))}
              </div>
            ) : (
              <div className="portfolio-empty-state">
                <span className="portfolio-empty-state__icon" aria-hidden="true"><span /></span>
                <div>
                  <h3>No owner-approved public media supplied yet</h3>
                  <p>Only media cleared for public use, with accurate context and permissions, will be shown here.</p>
                </div>
              </div>
            )}
          </section>
        ))}
      </div>

      <dialog
        ref={dialogRef}
        className="portfolio-lightbox"
        aria-labelledby="portfolio-lightbox-title"
        onClose={() => setSelectedMedia(null)}
        onClick={(event) => {
          if (event.target === event.currentTarget) closePreview();
        }}
      >
        {selectedMedia ? (
          <div className="portfolio-lightbox__content">
            <div className="portfolio-lightbox__topbar">
              <div>
                <p className="public-eyebrow">Owner-approved GDI media</p>
                <h2 id="portfolio-lightbox-title">Media preview</h2>
              </div>
              <button type="button" className="portfolio-lightbox__close" aria-label="Close media preview" onClick={closePreview}><X aria-hidden="true" /></button>
            </div>
            <div className="portfolio-lightbox__visual">
              {selectedMedia.kind === "image" ? (
                <Image src={selectedMedia.src} alt={selectedMedia.alt} fill sizes="(max-width: 900px) 96vw, 80vw" priority />
              ) : (
                <video controls preload="metadata" poster={selectedMedia.poster} aria-label={selectedMedia.alt}>
                  <source src={selectedMedia.src} />
                  Your browser does not support this video.
                </video>
              )}
            </div>
            <p className="portfolio-lightbox__caption">{selectedMedia.caption}</p>
          </div>
        ) : null}
      </dialog>
    </>
  );
}
