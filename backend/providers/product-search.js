function buildSearchLinks(featureJson) {
  const garments = Array.isArray(featureJson?.garments) ? featureJson.garments : [];
  const candidates = garments.length > 0 ? garments : [{ part: 'outfit', searchQuery: featureJson?.summary || '穿搭' }];
  const seenQueries = new Set();
  const platforms = [
    {
      shopTitle: '淘宝搜索',
      buildUrl(query) {
        return `https://s.taobao.com/search?q=${encodeURIComponent(query)}`;
      }
    },
    {
      shopTitle: '1688搜索',
      buildUrl(query) {
        return `https://s.1688.com/selloffer/offer_search.htm?keywords=${encodeURIComponent(query)}`;
      }
    },
    {
      shopTitle: '京东搜索',
      buildUrl(query) {
        return `https://search.jd.com/Search?keyword=${encodeURIComponent(query)}`;
      }
    }
  ];

  return candidates.filter((garment) => {
    const query = String(garment.searchQuery || garment.category || featureJson?.summary || '穿搭').trim() || '穿搭';
    if (seenQueries.has(query)) {
      return false;
    }
    seenQueries.add(query);
    return true;
  }).slice(0, 4).flatMap((garment) => {
    const query = String(garment.searchQuery || garment.category || featureJson?.summary || '穿搭').trim() || '穿搭';
    return platforms.map((platform) => ({
      part: garment.part || 'outfit',
      title: `${query} 搜索结果`,
      url: platform.buildUrl(query),
      picUrl: '',
      price: '',
      shopTitle: platform.shopTitle,
      itemId: '',
      score: null,
      source: 'keyword_search'
    }));
  });
}

async function searchProductLinks(imageInput, featureJson, config) {
  return buildSearchLinks(featureJson);
}

module.exports = {
  buildSearchLinks,
  searchProductLinks
};
