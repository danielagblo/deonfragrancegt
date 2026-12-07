import type { APIRoute } from 'astro';

export const prerender = false;

const CRM_FEEDBACK_URL = 'https://crm.skytechghana.com/api/v1/public/feedback';
const SITE_NAME = 'Dion Fragrance';
const EXPERIENCES = ['Easy to use', 'Mostly fine', 'Difficult'];
const OFFER_ANSWERS = ['Yes', 'Not yet'];

function isEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export const POST: APIRoute = async ({ request }) => {
  try {
    const body = await request.json();
    const email = String(body?.email || '').trim().toLowerCase();
    const experience = String(body?.experience || '').trim();
    const offerClear = String(body?.offer_clear || '').trim();
    const improvement = String(body?.improvement || '').trim().slice(0, 1000);
    const pageUrl = String(body?.page_url || '').trim().slice(0, 500);

    if (!isEmail(email)) {
      return new Response(JSON.stringify({ error: 'Enter a valid email address.' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }
    if (!EXPERIENCES.includes(experience) || !OFFER_ANSWERS.includes(offerClear)) {
      return new Response(JSON.stringify({ error: 'Choose how the visit felt before sending.' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const payload = {
      site: SITE_NAME,
      page_url: pageUrl,
      email,
      experience,
      offer_clear: offerClear,
      improvement,
    };

    const crm = await fetch(CRM_FEEDBACK_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!crm.ok) {
      const details = await crm.text().catch(() => '');
      console.error('CRM feedback was rejected:', crm.status, details.slice(0, 300));
      return new Response(JSON.stringify({ error: 'Could not send that just now. Please try again.' }), {
        status: 502,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (err) {
    console.error('Error sending feedback:', err);
    return new Response(JSON.stringify({ error: 'Could not send that just now. Please try again.' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};
