'use client';

import { useState } from 'react';
import styles from './profile.module.css';

// The address written out with a Copy button. Many college staffs paste a
// recruit's email into their recruiting software rather than clicking a
// mailto link, which opens whatever mail app the computer happens to have.
// The address is already on the page through the Email button; this only
// makes it easy to take.
export default function CopyEmail({ email }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked (some in-app browsers): the address is on screen
      // to select by hand.
    }
  }

  return (
    <div className={styles.cvEmailLine}>
      <span className={styles.cvEmailAddr}>{email}</span>
      <button type="button" className={styles.cvCopy} onClick={copy}>
        {copied ? 'Copied ✓' : 'Copy'}
      </button>
    </div>
  );
}
