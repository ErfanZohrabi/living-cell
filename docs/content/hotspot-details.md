# متن اختصاصی هر نقطهٔ کلیک‌پذیر (`detail`)

Per-hotspot `detail` copy for the 38 entries of the `HOTSPOTS` array in `index.html`.

## How to use this file

- Every row below corresponds to one entry of `HOTSPOTS`, in array order. The `id` column matches the id that
  `HOTSPOTS.map((h,i)=>({id:`${h[0]}-${i+1}`,…}))` already generates, so an implementer can key the copy by id
  without touching the ordering logic.
- The `detail` string is meant to be read **in addition to** the component's generic `summary`; it never repeats it.
  Each string adds spatial context (where this instance sits in the diagram), functional context (what it is doing
  there), or the reason more than one instance is drawn.
- Latin/scientific terms are direction-isolated as `<bdi dir="ltr" lang="en">…</bdi>` so they render correctly inside
  the RTL callout. Keep the wrapper when copying — stripping it breaks bidirectional rendering.
- Copy stays inside the constraints of `qa/science-review.md` → "Content claims" and "Required structures":
  mitochondria **convert** chemical energy into <bdi dir="ltr" lang="en">ATP</bdi>; the nucleus is not a "brain" and
  does not itself synthesise proteins; the nucleolus makes/processes <bdi dir="ltr" lang="en">rRNA</bdi> and assembles
  ribosomal subunits; the rough-ER route is limited to secreted, lysosomal and membrane proteins; the Golgi modifies,
  sorts, tags, packages and distributes; lysosomes are acidic digestive/recycling compartments; the centrosome is the
  organising region and the centrioles are the cylinders inside it (never "centromere"); the scene is interphase, so
  chromatin is diffuse and there is no spindle; microtubules originate from the pericentriolar material.
- The illustration is schematic and **not to scale**. No string claims molecular completeness or clinical validity;
  factual grounding stays with the `source` field already present on each component.

## Table

