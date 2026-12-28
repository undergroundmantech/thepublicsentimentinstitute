/* Visitor counts, only on the real site. The same Google Analytics property as the current site, one page view per address. */
const ID = 'G-77X2X4JG8M';
if (/(^|\.)onpointpolitics\.(us|com)$/.test(location.hostname)) {
  const dl = window.dataLayer ||= []; function gtag() { dl.push(arguments); }
  const see = () => gtag('event', 'page_view', { page_location: location.origin + '/' + location.hash.slice(1), page_title: document.title });
  gtag('js', new Date()); gtag('config', ID, { send_page_view: false });
  const s = document.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID; document.head.append(s);
  see(); addEventListener('hashchange', () => setTimeout(see, 1200));
}
