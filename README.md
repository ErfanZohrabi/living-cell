# سلول زنده — Living Cell

**اکتشافگر تعاملی، فارسی و کاملاً آفلاینِ سلول جانوری برای آموزش زیست‌شناسی.**
**A Persian/RTL, fully offline, dependency-free interactive animal-cell explorer for biology education.**

---

<div dir="rtl">

## سلول زنده

**سلول زنده** یک اطلس تعاملی از سلول جانوریِ هسته‌دار در اینترفاز است: طرحی شماتیک، قابل چرخش و قابل جست‌وجو با ۲۴ ساختار، ۳۸ نقطهٔ تعاملی، آزمون جای‌یابی و چهار روایت زمان‌بندی‌شده از فرایندهای سلولی — همه با رابط فارسی راست‌به‌چپ و بدون هیچ اتصال شبکه‌ای.

### هدف

این برنامه برای **دانش‌آموزان دبیرستان و دانشجویان سال‌های نخست زیست‌شناسی** و **دبیران و مدرسانی** ساخته شده که به یک نمایش کلاسیِ فارسی و آفلاین نیاز دارند. آنچه می‌آموزاند:

- شناسایی ۲۴ ساختار سلول جانوری با نام فارسی، نام علمی و شناسهٔ <bdi dir="ltr" lang="en">Gene Ontology</bdi>؛
- تشخیص هر ساختار از روی **جایگاه، ترکیب، کارکرد و پویایی** به‌جای حفظ رنگ و شکل؛
- درک شبکهٔ هم‌کنش اجزا — اینکه هیچ اندامکی تنها کار نمی‌کند؛
- دنبال‌کردن چهار فرایند زیستی از آغاز تا پایان روی یک خط زمان قابل مکث و پیمایش.

### امکانات

#### کاوش و کتابخانهٔ اجزا

| قابلیت | توضیح |
|---|---|
| کتابخانهٔ ۲۴ ساختار | گروه‌بندی‌شده در شش دستهٔ «مرز و محیط»، «هسته و ژنوم»، «سامانهٔ درون‌غشایی»، «انرژی و بازیافت»، «ساخت و تخریب» و «اسکلت و مکانیک». |
| جست‌وجوی هوشمند | جست‌وجو هم‌زمان روی نام فارسی، نام علمی انگلیسی و مترادف‌ها؛ نویسه‌های <bdi dir="ltr" lang="en">ي/ك</bdi> عربی، اعراب، نیم‌فاصله و فاصله در مقایسه نادیده گرفته می‌شوند. |
| نشان‌گذاری | هر ساختار را نشان کنید و با صافی «فقط نشان‌شده‌ها» فهرست را محدود کنید. |
| پنل اطلاعات | خلاصه، ابعاد، فراوانی، جایگاه، ترکیب، کارکرد، ورودی/خروجی، هم‌کنش‌ها، پویایی، اهمیت زیست‌پزشکی و مرجع هر ساختار. |
| شبکهٔ ارتباط | برای هر ساختار، اجزای مرتبط معرفی می‌شوند و مبنای نقاط تعاملی و پنل مقایسه‌اند. |

#### نمای سلول

- صحنهٔ <bdi dir="ltr" lang="en">SVG</bdi> درون‌خطی و شماتیک با پرسپکتیو مفهومی؛ چرخش با کشیدن، بزرگ‌نمایی با <bdi dir="ltr" lang="en">Ctrl/⌘</bdi> + چرخ ماوس یا با دو انگشت. چرخ ماوس به‌تنهایی صفحه را می‌پیمایَد و نما را دست‌نخورده می‌گذارد.
- نوار ابزار: **چرخش خودکار**، **بزرگ‌نمایی گام‌به‌گام**، **جداسازی** ساختار انتخاب‌شده، **نمای برش**، **تمام‌صفحه**، **لایه‌ها**، **مقایسه** و **بازنشانی نما**.
- **نمای تمام‌صفحه** برای تدریس و ویدئوپروژکتور: سلول تمام پنجره را می‌گیرد و با کلید <bdi dir="ltr" lang="en">Escape</bdi> بسته می‌شود. در این حالت مساحت سلول نزدیک به **۴٫۸ برابر** نمای پیش‌فرض پیشین است.
- **جمع‌کردن کتابخانه به نوار باریک** روی نمایشگرهای بزرگ، که پهنای آزادشده مستقیماً به سلول می‌رسد (نزدیک به **۲٫۱ برابر** مساحت).
- پنج لایهٔ قابل خاموش‌وروشن‌کردن: غشا و زمینهٔ سیتوپلاسم، اندامک‌ها، اسکلت سلولی، مجتمع‌های مولکولی، انتقال و ذرات فرایند.
- **۳۸ نقطهٔ توضیحی شماره‌دار** با چیدمان ضدتداخل؛ نقاطی که با چرخش به پشت صحنه می‌روند غیرفعال و از دسترس صفحه‌خوان خارج می‌شوند.
- **پنل مقایسه**: دو ساختار در دو ستون، از نظر ابعاد، غشا و ترکیب، نقش اصلی و پویایی.

