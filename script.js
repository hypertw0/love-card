// СНИМКИТЕ: сменяй само пътя в img. Текстовете остави както са.
const MONTHS = [
  { name: "Юли", img: "images/july/photo.jpg", text: "Спомняш ли си когато ти пратих онова рисково съобщение и ти реши да кажеш „да“ на него, най-доброто ти решение мила💋", below: true },
  { name: "Август", img: "images/august/photo.jpg", text: "Първия месец беше топа, не се карахме, но не се бяхме и отпуснали един към друг" },
  { name: "Септември", img: "images/september/photo.jpg", text: "даскалото почваше и няя ше как да се виждаме всеки ден, но това не на отдели едни от други" },
  { name: "Октомври", img: "images/october/photo.jpg", text: "Почнахме да се караме все по често, направих големи грешки, за които съжалявам, но си знаех още тогава че това няма да е края" },
  { name: "Ноември", img: "images/november/photo.jpg", text: "бих казал че тва беше труден месец и за двамата ни, минавахме през толкова изпитания в личните ни животи, но си имахме и изпитания във връзката ни, но въпреки това останахме един до друг" },
  { name: "Декември", img: "images/december/photo.jpg", text: "Ииии ето на тука, следващия месец правим половин година веее, този месец беше, както тъжен така и весел, но си държим един за друг и не се оставяме, това ми харесва" }
];

const $ = id => document.getElementById(id);
const wait = ms => new Promise(r => setTimeout(r, ms));
const show = id => document.querySelectorAll(".scene").forEach(s => s.hidden = s.id !== id);
let index = 0, busy = false;

/* ---- Картичка: плъзгане или докосване ---- */
const card = $("card"), cover = card.querySelector(".cover");
let startX = null, opened = false;
async function openCard() {
  if (opened) return;
  opened = true;
  cover.style.transition = "";
  card.classList.add("open");
  await wait(600);
  show("noteScene");
}
card.addEventListener("pointerdown", e => { startX = e.clientX; card.setPointerCapture(e.pointerId); });
card.addEventListener("pointermove", e => {
  if (startX === null || opened) return;
  const angle = Math.max(-165, Math.min(0, (e.clientX - startX) * 0.8));
  cover.style.transition = "none";
  cover.style.transform = `rotateY(${angle}deg)`;
});
card.addEventListener("pointerup", e => {
  if (startX === null) return;
  const dx = e.clientX - startX;
  startX = null;
  cover.style.transition = "";
  cover.style.transform = "";
  if (dx < -50 || Math.abs(dx) < 10) openCard();
});
card.addEventListener("pointercancel", () => { startX = null; cover.style.transition = cover.style.transform = ""; });
card.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openCard(); } });

$("note").onclick = async () => {
  if (busy) return;
  busy = true;
  $("note").classList.add("unfold");
  await wait(2000);
  show("storyScene");
  await render(0);
};

/* ---- Месеци ---- */
async function render(i, back) {
  busy = true;
  const page = $("page");
  let old;
  if (page.innerHTML) {
    old = page.cloneNode(true);
    old.removeAttribute("id");
    old.className = "page paper old";
    $("book").prepend(old);
  }
  index = i;
  const m = MONTHS[i];
  const photo = `<figure><div>Тук ще бъде снимката<br>${m.img}</div><img src="${m.img}" alt="Снимка за ${m.name}" onload="this.parentNode.classList.add('has')" onerror="this.remove()"></figure>`;
  const text = `<p>${m.text}</p>`;
  page.innerHTML = `<h2>${m.name}</h2>` + (m.below ? text + "<br>" + photo : photo + text);
  page.className = "page paper";
  void page.offsetWidth; // рестартира анимацията
  page.className = "page paper turn" + (back ? " rev" : "");
  $("progress").innerHTML = MONTHS.map((_, n) => `<span class="${n <= i ? "on" : ""}">${n <= i ? "♥" : "♡"}</span>`).join("");
  $("prev").disabled = i === 0;
  await wait(1400); // докато тече, докосванията се пренебрегват
  old?.remove();
  busy = false;
}
function next() {
  if (busy) return;
  index < MONTHS.length - 1 ? render(index + 1) : makeHeart();
}
$("next").onclick = next;
$("book").onclick = next;
$("prev").onclick = () => { if (!busy && index > 0) render(index - 1, true); };

/* ---- Сърце: лист → смачкана хартия → сърце (по 60 точки) ---- */
const N = 60;
const polygon = fn => "polygon(" + Array.from({ length: N }, (_, i) => {
  const [x, y] = fn(i / N, i);
  return `${x.toFixed(1)}% ${y.toFixed(1)}%`;
}).join(",") + ")";

// правоъгълник, започващ от горната среда, по часовника
const sheet = polygon(t => {
  const d = (t * 4 + 0.5) % 4, s = d % 1;
  const [x, y] = d < 1 ? [s, 0] : d < 2 ? [1, s] : d < 3 ? [1 - s, 1] : [0, 1 - s];
  return [8 + x * 84, y * 100];
});
const crumpled = r => polygon((t, i) => {
  const a = t * Math.PI * 2, k = r + (i * 37 % 11) - 5;
  return [50 + Math.sin(a) * k, 50 - Math.cos(a) * k];
});
const heartShape = polygon(t => {
  const a = t * Math.PI * 2;
  const x = 16 * Math.sin(a) ** 3;
  const y = 13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a);
  return [50 + x * 3.1, (12 - y) / 29 * 100];
});

// буквите се подготвят, за да се "изпишат" една по една
let delay = 0;
$("wish").innerHTML = $("wish").textContent.split(" ").map(word =>
  `<span class="w">${Array.from(word.replace("❤️", "")).map(c =>
    `<span class="c" style="animation-delay:${(delay += 0.055).toFixed(2)}s">${c}</span>`).join("")}${
    word.includes("❤️") ? `<span class="c" style="animation-delay:${delay + 0.4}s">❤️</span>` : ""}</span>`
).join("");

async function makeHeart() {
  busy = true;
  const shape = $("shape"), heart = $("heart");
  shape.style.clipPath = sheet;
  show("heartScene");
  await wait(700);
  heart.classList.add("crumple");
  shape.style.clipPath = crumpled(43);
  shape.style.transform = "rotate(-9deg) scale(.95)";
  await wait(1600);
  shape.style.clipPath = crumpled(32);
  shape.style.transform = "rotate(12deg) scale(.85)";
  await wait(1600);
  shape.style.clipPath = heartShape;
  shape.style.transform = "none";
  await wait(1900);
  heart.classList.add("done", "writing");
  await wait(delay * 1000 + 1500);
  $("again").style.visibility = "visible";
}
$("again").onclick = () => location.reload();

/* ---- Летящи сърца ---- */
for (let i = 0; i < 14; i++) {
  const h = document.createElement("i");
  h.textContent = i % 2 ? "♥" : "♡";
  h.style.cssText = `left:${Math.random() * 100}%;font-size:${12 + Math.random() * 16}px;animation-duration:${9 + Math.random() * 9}s;animation-delay:-${Math.random() * 12}s`;
  $("floaters").append(h);
}
