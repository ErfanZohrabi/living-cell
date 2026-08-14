// Pure helpers moved verbatim from index.html. No DOM access, so node --test
// can import this directly. qs/qsa deliberately live in assets/dom.js instead.
export const clamp = (v,min,max)=>Math.min(max,Math.max(min,v));
export const fract = v=>v-Math.floor(v);
export const smooth = v=>{v=clamp(v,0,1);return v*v*v*(v*(v*6-15)+10);};
export const span = (u,a,b)=>smooth((u-a)/(b-a));
export const lerp = (a,b,t)=>a+(b-a)*t;
export const faNum = value=>new Intl.NumberFormat("fa-IR",{maximumFractionDigits:1}).format(value);
export const normalize = value=>String(value||"").toLowerCase().normalize("NFKD").replace(/[\u064b-\u065f\u0670]/g,"").replace(/ي/g,"ی").replace(/ك/g,"ک").replace(/[\u200c\s\-_]+/g,"");
export const escapeHTML = value=>String(value).replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[ch]);
// Wraps Latin/scientific runs so they read correctly inside RTL Persian prose.
// The alternation matching HTML entities FIRST is load-bearing: escapeHTML turns
// "<b>" into "&lt;b&gt;", and without the guard the wrapper matched the "lt" and
// "gt" inside those entities, emitting "&<bdi…>lt</bdi>;" — visible garbage for
// any copy containing < > or &.
export const richText = value =>
  escapeHTML(value).replace(
    /&[a-z]+;|([A-Za-zµμ][A-Za-z0-9µμ²³⁺⁻+\-./×]*)/g,
    (match, latin) => (latin ? `<bdi dir="ltr" lang="en">${latin}</bdi>` : match)
  );

export function formatTime(seconds){
      const whole=Math.max(0,Math.floor(seconds)),m=Math.floor(whole/60),s=whole%60;
      return `${faNum(m).padStart(2,"۰")}:${faNum(s).padStart(2,"۰")}`;
    }

export function qbez(a,b,c,t){const q=1-t;return{x:q*q*a.x+2*q*t*b.x+t*t*c.x,y:q*q*a.y+2*q*t*b.y+t*t*c.y};}

// Fisher-Yates. The previous implementation was a cyclic rotation by a
// deterministic offset, so the quiz question sequence never actually changed
// while the UI claimed it did. qa/science-review.md:51.
export function shuffle(items, random = Math.random) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
