/* Homework assignments with online submission.
   Submissions go to Dr. Magory's Google Drive through a Google Apps Script web app (SUBMIT_URL).
   Solutions: set  solution: { file, file_en }  only when they are released. */
window.SUBMIT_URL = "https://script.google.com/macros/s/AKfycbwNwSogq6iLc4In906E1_YvMhCWmnq0Oanuz_geJlASNSjQEDbssnCIlTWnX3Jqxqiu/exec";   // ← Apps Script web-app URL (…/exec)

window.ASSIGNMENTS = [
  {
    id: "optical-hw8",
    course: "optical",
    dir: "hw/optical-hw8",
    title: "תרגיל בית – הרצאה 8: באנו חושך לגרש",
    title_en: "Homework – Lecture 8: We Came to Drive Away the Darkness",
    summary: "שיעור חנוכה עצמאי: שש בעיות תכנון – מערכת דגימה, בחירת סיב, מקור אור, נפיצה אופנית, איתור תקלה, ותכנון קישור אופטי בקמפוס לב.",
    summary_en: "A self-study Hanukkah lesson: six design problems – data acquisition, fiber selection, optical source, modal dispersion, fault diagnosis, and an optical link across the JCT campus.",
    due: "", due_en: "",
    intro: "השבוע אין שיעור פרונטלי. נסו לפתור את השאלות לבד או בזוגות, כתבו פתרון מסודר (כתב יד סרוק או PDF) והגישו בתחתית העמוד. <b>הפתרון המלא יפורסם כאן אחרי מועד ההגשה.</b> חשוב: הדרך והנימוק שווים יותר מהמספר הסופי.",
    intro_en: "There is no class this week. Try to solve the problems on your own or in pairs, write a clear solution (scanned handwriting or PDF) and submit it at the bottom of this page. <b>The full solution will be posted here after the deadline.</b> The method and reasoning matter more than the final number.",
    questions: [
      {
        h: "מערכת דגימה דיגיטלית", h_en: "Digital Data Acquisition System",
        body: "במעבדה נדרשת מערכת לאיסוף נתונים מ-16 חיישנים אנלוגיים, בתחום מתחים של \\(\\pm2.5\\,\\text{V}\\) וברוחב פס של \\(18\\,\\text{kHz}\\). באחד הערוצים קיימת הפרעה סינוסואידלית בתדר \\(42\\,\\text{kHz}\\), במשרעת \\(0.4\\,\\text{V}\\). לצורך בחירת מערכת הדגימה מוצעים שני ממירי ADC:",
        body_en: "A lab needs a system that acquires data from 16 analog sensors, with a voltage range of \\(\\pm2.5\\,\\text{V}\\) and a bandwidth of \\(18\\,\\text{kHz}\\). One of the channels carries a sinusoidal interference at \\(42\\,\\text{kHz}\\) with an amplitude of \\(0.4\\,\\text{V}\\). Two ADCs are proposed:",
        table: { head: ["", "ADC A", "ADC B"], rows: [["Resolution", "10 bit", "12 bit"], ["Sampling Rate", "40 kHz", "64 kHz"], ["Input Range", "±2.5 V", "±2.5 V"]] },
        note: "הניחו שקצב הדגימה נתון לכל ערוץ, שהדיגיטציה אחידה ושניתן להתקין מסנן Anti-Aliasing לפני כל ממיר.",
        note_en: "Assume the sampling rate is per channel, quantization is uniform, and an anti-aliasing filter can be placed before each ADC.",
        items: ["האם שני הממירים עומדים בתנאי נייקוויסט?", "מצאו את תדר ההפרעה לאחר הדגימה בכל ממיר (ללא מסנן Anti-Aliasing מקדים).", "חשבו את יחס האות לרעש הדיגיטציה (SQNR) עבור סינוס המנצל את מלוא תחום הממיר.", "חשבו את קצב הנתונים הכולל עבור 16 הערוצים.", "בחרו ממיר והציעו דרישות למסנן Anti-Aliasing. נמקו את הבחירה."],
        items_en: ["Do both ADCs satisfy the Nyquist condition?", "Find the frequency of the interference after sampling in each ADC (without an anti-aliasing filter).", "Compute the signal-to-quantization-noise ratio (SQNR) for a full-scale sine.", "Compute the total data rate for all 16 channels.", "Choose an ADC and specify the anti-aliasing filter requirements. Justify your choice."],
      },
      {
        h: "בחירת סיב וצימוד אופטי", h_en: "Fiber Selection and Optical Coupling",
        body: "מעבדה מתכננת מערכת תקשורת אופטית באורך גל של \\(1310\\,\\text{nm}\\). מקור הלייזר פולט אור בזוויות של עד \\(10^\\circ\\) ביחס לציר הסיב. המהנדס נדרש לבחור בין שני סיבים מסוג Step-Index:",
        body_en: "A lab is designing an optical link at \\(1310\\,\\text{nm}\\). The laser emits light at angles of up to \\(10^\\circ\\) from the fiber axis. The engineer must choose between two step-index fibers:",
        table: { head: ["Parameter", "Fiber A", "Fiber B"], rows: [["Core Refractive Index", "1.48", "1.47"], ["Cladding Refractive Index", "1.46", "1.465"], ["Core Radius", "25 µm", "4 µm"], ["Wavelength", "1310 nm", "1310 nm"]] },
        note: "הניחו שהאור נכנס מהאוויר, שפאת הכניסה ניצבת לציר הסיב, ושהסיבים בעלי פרופיל מקדם שבירה אחיד בליבה.",
        note_en: "Assume light enters from air, the input face is perpendicular to the fiber axis, and the core index is uniform.",
        items: ["האם שני הסיבים מסוגלים לקלוט ולהוליך את כל קרני האור הנפלטות מהלייזר? הוכיחו באמצעות חישוב.", "חשבו את התדר המנורמל (V) עבור כל סיב.", "קבעו איזה סיב הוא חד-אופני ואיזה רב-אופני.", "באיזה סיב תבחרו לתקשורת אופטית למרחקים גדולים? נמקו."],
        items_en: ["Can both fibers accept and guide all the rays emitted by the laser? Prove by calculation.", "Compute the normalized frequency (V) of each fiber.", "Determine which fiber is single-mode and which is multimode.", "Which fiber would you choose for long-distance communication? Explain."],
      },
      {
        h: "בחירת מקור אור", h_en: "Selecting an Optical Source",
        body: "חברת תקשורת מתכננת קישור אופטי באורך \\(40\\,\\text{km}\\), בקצב \\(25\\,\\text{Gb/s}\\) ובאורך גל מרכזי של \\(1550\\,\\text{nm}\\). המשדר מייצר פולסים גאוסיאניים מוגבלי-התמרה ברוחב \\(\\text{FWHM}=20\\,\\text{ps}\\). נתונים שלושה מקורות אור אפשריים:",
        body_en: "A carrier is designing a \\(40\\,\\text{km}\\) optical link at \\(25\\,\\text{Gb/s}\\) and a center wavelength of \\(1550\\,\\text{nm}\\). The transmitter produces transform-limited Gaussian pulses with \\(\\text{FWHM}=20\\,\\text{ps}\\). Three possible sources are given:",
        img: "hw8_sources.jpg",
        note: "פרמטר הנפיצה של הסיב: \\(D=17\\,\\tfrac{\\text{ps}}{\\text{nm}\\cdot\\text{km}}\\). הניחו שרוחב הספקטרום של ה-LED וה-FP נקבע בקירוב על ידי המקור, ואילו עבור DFB הוא נקבע על ידי הפולס המשודר.",
        note_en: "Fiber dispersion parameter: \\(D=17\\,\\tfrac{\\text{ps}}{\\text{nm}\\cdot\\text{km}}\\). Assume the spectral width of the LED and FP is set by the source, while for the DFB it is set by the transmitted pulse.",
        items: ["חשבו את משך הביט \\(T_b\\) ואת היחס בין רוחב הפולס למשך הביט.", "חשבו את רוחב הספקטרום של הפולס הגאוסיאני ב-GHz וב-nm.", "העריכו את הפרש זמני ההגעה \\(\\Delta\\tau\\) לכל אחד משלושת המקורות.", "בחרו את מקור האור המתאים ביותר ונמקו את הבחירה."],
        items_en: ["Compute the bit duration \\(T_b\\) and the ratio of pulse width to bit duration.", "Compute the spectral width of the Gaussian pulse in GHz and in nm.", "Estimate the arrival-time spread \\(\\Delta\\tau\\) for each of the three sources.", "Choose the most suitable source and justify your choice."],
      },
      {
        h: "נפיצה אופנית וקצב שידור", h_en: "Modal Dispersion and Bit Rate",
        body: "מעבדה מעוניינת להקים מערכת תקשורת אופטית באורך \\(800\\,\\text{m}\\) ובקצב שידור של \\(1\\,\\text{Gb/s}\\). נבחנים שני סיבים רב-אופניים, שנתוניהם מופיעים בטבלה:",
        body_en: "A lab wants to build an \\(800\\,\\text{m}\\) optical link at \\(1\\,\\text{Gb/s}\\). Two multimode fibers are considered:",
        table: { head: ["Specification", "Fiber A", "Fiber B"], rows: [["Fiber Structure", "Step-Index", "Graded-Index"], ["Differential Modal Delay (DMD)", "10 ns/km", "0.30 ns/km"]] },
        note: "הניחו כי הפרש זמני ההגעה המרבי המותר הוא 25% ממשך הביט.",
        note_en: "Assume the maximum allowed arrival-time difference is 25% of the bit duration.",
        items: ["חשבו את הפרש זמני ההגעה בין האופנים בכל סיב.", "קבעו איזה סיב עומד בדרישות המערכת.", "חשבו את קצב השידור המרבי עבור כל סיב.", "האם ניתן להגדיל את קצב השידור ל-2 Gb/s? נמקו."],
        items_en: ["Compute the intermodal arrival-time difference in each fiber.", "Determine which fiber meets the system requirements.", "Compute the maximum bit rate for each fiber.", "Can the bit rate be increased to 2 Gb/s? Explain."],
      },
      {
        h: "איתור תקלה בקישור אופטי", h_en: "Optical Link Fault Diagnosis",
        body: "מערכת תקשורת אופטית באורך \\(15\\,\\text{km}\\) פועלת באורך גל של \\(1550\\,\\text{nm}\\) ובקצב שידור של \\(10\\,\\text{Gb/s}\\). לאחר עבודות תחזוקה במערכת החלו להופיע שגיאות בתקשורת. הטכנאי ביצע מספר מדידות וקיבל את התוצאות הבאות:",
        body_en: "A \\(15\\,\\text{km}\\) optical link operates at \\(1550\\,\\text{nm}\\) and \\(10\\,\\text{Gb/s}\\). After maintenance work, communication errors began to appear. The technician took several measurements:",
        table: { head: ["Parameter", "Before Maintenance", "After Maintenance", "After Cleaning"], rows: [["Transmitter Power", "0 dBm", "0 dBm", "0 dBm"], ["Receiver Power", "−7 dBm", "−15 dBm", "−10 dBm"], ["Receiver Sensitivity", "−18 dBm", "−18 dBm", "−18 dBm"]] },
        items: ["חשבו את הניחות הכולל של המערכת בכל מצב.", "חשבו את ההספק המתקבל במקלט ביחידות µW.", "חשבו את מרווח ההספק בכל מצב.", "האם ניקוי המחברים פתר את התקלה במלואה? נמקו.", "הציעו בדיקות נוספות לאיתור התקלה."],
        items_en: ["Compute the total link loss in each case.", "Compute the received power in µW.", "Compute the power margin in each case.", "Did cleaning the connectors fully fix the fault? Explain.", "Suggest further tests to locate the fault."],
      },
      {
        h: "אתגר: קישור אופטי בקמפוס לב", h_en: "Challenge: An Optical Link Across the JCT Campus",
        body: "המרכז האקדמי לב מעוניין לפרוס קישור תקשורת אופטי בין שתי מעבדות בקמפוס לב בירושלים: <b>בניין 22</b> – Applied Physics (בניין הפיזיקה) ו-<b>בניין 26</b> – Applied Sciences (בית הספר למדעים). מחלקת התשתיות העבירה שרטוט הנדסי ובו שני תוואים אפשריים לחיבור המבנים (באיור). לאחר בדיקה ראשונית התקבלו שתי הצעות לכבלים אופטיים של חברת Corning.<br><br>עליכם לבחור את הכבל והתוואי המתאימים ביותר, תוך בדיקת מגבלות הכיפוף בזמן ההתקנה ובמצב עבודה, חישוב אורך הכבל הנדרש, הניחות הכולל, הספק הקליטה, מרווח ההספק והשפעת הנפיצה הכרומטית. נתוני הכבלים מופיעים בטבלה השנייה, ודפי הנתונים המלאים של היצרן מקושרים למטה.",
        body_en: "JCT wants to deploy an optical link between two labs on the Lev campus in Jerusalem: <b>Building 22</b> – Applied Physics and <b>Building 26</b> – Applied Sciences. The facilities department provided an engineering drawing with two possible routes (see figure). Two Corning cable proposals were received.<br><br>Choose the most suitable cable and route. Check the bend limits during installation and in operation, and compute the required cable length, the total loss, the received power, the power margin and the effect of chromatic dispersion. The cable data is in the second table; the full manufacturer datasheets are linked below.",
        img: "hw8_routes.jpg", img2: "hw8_campus.jpg",
        video: { file: "hw8_campus_tour.mp4", poster: "hw8_campus_tour.jpg", h: "סרטון: מפת הקמפוס והתוואים", h_en: "Video: campus map and routes" },
        table2: { title: "נתוני הכבלים המוצעים (Corning)", title_en: "Proposed cable data (Corning)", head: ["Parameter", "Cable A – SMF-28 Ultra", "Cable B – ClearCurve ZBL"], rows: [["Attenuation @ 1550 nm", "0.20 dB/km", "0.25 dB/km"], ["Chromatic Dispersion D @ 1550 nm", "18 ps/(nm·km)", "18 ps/(nm·km)"], ["Min. bend radius – installation", "50 mm", "50 mm"], ["Min. bend radius – operation", "30 mm", "30 mm"]] },
        links: [
          { t: "Corning SMF-28 Ultra – Product Information (PDF)", u: "https://csmedia.corning.com/media/worldwide/coc/documents/Fiber/product-information-sheets/PI-1424-AEN.pdf" },
          { t: "Corning ClearCurve ZBL – Product Information (PDF)", u: "https://csmedia.corning.com/media/worldwide/coc/documents/Fiber/PI-1464-AEN.pdf" },
          { t: "Corning SMF-28 Ultra – product page", u: "https://www.corning.com/optical-communications/worldwide/en/home/products/fiber/optical-fiber-products/smf-28-ultra.html" },
          { t: "Corning ClearCurve single-mode fibers – product page", u: "https://www.corning.com/optical-communications/emea/en/home/products/fiber/optical-fiber-products/clearcurve-single-mode-fiber.html" },
        ],
        links_note: "שימו לב: בדפי הנתונים מופיעים ערכים מרביים של הסיב עצמו. בחישוב השתמשו בנתוני הכבל שבטבלה.",
        links_note_en: "Note: the datasheets list worst-case values of the bare fiber. Use the cable data in the table for your calculations.",
        table: { head: ["Parameter", "Value"], rows: [["Data Rate", "10 Gb/s"], ["Operating Wavelength", "1550 nm"], ["Optical Source", "DFB Laser"], ["Spectral Width", "0.12 nm"], ["Transmitter Power", "0 dBm"], ["Receiver Sensitivity", "−18 dBm"], ["Number of Connectors", "4"], ["Connector Loss", "0.4 dB"], ["Number of Splices", "6"], ["Splice Loss", "0.08 dB"], ["Required Power Margin", "6 dB"], ["Cable Length Reserve", "10%"], ["Proposed Fibers", "Corning SMF-28 Ultra / ClearCurve ZBL"], ["Proposed Routes", "Route Y – Yellow / Route R – Red"]] },
        items: ["בדקו את מגבלות הכיפוף של כל תוואי, בזמן ההתקנה ובמצב עבודה.", "חשבו את אורך הכבל הנדרש בכל תוואי (כולל רזרבה של 10%).", "חשבו את הניחות הכולל לכל צירוף של כבל ותוואי (סיב, מחברים וריתוכים).", "חשבו את הספק הקליטה ואת מרווח ההספק, והשוו לדרישה של 6 dB.", "העריכו את השפעת הנפיצה הכרומטית על הקישור בקצב 10 Gb/s.", "<b>התוצר הנדרש:</b> המלצה הנדסית מנומקת הכוללת חישובים מספריים, בחירת כבל ותוואי, ושינויים נדרשים בתשתית."],
        items_en: ["Check the bend limits on each route, during installation and in operation.", "Compute the required cable length for each route (including the 10% reserve).", "Compute the total loss for each cable–route combination (fiber, connectors and splices).", "Compute the received power and the power margin, and compare with the 6 dB requirement.", "Estimate the effect of chromatic dispersion on the 10 Gb/s link.", "<b>Deliverable:</b> a justified engineering recommendation with numerical calculations, the choice of cable and route, and any required changes to the infrastructure."],
      },
    ],
    solution: null,   // e.g. { file: "solution_he.pdf", file_en: "solution_en.pdf" }
  },
];
