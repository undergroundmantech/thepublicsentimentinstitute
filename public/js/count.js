/* Visitor counts, only on the real site. The same Google Analytics property as the current site, one page view per address. */
const ID = 'G-77X2X4JG8M';
if (/(^|\.)onpointpolitics\.(us|com)$/.test(location.hostname)) {
  const dl = window.dataLayer ||= []; function gtag() { dl.push(arguments); }
  const see = () => gtag('event', 'page_view', { page_location: location.origin + '/' + location.hash.slice(1), page_title: document.title });
  gtag('js', new Date()); gtag('config', ID, { send_page_view: false });
  const s = document.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID; document.head.append(s);
  see(); addEventListener('hashchange', () => setTimeout(see, 1200));
  /* Actions worth counting as key events: a sent brief, a text signup and a click on an email link such as a job application. No names or addresses are sent. */
  window.opMark = (n, p) => gtag('event', n, p || {});
  addEventListener('click', e => { const m = e.target.closest?.('a[href^="mailto:"]'); if (!m) return; const sub = decodeURIComponent((m.href.match(/subject=([^&]*)/) || [])[1] || ''); gtag('event', /internship|job/i.test(sub) || /^#?\/?jobs/.test(location.hash + location.pathname) ? 'job_apply_click' : 'email_click', { link_text: (m.textContent || '').trim().slice(0, 60), page: location.pathname + location.hash }); }, true);
}
