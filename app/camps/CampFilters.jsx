'use client';

import { useState } from 'react';

// Level and season filters for a camp state page (Dec 2026 redesign).
//
// Every camp stays in the server-rendered HTML, so Google still reads the
// whole page; the chips only hide rows in the browser. They work by setting
// data-level-filter and data-season on the #camp-lists wrapper, and the CSS
// in app/globals.css (search "Camp filters") hides rows whose data-level
// doesn't match. Showcase rows carry no data-level (several programs from
// different levels attend), so they stay visible whatever level is picked.
//
// Chips only appear when they'd do something: a level row needs two or more
// levels on the page, a season row needs camps both inside and after the
// 45-day window.

export const LEVELS = ['D1', 'D2', 'D3', 'NAIA', 'JUCO'];

export default function CampFilters({ levels = [], hasSoon = false, hasLater = false, windowDays = 45 }) {
  const [level, setLevel] = useState('all');
  const [season, setSeason] = useState('all');
  const [emptyNote, setEmptyNote] = useState('');

  const showLevels = levels.length > 1;
  const showSeason = hasSoon && hasLater;

  // The wrapper starts as data-level-filter="all" data-season="all" from the
  // server, so nothing runs until a chip is pressed.
  function apply(nextLevel, nextSeason) {
    setLevel(nextLevel);
    setSeason(nextSeason);
    const box = document.getElementById('camp-lists');
    if (!box) return;
    box.dataset.levelFilter = nextLevel;
    box.dataset.season = nextSeason;
    if (nextLevel === 'all') {
      setEmptyNote('');
      return;
    }
    const soon = box.querySelectorAll(`.camp-soon [data-level="${nextLevel}"]`).length;
    const later = nextSeason === 'all' ? box.querySelectorAll(`.camp-later [data-level="${nextLevel}"]`).length : 0;
    setEmptyNote(
      soon + later === 0
        ? `No ${nextLevel} camps on this page${nextSeason === 'soon' ? ` in the next ${windowDays} days` : ''}.`
        : ''
    );
  }

  if (!showLevels && !showSeason) return null;

  const chip = (on, label, onClick) => (
    <button type="button" key={label} className={`camp-chip${on ? ' on' : ''}`} aria-pressed={on} onClick={onClick}>
      {label}
    </button>
  );

  return (
    <div className="camp-filters" role="group" aria-label="Filter camps">
      {showLevels && (
        <>
          {chip(level === 'all', 'All levels', () => apply('all', season))}
          {LEVELS.filter((l) => levels.includes(l)).map((l) => chip(level === l, l, () => apply(l, season)))}
        </>
      )}
      {showLevels && showSeason && <span className="camp-filters-gap" aria-hidden="true" />}
      {showSeason && (
        <>
          {chip(season === 'soon', `Next ${windowDays} days`, () => apply(level, 'soon'))}
          {chip(season === 'all', 'Whole season', () => apply(level, 'all'))}
        </>
      )}
      {emptyNote && <p className="camp-filters-note">{emptyNote}</p>}
    </div>
  );
}
