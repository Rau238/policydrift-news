const CONFIDENCE_RANK = { verified: 3, reported: 2, estimated: 1 };

function sortCountries(countries) {
  return [...countries].sort((a, b) =>
    String(a.name_en || a.code || '').localeCompare(String(b.name_en || b.code || ''))
  );
}

function sortSections(sections) {
  return [...sections].sort((a, b) => (a.meta?.order ?? 999) - (b.meta?.order ?? 999));
}

function sortEntries(entries) {
  return [...entries].sort((a, b) => {
    const confDiff =
      (CONFIDENCE_RANK[b.confidence] ?? 0) - (CONFIDENCE_RANK[a.confidence] ?? 0);
    if (confDiff !== 0) return confDiff;
    const dateA = a.as_of ? new Date(a.as_of).getTime() : 0;
    const dateB = b.as_of ? new Date(b.as_of).getTime() : 0;
    return dateB - dateA;
  });
}

module.exports = { sortCountries, sortSections, sortEntries };
