'use client';

import { useState } from 'react';
import styles from './profile.module.css';

// A Copy button for the light part of the page (the references). Many college
// staffs paste addresses into their recruiting software rather than clicking
// a mailto link. The address itself is already behind the Email button.
export default function CopyText({ text, label = 'Copy' }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked (some in-app browsers). Nothing else to do.
    }
  }

  return (
    <button type="button" className={styles.refBtnQuiet} onClick={copy} title={text}>
      {copied ? 'Copied ✓' : label}
    </button>
  );
}