#### یادگیری

- **پنج لنز یادگیری** برای هر ساختار: نمای نزدیک (ریزساختار)، مقایسهٔ ساختاری، فرایند پویا، یادداشت زیست‌پزشکی، و جایگاه در شبکهٔ سلول.
- **درس کوتاه** هر ساختار در سه ایستگاه: هندسه ← ماده و کار ← رفت‌وآمد، به‌همراه یک نکتهٔ پویایی.
- **فهرست درس‌ها** روی هر ۲۴ ساختار و **نقشهٔ سامانه‌ها** روی چهار فرایند.
- **یادداشت‌های من**: یادداشت آزاد تا ۲۰٬۰۰۰ نویسه که فقط در همین مرورگر می‌ماند.
- **پنجرهٔ دقت مدل**: برای هر فرایند صریحاً می‌گوید چه چیزی مدل شده و چه چیزی نشده است.

#### آزمون

- آزمون جای‌یابی روی نقاط ساختار انتخاب‌شده و اجزای مرتبط آن (دست‌کم دو نقطه لازم است).
- پرسش با **نام و کارکرد** نقطه مطرح می‌شود، نه با رنگ یا موقعیت ثابت روی صفحه؛ نمونه‌های تکراری مانند «میتوکندری ۲» هدف معتبر جداگانه دارند.
- امتیاز زنده، بازخورد درست/نادرست با نمایش پاسخ صحیح، و «تلاش دوباره» با ترتیب تازه.
- شبیه‌سازی و چرخش خودکار در طول آزمون متوقف و پس از خروج بازگردانده می‌شوند.

#### شبیه‌سازی فرایندها

| فرایند | دورهٔ روایت |
|---|---|
| ترشح پروتئین | ۲۰ ثانیه |
| انتقال غشایی | ۱۶ ثانیه |
| اندوسیتوز و بازیافت | ۱۸ ثانیه |
| ساخت <bdi dir="ltr" lang="en">ATP</bdi> در میتوکندری | ۱۲ ثانیه |

- **سلول همیشه زنده است.** یک موتور پیوسته، محموله‌ها را روی گرافی از اندامک‌ها و مسیرهای بزیه جابه‌جا می‌کند؛ شش فرایند هم‌زمان اجرا می‌شوند: ترشح، اندوسیتوز و بازیافت، تأمین <bdi dir="ltr" lang="en">ATP</bdi>، اتوفاژی، تجزیه و ذخیرهٔ لیپید.
- **ظرفیت اندامک واقعی است:** محموله پشت اندامک پر صف می‌کشد.
- پخش و مکث «روایت» و «تمرکز روی یک فرایند» را کنترل می‌کنند، نه زنده‌بودن سلول را.
- پخش، مکث، بازنشانی، پیمایش دستی و سرعت ۰٫۵× تا ۴×.
- هر فریم فقط تابع زمان است؛ بنابراین مکث و پیمایش دقیقاً همان وضعیت را بازمی‌سازد.
- برچسب مرحله در هر لحظه نشان می‌دهد کجای مسیر هستید، و هر فرایند «هشدار دقت» مخصوص خود را دارد.

#### دسترس‌پذیری

