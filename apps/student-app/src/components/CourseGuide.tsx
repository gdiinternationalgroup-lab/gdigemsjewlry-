"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, Bookmark, Clock3, Search, SlidersHorizontal } from "lucide-react";
import { COURSES, COURSE_CATEGORIES, COURSE_DETAIL_FIELDS_NOT_PROVIDED, COURSE_FEE_NOTICE, COURSE_LESSON_SEQUENCE_NOTICE, COURSE_SOURCE_NOTICE, filterCourses, getCourseBySlug, type CourseCategory } from "@gdi/academy-content/courses";

import { COURSE_BOOKMARK_KEY, parseBookmarks } from "@/lib/course-bookmarks";

export function CourseGuide() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<CourseCategory | "All disciplines">("All disciplines");
  const [saved, setSaved] = useState<string[]>([]);
  const [savedOnly, setSavedOnly] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [storageNotice, setStorageNotice] = useState("");
  useEffect(() => {
    try { setSaved(parseBookmarks(localStorage.getItem(COURSE_BOOKMARK_KEY))); }
    catch { setStorageNotice("Saved outlines are unavailable in this browser."); }
  }, []);
  const courses = useMemo(() => filterCourses({ query, category, savedOnly, savedSlugs: saved }), [query, category, savedOnly, saved]);
  const course = selected ? getCourseBySlug(selected) : undefined;
  function toggleSaved(slug: string) {
    const next = saved.includes(slug) ? saved.filter((item) => item !== slug) : [...saved, slug];
    try { localStorage.setItem(COURSE_BOOKMARK_KEY, JSON.stringify(next)); setSaved(next); setStorageNotice(""); }
    catch { setStorageNotice("Could not save this outline on this device."); }
  }
  if (course) {
    const related = [...COURSES.filter((item) => item.category === course.category && item.slug !== course.slug), ...COURSES.filter((item) => item.category !== course.category && item.slug !== course.slug)].slice(0, 3);
    return <section className="guide-detail">
      <button className="text-button guide-back" onClick={() => setSelected(null)}><ArrowLeft size={16} /> Back to course guide</button>
      <div className="guide-detail-hero"><div><p className="eyebrow">COURSE {String(course.number).padStart(2, "0")} / 12 · {course.category.toUpperCase()}</p><h1>{course.title}</h1><p className="intro">{course.introduction}</p><div className="guide-actions"><button className="glass-blue" onClick={() => toggleSaved(course.slug)} aria-pressed={saved.includes(course.slug)}><Bookmark size={17} /> {saved.includes(course.slug) ? "Saved on this device" : "Save outline"}</button><button className="glass-muted" disabled>Applications not yet available</button></div><p className="guide-small">Saving is private to this browser, not synced to an account.</p></div><figure className="detail-photo"><Image src={course.image.src} alt={course.image.alt} width={720} height={500} sizes="(max-width: 767px) 100vw, 45vw" priority /><figcaption>{course.image.caption}</figcaption></figure></div>
      <p className="review-notice">{COURSE_SOURCE_NOTICE}</p>
      <div className="guide-facts"><div><span>Training hours</span><strong>{course.hours} hours</strong></div><div><span>Training days</span><strong>{course.trainingDays ?? "Not specified"}</strong></div><div><span>Individual guide fee</span><strong>{course.feeLkr === "TBC" ? "To be confirmed" : `LKR ${course.feeLkr}`}</strong></div></div>
      {course.feeNote && <p className="guide-small">{course.feeNote}</p>}
      <p className="guide-small">{COURSE_FEE_NOTICE}</p>
      <div className="guide-columns"><div><p className="eyebrow">PROPOSED LEARNING OUTLINE</p><h2>Topics, practice &amp; outcomes</h2><p className="guide-small">{COURSE_LESSON_SEQUENCE_NOTICE}</p><details className="guide-disclosure" open><summary>What you will study</summary><ul>{course.topics.map((item) => <li key={item}>{item}</li>)}</ul></details><details className="guide-disclosure"><summary>Proposed practical activities</summary><ul>{course.practicalActivities.map((item) => <li key={item}>{item}</li>)}</ul></details><details className="guide-disclosure"><summary>Expected learning outcomes</summary><ul>{course.learningOutcomes.map((item) => <li key={item}>{item}</li>)}</ul></details></div><aside className="panel guide-aside"><p className="eyebrow">IMPORTANT INFORMATION</p><h2>Still to be confirmed</h2><p className="guide-small">The guide does not provide the following details:</p><ul>{COURSE_DETAIL_FIELDS_NOT_PROVIDED.map((item) => <li key={item}>{item}</li>)}</ul><p className="guide-small">Starting dates, schedules and lecturer assignments are also not confirmed here.</p><a className="outline" href="mailto:gdiinternationalgroup@gmail.com">Contact Admissions <ArrowRight size={15} /></a></aside></div>
      <div className="section-heading"><div><p className="eyebrow">KEEP EXPLORING</p><h2>Related outlines</h2></div></div><div className="related-list">{related.map((item) => <button key={item.slug} onClick={() => { setSelected(item.slug); window.scrollTo({ top: 0, behavior: "auto" }); }}>{item.title} <ArrowRight size={16} /></button>)}</div>
      {storageNotice && <p role="status">{storageNotice}</p>}
    </section>;
  }
  return <section className="guide"><p className="eyebrow">GDI ACADEMY · COURSE GUIDE</p><h1>Find your discipline.</h1><p className="intro">Explore 12 proposed outlines in gemmology, trade and jewellery. Discover a subject that speaks to you.</p><p className="review-notice">{COURSE_SOURCE_NOTICE}</p>
    <div className="guide-filters"><label className="guide-search"><Search size={18} aria-hidden="true" /><span className="sr-only">Search course outlines</span><input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search courses and topics" /></label><label className="guide-category"><SlidersHorizontal size={17} aria-hidden="true" /><span className="sr-only">Filter by discipline</span><select value={category} onChange={(event) => setCategory(event.target.value as CourseCategory | "All disciplines")}><option>All disciplines</option>{COURSE_CATEGORIES.map((item) => <option key={item}>{item}</option>)}</select></label><button className="outline saved-filter" aria-pressed={savedOnly} onClick={() => setSavedOnly(!savedOnly)}><Bookmark size={16} /> {savedOnly ? "Showing saved" : "Saved"} <span>{saved.length}</span></button></div>
    <div className="guide-result"><strong>{courses.length} {courses.length === 1 ? "outline" : "outlines"}</strong><span>Proposed · subject to review</span></div>{storageNotice && <p role="status">{storageNotice}</p>}
    {courses.length === 0 ? <div className="empty"><h2>No outlines found</h2><p>Try a different search or discipline.</p></div> : <div className="guide-grid">{courses.map((item) => <article className="guide-card" key={item.slug}><button className="guide-image" onClick={() => { setSelected(item.slug); window.scrollTo({ top: 0, behavior: "auto" }); }} aria-label={`View ${item.title}`}><Image src={item.image.src} alt={item.image.alt} width={600} height={400} sizes="(max-width: 767px) 90vw, (max-width: 1023px) 45vw, 30vw" /><span>Illustrative image</span></button><div className="guide-card-body"><div className="guide-card-meta"><span>{item.category}</span><button className="bookmark" onClick={() => toggleSaved(item.slug)} aria-pressed={saved.includes(item.slug)} aria-label={`${saved.includes(item.slug) ? "Remove saved" : "Save"} ${item.title}`}><Bookmark size={18} fill={saved.includes(item.slug) ? "currentColor" : "none"} /></button></div><h2>{item.title}</h2><p>{item.introduction}</p><div className="guide-card-bottom"><span><Clock3 size={15} /> {item.hours} hours</span><button onClick={() => { setSelected(item.slug); window.scrollTo({ top: 0, behavior: "auto" }); }}>View outline <ArrowRight size={15} /></button></div></div></article>)}</div>}
  </section>;
}
