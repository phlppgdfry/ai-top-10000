/* Bewaart je voortgang in je eigen privé-repo. Staat uit tot je zelf een sleutel invult. */
(function (wereld) {
  'use strict';
  const PAD = 'voortgang/site.json';
  const naarB64 = (tekst) => { let s = ''; new TextEncoder().encode(tekst).forEach((b) => { s += String.fromCharCode(b); }); return btoa(s); };
  const vanB64 = (b64) => new TextDecoder().decode(Uint8Array.from(atob(b64.replace(/\s/g, '')), (c) => c.charCodeAt(0)));
  /** Zelfde inhoud, ongeacht de volgorde van de velden. */
  const vast = (x) => JSON.stringify(x, (k, v) => (v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => (a < b ? -1 : 1))) : v));
  // Alleen de nieuwe sleutels met beperkte rechten. Klassieke sleutels openen al je repo's.
  const geldigeSleutel = (s) => /^github_pat_[A-Za-z0-9_]{20,250}$/.test(s);
  const REDEN = { 401: 'De sleutel is verlopen of ongeldig.', 403: 'De sleutel heeft niet genoeg rechten, of GitHub vraagt even te wachten.', 404: 'Deze sleutel mag niet bij je repo. Open de sleutel op GitHub en kies bij "Repository access" voor "Only select repositories" met deze repo.' };

  function maak({ repo, sleutel, logica, fetch: haal }) {
    async function api(pad, opties) {
      const r = await haal(`https://api.github.com/repos/${repo}${pad}`, Object.assign({ cache: 'no-store', headers: { Authorization: `Bearer ${sleutel}`, Accept: 'application/vnd.github+json' } }, opties));
      return { status: r.status, data: r.ok ? await r.json() : null };
    }
    const fout = (status) => new Error(REDEN[status] || `GitHub gaf fout ${status}.`);

    /** Weigert openbare repo's: je antwoorden horen niet op straat. */
    async function controleer() {
      const r = await api('');
      if (!r.data) throw fout(r.status);
      if (r.data.private !== true) throw new Error('Deze repo is openbaar. Kies een privé-repo.');
    }

    async function lees() {
      const r = await api(`/contents/${PAD}`);
      if (r.status === 404) return { sha: undefined, stand: null };
      if (!r.data) throw fout(r.status);
      let stand = null;
      try { stand = logica.controleer(JSON.parse(vanB64(r.data.content)).stand); } catch (e) { /* hieronder */ }
      if (!stand) throw new Error('De voortgang op GitHub is niet leesbaar. Er is niets overschreven.');
      return { sha: r.data.sha, stand };
    }

    /** Haalt op, voegt samen en schrijft alleen als er iets veranderde. Geeft de nieuwe stand terug. */
    async function gelijk(stand, vandaag) {
      for (let poging = 0; poging < 3; poging++) {
        const ver = await lees();
        const samen = ver.stand ? logica.voegSamen(stand, ver.stand) : stand;
        if (ver.stand && vast(ver.stand) === vast(samen)) return samen;
        const tekst = JSON.stringify({ v: 1, stand: samen, verslag: logica.weekverslag(samen, vandaag, {}) }, null, 1) + '\n';
        const r = await api(`/contents/${PAD}`, { method: 'PUT', body: JSON.stringify({ message: 'Voortgang bijgewerkt', content: naarB64(tekst), sha: ver.sha }) });
        if (r.data) return samen;
        if (r.status !== 409 && r.status !== 422) throw fout(r.status); // een ander toestel was net eerder: opnieuw
      }
      throw new Error('GitHub is druk. Ik probeer het later opnieuw.');
    }
    return { controleer, gelijk };
  }

  const api = { maak, geldigeSleutel, naarB64, vanB64, vast, PAD };
  if (typeof module !== 'undefined') module.exports = api;
  else wereld.Sync = api;
})(typeof window === 'undefined' ? globalThis : window);