- ناوبری کامل با صفحه‌کلید: `Tab` در همهٔ پنل‌ها، `Enter`/`Space` روی ساختارهای صحنه، کلیدهای جهت برای چرخش و شیب، `+`/`−` برای بزرگ‌نمایی و `Esc` برای بستن.
- نواحی زندهٔ صفحه‌خوان برای انتخاب ساختار، نتیجهٔ جست‌وجو، بازخورد آزمون و باز/بسته‌شدن پنجره‌ها.
- تلهٔ فوکوس در پنجره‌ها و بی‌اثرکردن (<bdi dir="ltr" lang="en">inert</bdi>) پس‌زمینه.
- احترام به <bdi dir="ltr" lang="en">prefers-reduced-motion</bdi>: گذارها حذف می‌شوند و چرخش خودکار در شروع خاموش می‌ماند.
- شماره‌ها با ارقام فارسی (<bdi dir="ltr" lang="en">Intl.NumberFormat("fa-IR")</bdi>) و واژه‌های لاتین با جداسازی جهت (<bdi dir="ltr" lang="en">&lt;bdi dir="ltr"&gt;</bdi>) نمایش داده می‌شوند تا در متن راست‌به‌چپ درست خوانده شوند.

### دقت علمی

این تصویر یک **طرح شماتیک و نه‌به‌مقیاس** از یک **سلول جانوری هسته‌دارِ تعمیم‌یافته در اینترفاز** است. اندازه‌ها، تعدادها و رنگ‌ها برای آموزش انتخاب شده‌اند و جای میکروسکوپ الکترونی یا دادهٔ توموگرافی را نمی‌گیرند. هیچ ادعای کامل‌بودن مولکولی یا اعتبار تشخیصی و بالینی وجود ندارد.

قواعدی که تصویر و متن به آن پایبندند در `qa/science-review.md` فهرست شده‌اند؛ از جمله: هستهٔ سالم با کروماتین پراکنده (نه کروموزوم‌های فشرده یا دوک تقسیم)، نبودِ دیوارهٔ سلولی، کلروپلاست و واکوئول مرکزی بزرگ گیاهی، پیوستگی شبکهٔ آندوپلاسمی زبر با پوشش هسته، کریستاهای پیوسته با غشای درونی میتوکندری، قطبیت روی <bdi dir="ltr" lang="en">cis</bdi> و <bdi dir="ltr" lang="en">trans</bdi> در گلژی، و این نکته که میتوکندری انرژی شیمیایی را به <bdi dir="ltr" lang="en">ATP</bdi> **تبدیل** می‌کند و «انرژی نمی‌سازد».

**مراجع بازبینی:**

