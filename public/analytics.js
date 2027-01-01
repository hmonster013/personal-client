// Keep previews and local development out of the existing GA4 property.
const liveHosts = ["tranhuy.site", "www.tranhuy.site", "personal-client-gamma.vercel.app"];

if (liveHosts.includes(location.hostname)) {
  const measurementId = "G-KLELNZVFP9";
  window.dataLayer = window.dataLayer || [];
  function gtag() {
    window.dataLayer.push(arguments);
  }
  gtag("js", new Date());
  gtag("config", measurementId);

  const tag = document.createElement("script");
  tag.async = true;
  tag.src = "https://www.googletagmanager.com/gtag/js?id=" + measurementId;
  document.head.append(tag);
}
