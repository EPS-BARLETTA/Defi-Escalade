const params = new URLSearchParams(location.search);
if (params.has('demo') || params.has('suivi')) {
  const legacy = new URL('./apercu-mont-blanc.html', document.baseURI);
  legacy.search = location.search;
  location.replace(legacy.href);
}