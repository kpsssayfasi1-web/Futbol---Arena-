// Deneme anahtarı: ?stil=<ok><kare><alış>, ör. 213
const q = new URLSearchParams(globalThis.location?.search).get('stil') || '111';
export const STIL = { ok: +q[0], kare: +q[1], alis: +q[2] };
