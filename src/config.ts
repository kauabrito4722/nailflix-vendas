export const siteConfig = {
  memberUrl: 'https://nailflix.vercel.app/',
  checkout: { basic: 'https://pay.cakto.com.br/y3iwkoe_1410418', premium: 'https://pay.cakto.com.br/j6uaaz4_1410435' },
  prices: { basic: 19.90, premium: 47.90 },
  metaPixelId: '', // Configurar somente com o ID confirmado e a política de consentimento aprovada.
};
export type Plan = keyof typeof siteConfig.checkout;
export function checkoutUrl(plan: Plan) {
  const url = new URL(siteConfig.checkout[plan]);
  const current = new URLSearchParams(window.location.search);
  ['utm_source','utm_medium','utm_campaign','utm_content','utm_term'].forEach(key => { const value = current.get(key); if(value) url.searchParams.set(key,value); });
  return url.toString();
}
export function trackCheckout(plan: Plan) {
  window.dispatchEvent(new CustomEvent('nailflix:checkout-click', {detail:{plan,value:siteConfig.prices[plan],currency:'BRL'}}));
  // Ponto de integração; não representa compra confirmada nem dispara Purchase.
}
export const photo = (name: string) => `/images/${name}.webp`;
export const photos = {
  hero: photo('nail_hero_banner_1795968684700'),
  french: photo('nail_french_gold_1795968685067'),
  floral: photo('nail_floral_art_1795968686049'),
  boomer: photo('nail_baby_boomer_1795968687471'),
  chrome: photo('nail_artistic_chrome_1795968687245'),
  bridal: photo('nail_bridal_pearls_1795969581561'),
  minimal: photo('nail_minimalist_lines_1795969579437'),
  products: photo('nailflix_studio_products_1796431986094'),
};