| # | id | label | detail |
|---|---|---|---|
| 1 | `plasma-membrane-1` | غشای پلاسمایی | مرز بیرونی سلول در همین نقطه گیرنده و کانال دارد و وزیکول‌های ترشحی با آن هم‌جوش می‌شوند؛ همین برون‌رانی (<bdi dir="ltr" lang="en">exocytosis</bdi>) پایان مسیر ترشح است. |
| 2 | `cytoplasm-2` | سیتوپلاسم | این نقطه در فضای میان‌اندامکی افتاده است تا نشان دهد سیتوپلاسم خودش یک اندامک شناور نیست، بلکه بستر شلوغی است که اندامک‌ها و اسکلت سلولی در آن جای گرفته‌اند. |
| 3 | `nucleus-3` | هسته | این کلیک محفظهٔ هسته را نشان می‌دهد، نه هستک درون آن؛ هسته بیشتر <bdi dir="ltr" lang="en">DNA</bdi> را نگه می‌دارد و دسترسی به ژن‌ها را تنظیم می‌کند، ولی پروتئین‌سازی بیرون از آن رخ می‌دهد. |
| 4 | `nuclear-envelope-4` | پوشش هسته | در همین کنارهٔ هسته، غشای بیرونی پوشش به شبکهٔ آندوپلاسمی زبر می‌پیوندد؛ پس مرز هسته یک دیوار جدا نیست و بخشی از سامانهٔ درون‌غشایی به شمار می‌رود. |
| 5 | `nuclear-pore-5` | مجتمع منفذ هسته‌ای | این منفذ یکی از صدها دروازهٔ پراکنده روی پوشش هسته است؛ <bdi dir="ltr" lang="en">mRNA</bdi> و زیرواحدهای ریبوزومی از اینجا بیرون می‌روند و پروتئین‌های هسته‌ای از همین راه وارد می‌شوند. |
| 6 | `chromatin-6` | کروماتین | کروماتین اینجا رشته‌ای پخش و نامنظم ترسیم شده، چون سلول در اینترفاز است؛ کروموزوم‌های فشردهٔ <bdi dir="ltr" lang="en">X</bdi>‌شکل و دوک تقسیم تنها هنگام تقسیم دیده می‌شوند. |
| 7 | `nucleolus-7` | هستک | این ناحیهٔ متراکم درون هسته غشا ندارد و کلیک روی آن بر هسته اولویت می‌گیرد؛ کارش ساخت و پردازش <bdi dir="ltr" lang="en">rRNA</bdi> و مونتاژ زیرواحدهای ریبوزومی است، نه ساخت پروتئین. |
| 8 | `rough-er-8` | شبکهٔ آندوپلاسمی زبر | سیسترن‌های زبر اینجا کنار پوشش هسته‌اند و ریبوزوم تنها روی سطح سیتوزولی آنها می‌نشیند؛ پروتئین‌های ترشحی، لیزوزومی و غشایی از همین‌جا وارد لومن می‌شوند. |
| 9 | `smooth-er-9` | شبکهٔ آندوپلاسمی صاف | لوله‌های صاف در این ناحیهٔ پایینی هیچ ریبوزومی روی خود ندارند و به قطرهٔ چربی نزدیک‌اند؛ همین‌جا ساخت لیپید، سم‌زدایی و ذخیرهٔ <bdi dir="ltr" lang="en">Ca²⁺</bdi> پیش می‌رود. |
| 10 | `golgi-10` | دستگاه گلژی | پشتهٔ گلژی میان هسته و غشا نشسته و قطبی است: روی <bdi dir="ltr" lang="en">cis</bdi> محموله را از شبکهٔ آندوپلاسمی می‌گیرد و روی <bdi dir="ltr" lang="en">trans</bdi> آن را برچسب می‌زند، بسته‌بندی و روانه می‌کند. |
| 11 | `mitochondrion-11` | میتوکندری ۱ | این نمونه در ناحیهٔ پرمصرف پایین سلول و کنار مسیرهای اسکلت سلولی است؛ همان‌جا انرژی شیمیایی سوخت را به <bdi dir="ltr" lang="en">ATP</bdi> تبدیل می‌کند تا موتورها نزدیک محل نیاز سوخت بگیرند. |
| 12 | `mitochondrion-12` | میتوکندری ۲ | نسخهٔ دوم نزدیک ریبوزوم‌های آزاد و پروتئازوم است؛ چون ترجمه و تجزیهٔ پروتئین هر دو انرژی می‌خواهند، سلول این اندامک را در همان نقاط پرتقاضا پخش می‌کند. |
| 13 | `mitochondrion-13` | میتوکندری ۳ | سومین نمونه در سوی مقابل و نزدیک شبکهٔ آندوپلاسمی است؛ تماس‌های <bdi dir="ltr" lang="en">ER</bdi>–میتوکندری در چنین نقاطی لیپید و کلسیم رد و بدل می‌کنند و جای شکافت اندامک را تعیین می‌کنند. |
| 14 | `ribosome-14` | ریبوزوم متصل ۱ | این ریبوزوم روی سطح سیتوزولی شبکهٔ زبر نشسته است؛ اتصالش دائمی نیست و تنها تا زمانی ادامه دارد که رشتهٔ در حال ساخت از راه ترانسلوکون به لومن می‌رود. |
| 15 | `ribosome-15` | ریبوزوم متصل ۲ | نمونهٔ دوم کمی پایین‌تر روی همان سیسترن است و نشان می‌دهد چند ریبوزوم می‌توانند هم‌زمان یک <bdi dir="ltr" lang="en">mRNA</bdi> را بخوانند و پلی‌زوم بسازند. |
| 16 | `ribosome-16` | ریبوزوم آزاد ۱ | این یکی به هیچ غشایی متصل نیست؛ پروتئین‌هایی می‌سازد که در خود سیتوزول می‌مانند، مانند آنزیم‌های متابولیسم و زیرواحدهای اسکلت سلولی. |
| 17 | `ribosome-17` | ریبوزوم آزاد ۲ | دومین نمونهٔ آزاد نزدیک پروتئازوم قرار دارد و یادآوری می‌کند که ساخت و تجزیهٔ پروتئین در سیتوزول کنار هم و در تعادل پیش می‌روند. |
| 18 | `ribosome-18` | ریبوزوم آزاد ۳ | سومین نمونهٔ آزاد دورترین فاصله را از هسته دارد؛ زیرواحدهای <bdi dir="ltr" lang="en">40S</bdi> و <bdi dir="ltr" lang="en">60S</bdi> آن در هستک آماده شده و پس از عبور از منافذ، اینجا روی <bdi dir="ltr" lang="en">mRNA</bdi> کنار هم می‌نشینند. |
| 19 | `lysosome-19` | لیزوزوم ۱ | این لیزوزوم نزدیک قشر سلول و در ادامهٔ مسیر درون‌بری است؛ محمولهٔ رسیده از اندوزوم را در محیط اسیدی خود می‌شکند و واحدهای کوچک را به سیتوزول بازمی‌گرداند. |
| 20 | `lysosome-20` | لیزوزوم ۲ | نمونهٔ دوم پایین سلول و کنار اتوفاگوزوم است؛ همجوشی این دو، اجزای فرسودهٔ خودِ سلول را بازیافت می‌کند — کاری متفاوت با هضم محمولهٔ بیرونی در نمونهٔ نخست. |
| 21 | `vesicle-21` | وزیکول ۱ | این حامل تازه از شبکهٔ آندوپلاسمی جوانه زده و به سوی روی <bdi dir="ltr" lang="en">cis</bdi> گلژی می‌رود؛ پوشش پروتئینی‌اش پیش از همجوشی برداشته می‌شود تا محموله تحویل داده شود. |
| 22 | `vesicle-22` | وزیکول ۲ | نمونهٔ دوم پس از خروج از روی <bdi dir="ltr" lang="en">trans</bdi> راه افتاده است؛ برچسب‌هایی که در گلژی گرفته تعیین می‌کند به لیزوزوم برود یا به سوی غشای پلاسمایی. |
| 23 | `vesicle-23` | وزیکول ۳ | این حامل به مرز سلول رسیده و در آستانهٔ همجوشی است؛ پروتئین‌های <bdi dir="ltr" lang="en">SNARE</bdi> دو غشا را کنار هم می‌آورند تا محتوا به بیرون آزاد شود. |
| 24 | `small-vacuole-24` | واکوئول کوچک ۱ | این محفظهٔ کوچک نزدیک لوله‌های صاف کشیده شده و نقشی موقت در ذخیره یا جابه‌جایی آب و یون دارد؛ آن را با واکوئول مرکزی بزرگ سلول گیاهی اشتباه نگیرید. |
| 25 | `small-vacuole-25` | واکوئول کوچک ۲ | نمونهٔ دوم در سوی دیگر سلول است و تعداد و اندازهٔ چنین محفظه‌هایی ثابت نیست؛ هویتشان را باید از بافت و محتوا فهمید، نه از رنگ یا شکل گِردشان. |
| 26 | `early-endosome-26` | اندوزوم اولیه | این اندوزوم پشت غشا نشسته است، همان‌جا که وزیکول‌های درون‌بری‌شده می‌رسند؛ اینجا تصمیم گرفته می‌شود که گیرنده به غشا بازگردد یا محموله به سوی لیزوزوم برود. |
| 27 | `peroxisome-27` | پراکسی‌زوم | این پراکسی‌زوم در همسایگی مسیرهای بازیافت و میتوکندری است؛ اسیدهای چرب بسیار بلندزنجیر را می‌شکند و <bdi dir="ltr" lang="en">H₂O₂</bdi> حاصل را با کاتالاز بی‌خطر می‌کند. |
| 28 | `autophagosome-28` | اتوفاگوزوم | این وزیکول دوغشایی در فضای باز سیتوپلاسم شکل گرفته و بخشی از محتوای خود سلول را در بر گرفته است؛ ساختاری گذراست و پس از همجوشی با لیزوزوم از میان می‌رود. |
| 29 | `proteasome-29` | پروتئازوم | این مجتمع بدون غشا در سیتوزول و کنار ریبوزوم‌های آزاد است؛ تنها پروتئین‌های نشان‌دار با یوبیکویتین را باز و خرد می‌کند و برخلاف لیزوزوم به محیط اسیدی نیاز ندارد. |
| 30 | `centrosome-30` | سانتروزوم و سانتریول‌ها | این ناحیه نزدیک هسته و گلژی است و مادهٔ پیرامون‌سانتریولی آن مبدأ میکروتوبول‌هاست؛ دو سانتریول درونش تقریباً بر هم عمودند و نباید با سانترومر اشتباه شوند. |
| 31 | `microtubule-31` | میکروتوبول ۱ | این مسیر از مادهٔ پیرامون‌سانتریولی به سوی قشر سلول کشیده شده و انتهای مثبتش رو به بیرون است؛ وزیکول‌ها با کینزین روی همین ریل به سمت پیرامون می‌روند. |
| 32 | `microtubule-32` | میکروتوبول ۲ | شاخهٔ دوم به بخش پایینی سیتوپلاسم می‌رود و جای اندامک‌هایی مانند میتوکندری و لیزوزوم را تعیین می‌کند؛ داینین بار را در جهت مخالف و رو به مرکز می‌کشد. |
| 33 | `microtubule-33` | میکروتوبول ۳ | سومین شاخه دورترین نقطه از ناحیهٔ سازمان‌دهنده را نشان می‌دهد؛ چنین انتهاهایی با ناپایداری پویا پیوسته رشد و فروپاشی دارند و شبکه را بازآرایی می‌کنند. |
| 34 | `intermediate-filament-34` | رشتهٔ میانی ۱ | این رشته‌ها بافته و غیرشعاعی‌اند و برخلاف میکروتوبول‌ها از سانتروزوم بیرون نمی‌زنند؛ در این ناحیه هسته را مهار می‌کنند و نیروی کششی را پخش می‌کنند. |
| 35 | `intermediate-filament-35` | رشتهٔ میانی ۲ | شبکهٔ دوم در سوی دیگر سلول و نزدیک غشاست؛ نوع پروتئین این رشته‌ها به بافت بستگی دارد، مثلاً کراتین در سلول پوششی و ویمنتین در سلول بافت پیوندی. |
| 36 | `actin-36` | اکتین ۱ | این ناحیه بخشی از قشر اکتین درست زیر غشاست؛ همین لایهٔ نازک شکل سطح سلول را نگه می‌دارد و برای فرورفتن غشا هنگام درون‌بری نیرو می‌سازد. |
| 37 | `actin-37` | اکتین ۲ | نمونهٔ دوم نشان می‌دهد قشر اکتین دور تا دور سلول پیوسته است؛ رشته‌ها اینجا باریک‌ترین جزء اسکلت سلولی‌اند و همراه میوزین نیروی انقباضی موضعی می‌سازند. |
| 38 | `lipid-droplet-38` | قطرهٔ چربی | این قطره کنار لوله‌های صاف کشیده شده، چون از میان دو لایهٔ غشای <bdi dir="ltr" lang="en">ER</bdi> جوانه می‌زند؛ تنها یک تک‌لایهٔ فسفولیپیدی دارد، نه دولایه مانند اندامک‌های دیگر. |

## Notes for the implementer

- Rows 11–13, 14–18, 19–20, 21–23, 24–25, 31–33, 34–35 and 36–37 are the multi-instance groups. Their strings are
  written as a set: each one carries a different teaching point (position, sibling contrast, or reason for
  multiplicity), so they must not be reordered independently of the `HOTSPOTS` coordinates they describe.
- Rows 21–23 deliberately trace one secretory route in order (ER → `cis` Golgi → post-`trans` sorting → fusion at the
  plasma membrane), matching the `protein` scenario milestones already in `SCENARIOS`.
- Rows 19–20 and 24–25 give the lysosome-vs-vesicle-vs-vacuole distinction by function and context rather than by
  colour or shape, per the quiz-fairness checklist.
