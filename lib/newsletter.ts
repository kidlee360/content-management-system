import { Resend } from 'resend';
import pool from './db';
import { postPath } from './site';

const escapeHtml = (s: string) =>
  String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

function settings() {
  const apiKey = process.env.RESEND_API_KEY;
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || '').replace(/\/+$/, '');
  const from = process.env.NEWSLETTER_FROM;
  return { apiKey, siteUrl, from };
}

export type NewsletterResult = { sent: number; failed: number; skipped?: string };

/**
 * Emails every subscriber about a newly published post.
 * Never throws: a failed email must not undo a saved post.
 */
export async function sendNewPostEmails(post: { title: string; slug: string; category?: string | null }): Promise<NewsletterResult> {
  const { apiKey, siteUrl, from } = settings();
  if (!apiKey || !siteUrl || !from) {
    const skipped = 'Newsletter not set up (RESEND_API_KEY, NEXT_PUBLIC_SITE_URL and NEWSLETTER_FROM are needed).';
    console.warn(skipped);
    return { sent: 0, failed: 0, skipped };
  }

  try {
    const resend = new Resend(apiKey);
    const subs = await pool.query('SELECT email, unsubscribe_token FROM subscribers');
    const postUrl = `${siteUrl}${postPath(post.slug)}`;
    const title = escapeHtml(post.title);
    const category = escapeHtml(post.category || 'General');

    const results = await Promise.allSettled(
      subs.rows.map((row: { email: string; unsubscribe_token: string }) => {
        const unsubscribeUrl = `${siteUrl}/unsubscribe?token=${encodeURIComponent(row.unsubscribe_token)}`;
        return resend.emails.send({
          from,
          to: row.email,
          subject: `New post: ${post.title}`,
          headers: { 'List-Unsubscribe': `<${unsubscribeUrl}>` },
          html: `
            <h1>${title}</h1>
            <p>A new article has been published in <strong>${category}</strong>.</p>
            <p><a href="${postUrl}">Read the full post</a></p>
            <hr />
            <p style="font-size:12px;color:#666;">
              You're receiving this because you subscribed.
              <a href="${unsubscribeUrl}">Unsubscribe</a>.
            </p>`,
        }).then((r) => {
          if (r.error) throw new Error(r.error.message);
          return r;
        });
      })
    );

    const failed = results.filter((r) => r.status === 'rejected').length;
    if (failed) console.error(`Newsletter: ${failed} of ${results.length} emails failed`);
    return { sent: results.length - failed, failed };
  } catch (err) {
    console.error('Newsletter error:', err);
    return { sent: 0, failed: 0, skipped: 'Newsletter could not be sent.' };
  }
}

/** Tells the site owner about a new subscriber, if ADMIN_NOTIFY_EMAIL is set. Never throws. */
export async function notifyNewSubscriber(email: string) {
  const { apiKey, from } = settings();
  const to = process.env.ADMIN_NOTIFY_EMAIL;
  if (!apiKey || !from || !to) return;
  try {
    const resend = new Resend(apiKey);
    await resend.emails.send({
      from,
      to,
      subject: 'New subscriber',
      html: `<p>New subscriber: <strong>${escapeHtml(email)}</strong></p>`,
    });
  } catch (err) {
    console.error('Subscriber notice failed:', err);
  }
}