- <bdi dir="ltr" lang="en">[OpenStax Biology 2e: Eukaryotic Cells](https://openstax.org/books/biology-2e/pages/4-3-eukaryotic-cells)</bdi>
- <bdi dir="ltr" lang="en">[OpenStax Biology 2e: The Endomembrane System and Proteins](https://openstax.org/books/biology-2e/pages/4-4-the-endomembrane-system-and-proteins)</bdi>
- <bdi dir="ltr" lang="en">[OpenStax Biology 2e: The Cytoskeleton](https://openstax.org/books/biology-2e/pages/4-5-the-cytoskeleton)</bdi>
- <bdi dir="ltr" lang="en">[NCBI Bookshelf: The Nucleolus](https://www.ncbi.nlm.nih.gov/books/NBK9939/)</bdi>
- <bdi dir="ltr" lang="en">[NCBI Bookshelf: Microtubules](https://www.ncbi.nlm.nih.gov/books/NBK9932/)</bdi>
- <bdi dir="ltr" lang="en">[NIH/NIGMS: Take a Tour of Your Cells’ Organelles](https://nigms.nih.gov/biobeat/2021/03/take-a-tour-of-your-cells-organelles)</bdi>

### حریم خصوصی

- همه‌چیز **محلی** اجرا می‌شود. سیاست امنیت محتوای برنامه `connect-src 'none'` و `form-action 'none'` است؛ یعنی برنامه از نظر فنی توانایی درخواست شبکه یا ارسال فرم را ندارد.
- هیچ تحلیل رفتار، هیچ کوکی و هیچ حساب کاربری در کار نیست.
- تنها داده‌ای که ذخیره می‌شود در <bdi dir="ltr" lang="en">localStorage</bdi> همین مرورگر می‌ماند: ساختار انتخاب‌شده، نشان‌شده‌ها، یادداشت شما، سرعت، لایه‌ها، چرخش خودکار، زمان و فرایند شبیه‌سازی، و چرخش/شیب/بزرگ‌نمایی نما.
- در پنجرهٔ «تنظیمات و درباره» دکمهٔ **بازنشانی دادهٔ ذخیره‌شده** با تأیید دومرحله‌ای همین داده — و فقط همین داده — را پاک می‌کند.

### اجرای محلی

مخزن را بردارید و ریشهٔ آن را با هر سرور ایستا سرو کنید (به‌دلیل ماژول‌های <bdi dir="ltr" lang="en">ES</bdi> باید از راه <bdi dir="ltr" lang="en">HTTP</bdi> باز شود، نه با دوبار کلیک روی فایل):

<pre dir="ltr"><code>git clone &lt;repo-url&gt;
cd cell
python3 -m http.server 8000
# http://localhost:8000
</code></pre>

هیچ نصبی، هیچ وابستگی‌ای و هیچ مرحلهٔ ساختی لازم نیست.

### فناوری

<bdi dir="ltr" lang="en">HTML</bdi> + <bdi dir="ltr" lang="en">CSS</bdi> + جاوااسکریپت خالص با ماژول‌های <bdi dir="ltr" lang="en">ES</bdi>. بدون چارچوب، بدون وابستگی، بدون بسته‌ساز و بدون مرحلهٔ ساخت. صحنهٔ سلول <bdi dir="ltr" lang="en">SVG</bdi> درون‌خطی است و حرکت با <bdi dir="ltr" lang="en">requestAnimationFrame</bdi> اجرا می‌شود.

ساختار پوشه‌ها:

| مسیر | نقش |
|---|---|
| `index.html` | پوستهٔ صفحه و صحنهٔ <bdi dir="ltr" lang="en">SVG</bdi> |
| `assets/app.css` | همهٔ شیوه‌نامه |
| `assets/data/` | دادهٔ ۲۴ ساختار، ۳۸ نقطه، و چهار فرایند |
| `assets/state.js` | خواندن، اعتبارسنجی و ذخیرهٔ وضعیت |
| `assets/utils.js` | توابع خالص، از جمله جداسازی جهت متن |
| `assets/main.js` | رابط کاربری و رویدادها |
| `tests/` | آزمون‌ها با <bdi dir="ltr" lang="en">node --test</bdi>، بدون وابستگی |

آزمون‌ها را با این فرمان اجرا کنید:

<pre dir="ltr"><code>npm test
</code></pre>

آزمون‌ها فقط ماژول‌های خالص را پوشش می‌دهند: یکپارچگی داده، اعتبارسنجی وضعیت ذخیره‌شده، درستی جداسازی جهت متن، و ادعاهای علمی متن فارسی. درستی تصویر و چیدمان به‌صورت دستی و بر پایهٔ `qa/science-review.md` بررسی می‌شود.

### پروانه

کد تحت پروانهٔ <bdi dir="ltr" lang="en">MIT</bdi> منتشر می‌شود؛ فایل `LICENSE` را ببینید. محتوای علمی و متن‌های فارسی **آموزشی** هستند: برای تدریس و مطالعه آزادانه استفاده کنید، اما مبنای تشخیص، درمان یا استناد پژوهشی قرار ندهید.

</div>

---

## Living Cell (English)

**سلول زنده / Living Cell** is an interactive atlas of a generalised nucleated animal cell in interphase: a schematic, rotatable, searchable scene with 24 structures, 38 interactive hotspots, a hotspot quiz, and four timed narratives of cellular processes — in a fully right-to-left Persian interface, with no network access at all.

### Goal

Built for **secondary-school and first-year undergraduate biology students**, and for **teachers and lecturers** who need a Persian, offline, classroom-projectable demonstration. It teaches:

- identification of 24 animal-cell structures by Persian name, scientific name, and Gene Ontology ID;
- recognition by **location, composition, function and dynamics** rather than by memorising colour and shape;
- the interaction network between components — no organelle works alone;
- four biological processes followed end to end on a pausable, scrubbable timeline.

### Features

#### Exploration and component library

| Feature | Detail |
|---|---|
| 24-structure library | Grouped into six categories: boundary & environment, nucleus & genome, endomembrane system, energy & recycling, synthesis & degradation, cytoskeleton & mechanics. |
| Tolerant search | Matches Persian name, English scientific name and aliases at once; Arabic `ي`/`ك` forms, diacritics, ZWNJ and spaces are normalised away before comparison. |
| Bookmarks | Flag any structure and narrow the list with the "bookmarked only" filter. |
| Info panel | Summary, dimensions, abundance, location, composition, function, inputs/outputs, interactions, dynamics, biomedical relevance and a cited source per structure. |
| Relationship graph | Each structure declares its related components, which drive both the hotspot set and the compare panel. |

#### The viewer

- Inline SVG schematic scene with a conceptual 3D perspective; drag to rotate, **Ctrl/⌘ + wheel** or two-finger pinch to zoom. Plain wheel scrolls the page and leaves the view untouched.
- Toolbar: **auto-rotate**, **stepped zoom**, **isolate** the selected structure, **section view**, **focus mode**, **layers**, **compare**, **reset view**.
- **Focus mode** for teaching and projection: the cell fills the whole window, `Escape` exits. Cell area is roughly **4.8×** the previous default view.
- **Collapse the library to an icon rail** on wide screens; the reclaimed width goes straight to the cell (roughly **2.1×** the area).
- Five toggleable layers: membrane & cytoplasm ground, organelles, cytoskeleton, molecular complexes, transport particles.
- **38 numbered hotspots** with collision-avoiding placement; hotspots that rotate to the far side are disabled and hidden from assistive technology.
- **Compare panel**: two structures side by side across dimensions, membrane & composition, primary role, and dynamics.

#### Learning

- **Five learning lenses** per structure: microscopic close-up, structural comparison, dynamic process, biomedical note, and place in the cell's network.
- A **short lesson** in three stations — geometry → matter and work → traffic — plus one dynamics insight.
- A **lesson index** across all 24 structures and a **systems map** across the four processes.
- **My notes**: free-text notes up to 20,000 characters, kept only in this browser.
- A **model-fidelity dialog** stating explicitly, per process, what is modelled and what is not.

#### Quiz

- A find-the-hotspot quiz over the selected structure and its related components (at least two hotspots required).
- Questions identify a point by **name and function**, not by colour or a fixed screen position; repeated instances such as "mitochondrion 2" are separately valid targets.
- Live score, correct/incorrect feedback that reveals the right point, and a retry that reshuffles the order.
- The simulation and auto-rotate halt for the duration of the quiz and are restored on exit.

#### Process simulation

| Process | Narrative period |
|---|---|
| Protein secretion | 20 s |
| Membrane transport | 16 s |
| Endocytosis and recycling | 18 s |
| ATP synthesis in the mitochondrion | 12 s |

- **The cell is always alive.** A continuous engine moves cargo across a graph of organelle sites joined by bézier routes; six processes run concurrently: secretion, endocytosis with recycling, ATP supply, autophagy, degradation, and lipid storage.
- **Organelle capacity is real:** cargo queues at a full compartment.
- Play/pause drives the narration and the process spotlight, not whether the cell lives.
- Play, pause, reset, manual scrubbing, and 0.5×–4× speed.
- Every frame is a pure function of time, so pausing and scrubbing reproduce exactly the same state.
- A milestone label always states where along the route you are, and each process carries its own accuracy caveat.

#### Accessibility

- Full keyboard operation: `Tab` through every panel, `Enter`/`Space` on scene structures, arrow keys to rotate and tilt, `+`/`−` to zoom, `Esc` to dismiss.
- Screen-reader live regions for structure selection, search results, quiz feedback, and dialog open/close.
- Focus trapping in dialogs, with the background made `inert`.
- `prefers-reduced-motion` is respected: transitions collapse and auto-rotate stays off at startup.
- Numerals render as Persian digits via `Intl.NumberFormat("fa-IR")`, and Latin scientific terms are direction-isolated with `<bdi dir="ltr">` so they read correctly inside RTL prose.

### Scientific accuracy

The illustration is **schematic and NOT to scale**. It depicts a **generalised nucleated animal cell in interphase**. Sizes, counts and colours are chosen for teaching and do not substitute for electron microscopy or tomography data. No claim of molecular completeness, diagnostic value, or clinical validity is made.

The rules the artwork and copy are held to live in `qa/science-review.md` — among them: an intact nucleus with diffuse chromatin (no condensed chromosomes, no mitotic spindle); no cell wall, chloroplast, or large plant-like central vacuole; rough ER continuous with the nuclear envelope; cristae continuous with the inner mitochondrial membrane; a polarised Golgi with distinct *cis* and *trans* faces; and copy stating that mitochondria **convert** chemical energy into ATP rather than "create energy".

**Review references:**

- [OpenStax Biology 2e: Eukaryotic Cells](https://openstax.org/books/biology-2e/pages/4-3-eukaryotic-cells)
- [OpenStax Biology 2e: The Endomembrane System and Proteins](https://openstax.org/books/biology-2e/pages/4-4-the-endomembrane-system-and-proteins)
- [OpenStax Biology 2e: The Cytoskeleton](https://openstax.org/books/biology-2e/pages/4-5-the-cytoskeleton)
- [NCBI Bookshelf: The Nucleolus](https://www.ncbi.nlm.nih.gov/books/NBK9939/)
- [NCBI Bookshelf: Microtubules](https://www.ncbi.nlm.nih.gov/books/NBK9932/)
- [NIH/NIGMS: Take a Tour of Your Cells' Organelles](https://nigms.nih.gov/biobeat/2021/03/take-a-tour-of-your-cells-organelles)

### Privacy

- Everything runs **locally**. The app's Content-Security-Policy sets `connect-src 'none'` and `form-action 'none'`, so it is technically incapable of making a network request or submitting a form.
- No analytics, no cookies, no accounts.
- The only persisted data lives in this browser's `localStorage`: selected structure, bookmarks, your notes, speed, layer visibility, auto-rotate, simulation time and scenario, and viewer rotation/tilt/zoom.
- The settings dialog offers a two-step **reset saved data** button that clears that data and nothing else.

### Running locally

Clone the repository and serve its root with any static server. Because the app loads ES modules, open it over HTTP rather than by double-clicking the file:

```bash
git clone <repo-url>
cd cell
python3 -m http.server 8000
# http://localhost:8000
```

No install, no dependencies, no build step.

### Deploying to Netlify

`netlify.toml` at the repository root publishes the root directory as a static site, declares no build command, and sends security headers mirroring the app's own Content-Security-Policy. Connect the repository in the Netlify UI, or:

```bash
npx netlify-cli deploy --dir . --prod
```

### Tech

HTML, CSS and vanilla JavaScript using ES modules. No framework, no dependencies, no bundler, no build step. The cell scene is inline SVG; motion runs on `requestAnimationFrame`.

| Path | Responsibility |
|---|---|
| `index.html` | Page shell and the inline SVG scene |
| `assets/app.css` | All styles |
| `assets/data/` | The 24 structures, 38 hotspots, and four processes |
| `assets/state.js` | Reading, validating, and persisting state |
| `assets/utils.js` | Pure helpers, including RTL direction isolation |
| `assets/main.js` | UI rendering and event wiring |
| `tests/` | `node --test`, zero dependencies |

Run the tests with:

```bash
npm test
```

Tests cover the pure modules only: data integrity, saved-state validation, RTL direction isolation, and the science-review content claims in the Persian copy. Illustration accuracy and layout are verified manually against `qa/science-review.md`.

### Licence

Code is released under the **MIT Licence** — see `LICENSE`. The scientific content and Persian copy are **educational**: use them freely for teaching and study, but do not treat them as a basis for diagnosis, treatment, or research citation.
