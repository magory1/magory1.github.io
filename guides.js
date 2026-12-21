/*
 * מדריכי מעבדה אינטרנטיים – שלב אחר שלב.
 * כל מדריך: רקע, הכנה, חלקי ניסוי עם שלבים, טבלת תוצאות, קבצי MATLAB.
 * נוסחאות נכתבות ב-LaTeX בין \( \) (בתוך שורה) או $$ $$ (בשורה נפרדת).
 * קבצים (תמונות, סכמות, קוד) נמצאים בתיקייה labs/<dir>/.
 */
window.GUIDES = [
  {
    id: "pcm-sdr",
    course: "comm-lab",
    num: 7,
    dir: "labs/pcm_sdr",
    slides: { file: "pcm_sdr_lab7.pdf", cover: "pcm_sdr_lab7_cover.jpg", count: 29,
      note: "29 שקפים: dB ו-dBm, חיבור ה-Pluto ובדיקת הכבל, הקלטה, דגימה, קוונטיזציה ושידור, ושקף עם כל הנוסחאות.",
      note_en: "29 slides (Hebrew): dB and dBm, connecting the Pluto and testing the cable, recording, sampling, quantization and sending, and one slide with all the formulas." },
    title: "מעבדה 7 – מקול לביטים: דגימה, קוונטיזציה ושידור ב-SDR",
    title_en: "Lab 7 – From voice to bits: sampling, quantization and sending with an SDR",
    summary: "מקליטים משפט, מתמקדים בחלון של ⁦5 ms⁩, בוחרים קצב דגימה וכמה ביטים לדגימה, ורואים את הרמות, הקודים ורעש הקוונטיזציה. בסוף שולחים את הביטים ב-BPSK דרך ADALM-Pluto בכבל, ומקשיבים למה שהגיע.",
    summary_en: "Record a sentence, zoom into a 5 ms window, choose the sampling rate and the bits per sample, and see the levels, the codes and the quantization noise. Then send the bits with BPSK through an ADALM-Pluto over a cable, and listen to what arrived.",
    time: "3 שעות", time_en: "3 hours",
    tags: ["sampling", "quantization", "sdr"],
    goals: [
      "לראות אות אנלוגי בזמן ובתדר, ולבחור קצב דגימה לפי רוחב הסרט שלו.",
      "לראות את ההעתקים של הספקטרום סביב כל \\(k f_s\\), ומה מסנן anti-aliasing עושה.",
      "לחשב ביד קוונטיזציה: \\(L\\), \\(\\Delta\\), הרמה והקוד של כל דגימה.",
      "למדוד SQNR ולהשוות ל-\\(6.02b+1.76\\) dB.",
      "לבחור \\(f_s\\) ו-\\(b\\) לערוץ של ⁦64 kb/s⁩, לשדר ב-SDR ולמדוד BER.",
    ],
    goals_en: [
      "See an analog signal in time and frequency, and choose a sampling rate from its bandwidth.",
      "See the spectrum copies around every \\(k f_s\\), and what an anti-aliasing filter does.",
      "Work out quantization by hand: \\(L\\), \\(\\Delta\\), and the level and code of each sample.",
      "Measure the SQNR and compare it with \\(6.02b+1.76\\) dB.",
      "Choose \\(f_s\\) and \\(b\\) for a 64 kb/s channel, send it with an SDR and measure the BER.",
    ],
    equipment: ["מחשב עם MATLAB (R2023a ומעלה) עם Communications Toolbox וחבילת התמיכה של ADALM-Pluto, מיקרופון ואוזניות חוטיות", "ADALM-Pluto וכבל USB", "כבל SMA (מ-TX ל-RX)"],
    equipment_en: ["A computer with MATLAB (R2023a or later) with the Communications Toolbox and the ADALM-Pluto support package, a microphone and wired headphones", "An ADALM-Pluto and a USB cable", "An SMA cable (from TX to RX)"],
    prepNote: "הכול ב-GUI אחד: <code dir='ltr'>pcm_sdr_lab.m</code>. כותבים <code dir='ltr'>pcm_sdr_lab</code> ב-MATLAB. בלי Pluto הוא עובד בסימולציה, כך שאפשר להתכונן בבית. לפני המעבדה ענו על שאלות ההכנה ומלאו את עמודת \\(R\\) בטבלה 4.",
    prepNote_en: "Everything is in one GUI: <code>pcm_sdr_lab.m</code>. Type <code>pcm_sdr_lab</code> in MATLAB. Without a Pluto it runs in simulation, so you can prepare at home. Before the lab, answer the preparation questions and fill in the \\(R\\) column of Table 4.",

    theory: [
      {
        h: "דגימה", h_en: "Sampling",
        fig: "fs.png",
        body: String.raw`<p>דוגמים כל \(T_s = 1/f_s\). אחרי הדגימה הספקטרום חוזר על עצמו סביב כל \(k f_s\). אם יש באות תדרים מעל \(f_s/2\), הם מתקפלים לתוך התחום ונשמעים כצלילים שלא היו באות. לכן מסננים <b>לפני</b> הדגימה (anti-aliasing).</p>
<p>בחלון של \(T_w = 5\) ms יש \(N = f_s T_w\) דגימות. ב-⁦8 kHz⁩: \(T_s = 125\,\mu s\) ו-\(N = 40\).</p>`,
        body_en: String.raw`<p>We take a sample every \(T_s = 1/f_s\). After sampling, the spectrum repeats around every \(k f_s\). Any frequencies above \(f_s/2\) fold into the band and are heard as tones that were not in the signal. So we filter <b>before</b> sampling (anti-aliasing).</p>
<p>A window of \(T_w = 5\) ms holds \(N = f_s T_w\) samples. At 8 kHz: \(T_s = 125\,\mu s\) and \(N = 40\).</p>` },
      {
        h: "קוונטיזציה", h_en: "Quantization",
        fig: "quant.png",
        body: String.raw`<p>עם \(b\) ביטים יש \(L = 2^b\) רמות. הטווח מ-\(-A\) עד \(+A\) מחולק ל-\(L\) תאים ברוחב \(\Delta = 2A/L\).</p>
$$k = \left\lfloor \frac{x + A}{\Delta} \right\rfloor,\qquad x_q = -A + \left(k + \tfrac12\right)\Delta$$
<p>הקוד הוא \(k\) בבינארי, ה-MSB ראשון. השגיאה תמיד בין \(-\Delta/2\) ל-\(+\Delta/2\), וכל ביט נוסף משפר את ה-SQNR בכ-⁦6 dB⁩: לסינוס מלא \(\text{SQNR} \approx 6.02b + 1.76\) dB.</p>`,
        body_en: String.raw`<p>With \(b\) bits there are \(L = 2^b\) levels. The range \(-A\) to \(+A\) is split into \(L\) cells of width \(\Delta = 2A/L\).</p>
$$k = \left\lfloor \frac{x + A}{\Delta} \right\rfloor,\qquad x_q = -A + \left(k + \tfrac12\right)\Delta$$
<p>The code is \(k\) in binary, MSB first. The error is always between \(-\Delta/2\) and \(+\Delta/2\), and each extra bit improves the SQNR by about 6 dB: for a full-scale sine \(\text{SQNR} \approx 6.02b + 1.76\) dB.</p>` },
      {
        h: "קצב ביטים, BPSK, ואיך משדרים", h_en: "Bit rate, BPSK, and how we send",
        fig: "bpsk.png",
        body: String.raw`<p>\(R = f_s \cdot b\). הערוץ שלנו הוא ⁦64 kb/s⁩, למשל ⁦8 kHz × 8 bit⁩ או ⁦16 kHz × 4 bit⁩. ב-BPSK עם מסנן RRC רוחב הסרט הוא \(B = (1+\alpha)R\), ועם \(\alpha = 0.35\) זה ⁦86.4 kHz⁩.</p>
<p><b>כבל או אוויר:</b> בכבל ישיר, עם TX gain של ⁦−20 dB⁩, שום דבר לא יוצא לאוויר, ואפשר לעבוד בכל תדר (אנחנו ב-⁦2450 MHz⁩). שידור באוויר מותר רק בתחום ובהספק שהתקנות מתירות לציוד מאושר (למשל ⁦2.4 GHz⁩ בהספק נמוך), ולכן במעבדה משדרים <b>רק בכבל</b>.</p>`,
        body_en: String.raw`<p>\(R = f_s \cdot b\). Our channel is 64 kb/s, for example 8 kHz × 8 bit or 16 kHz × 4 bit. With BPSK and an RRC filter the bandwidth is \(B = (1+\alpha)R\); with \(\alpha = 0.35\) that is 86.4 kHz.</p>
<p><b>Cable or air:</b> over a direct cable, with a TX gain of −20 dB, nothing goes on the air and any frequency is fine (we use 2450 MHz). Sending over the air is allowed only in the bands and at the power the regulations allow for approved equipment (for example low power at 2.4 GHz), so in the lab we send <b>only over the cable</b>.</p>` },
    ],

    instruments: [
      { h: "ה-GUI", h_en: "The GUI",
        body: "שש לשוניות לפי הסדר: Connect, Record, Zoom, Sample, Quantize, SDR link. בכל לשונית יש כפתור שמירה (בלשונית 0: Save the graph). למעלה: Choose folder for figures ו-Save all report figures, ששומר את כל האיורים, את הטבלה כ-CSV וקובץ סיכום.",
        body_en: "Six tabs in order: Connect, Record, Zoom, Sample, Quantize, SDR link. Every tab has a save button (in tab 0: Save the graph). At the top: Choose folder for figures and Save all report figures, which saves all figures, the table as CSV and a summary file." },
      { h: "ה-Pluto לא נמצא", h_en: "The Pluto is not found",
        body: "בודקים שהכבל הוא כבל נתונים (לא רק טעינה) ושהנורית מהבהבת. לוחצים Find the radio. אם עדיין לא נמצא: בחלון הפקודות <code dir='ltr'>findPlutoRadio</code>, ואם ריק – מתקינים את חבילת התמיכה של ADALM-Pluto מ-Add-Ons.",
        body_en: "Check that the cable is a data cable (not charge-only) and that the LED blinks. Press Find the radio. If it is still not found: type <code>findPlutoRadio</code> in the Command Window; if it is empty, install the ADALM-Pluto support package from Add-Ons." },
      { h: "המיקרופון לא עובד", h_en: "The microphone does not work",
        body: "Mac: הגדרות מערכת ← פרטיות ואבטחה ← מיקרופון ← לאשר את MATLAB ולהפעיל אותו מחדש. Windows: הגדרות ← פרטיות ← מיקרופון ← לאפשר לאפליקציות שולחניות. בינתיים אפשר לבחור Demo voice.",
        body_en: "Mac: System Settings → Privacy & Security → Microphone → allow MATLAB and restart it. Windows: Settings → Privacy → Microphone → allow desktop apps. Meanwhile you can choose Demo voice." },
    ],

    prep: [
      { q: "רוב האנרגיה של קול נמצאת מתחת ל-⁦4 kHz⁩. מה קצב הדגימה המינימלי לפי נייקוויסט?",
        q_en: "Most of the energy of a voice is below 4 kHz. What is the minimum sampling rate according to Nyquist?", items: [], items_en: [] },
      { q: "טון של ⁦3 kHz⁩ נדגם ב-\\(f_s\\) = ⁦4 kHz⁩ בלי מסנן. באיזה תדר הוא יופיע אחרי הדגימה?",
        q_en: "A 3 kHz tone is sampled at \\(f_s\\) = 4 kHz with no filter. At which frequency will it appear after sampling?", items: [], items_en: [] },
      { q: "חשבו \\(L\\) ו-\\(\\Delta\\) עבור \\(b\\) = 2, 3, 4, 8 כש-\\(A\\) = ⁦1 V⁩. מה השגיאה המרבית בכל מקרה?",
        q_en: "Compute \\(L\\) and \\(\\Delta\\) for \\(b\\) = 2, 3, 4, 8 with \\(A\\) = 1 V. What is the largest error in each case?", items: [], items_en: [] },
      { q: "דגימה של ⁦−0.61 V⁩ עם \\(b\\) = 3 ו-\\(A\\) = ⁦1 V⁩: מה \\(k\\), מה הרמה \\(x_q\\) ומה הקוד?",
        q_en: "A sample of −0.61 V with \\(b\\) = 3 and \\(A\\) = 1 V: what are \\(k\\), the level \\(x_q\\) and the code?", items: [], items_en: [] },
      { q: "מלאו את עמודת \\(R\\) בטבלה 4. אילו צירופים עוברים בערוץ של ⁦64 kb/s⁩? מה רוחב הסרט של BPSK בכל אחד (\\(\\alpha\\) = 0.35)?",
        q_en: "Fill in the \\(R\\) column of Table 4. Which combinations fit a 64 kb/s channel? What is the BPSK bandwidth of each (\\(\\alpha\\) = 0.35)?", items: [], items_en: [] },
    ],

    parts: [
      {
        title: "חלק 0 – חיבור ובדיקת הכבל (20 דק׳)", title_en: "Part 0 – Connect and test the cable (20 min)",
        goal: "מכירים את ה-Pluto, בודקים שהוא מחובר, ומבינים את הספקטרום של האות שחזר.", goal_en: "Get to know the Pluto, check that it is connected, and understand the spectrum of the signal that came back.",
        steps: [
          { do: "מסירים את האנטנות, מחברים כבל SMA מ-TX ל-RX וכבל USB למחשב. בלשונית 0 מסמנים את שלושת הסעיפים ולוחצים Find the radio. עוברים על טבלת ההגדרות.", do_en: "Remove the antennas, connect an SMA cable from TX to RX and the USB cable to the computer. In tab 0 tick the three items and press Find the radio. Go over the settings table.",
            q: ["הסבירו במילים שלכם את השורות: Firmware, RF bandwidth, Receiver sensitivity, Max RX input, RX gain (AGC)."], q_en: ["Explain these rows in your own words: Firmware, RF bandwidth, Receiver sensitivity, Max RX input, RX gain (AGC)."] },
          { do: "לוחצים Test the cable. ה-GUI שולח 4000 ביטים ידועים ב-TX gain של ⁦−20 dB⁩ ומשווה. עובר = 0 שגיאות. שומרים עם Save the graph. בלי Pluto מדלגים על חלק זה ועובדים בסימולציה.", do_en: "Press Test the cable. The GUI sends 4000 known bits at a TX gain of −20 dB and compares. Pass = 0 errors. Save with Save the graph. Without a Pluto, skip this part and work in simulation.",
            fig: [0],
            q: ["למה הספקטרום נראה כמו שולחן, ולמה הוא סביב 0 ולא סביב ⁦2450 MHz⁩?", "מה ה-SNR שלכם, ואיפה קוראים אותו בגרף?"], q_en: ["Why does the spectrum look like a table, and why is it around 0 and not around 2450 MHz?", "What is your SNR, and where do you read it on the graph?"] },
        ],
      },
      {
        title: "חלק 1 – הקלטה וזום (20 דק׳)", title_en: "Part 1 – Record and zoom (20 min)",
        goal: "מקליטים משפט ורואים אותו בזמן ובתדר, ואז מתמקדים בחלון של ⁦5 ms⁩.", goal_en: "Record a sentence and see it in time and frequency, then zoom into a 5 ms window.",
        steps: [
          { do: "בלשונית 1 בוחרים Microphone, אורך ⁦3 s⁩, ולוחצים Record. אומרים משפט אחד ברור ומקשיבים עם Play.", do_en: "In tab 1 choose Microphone, length 3 s, and press Record. Say one clear sentence and listen with Play.",
            fig: [1],
            q: ["עד איזה תדר יש אנרגיה בקול שלכם? מה ה-\\(f_s\\) המינימלי לפי נייקוויסט?"], q_en: ["Up to which frequency does your voice have energy? What is the minimum \\(f_s\\) according to Nyquist?"] },
          { do: "בלשונית 2 בוחרים חלון של ⁦5 ms⁩ ולוחצים Jump to a loud part. אם צריך, מזיזים לחלק של תנועה (a, e, o), שבו האות חזק ומחזורי.", do_en: "In tab 2 choose a 5 ms window and press Jump to a loud part. If needed, move to a vowel (a, e, o), where the signal is strong and periodic.",
            set: [["Window", "5 ms", "5 ms"]] },
        ],
      },
      {
        title: "חלק 2 – דגימה (30 דק׳)", title_en: "Part 2 – Sampling (30 min)",
        goal: "בוחרים \\(f_s\\), רואים את הדגימות ואת ההעתקים בספקטרום, ושומעים מה עושה המסנן.", goal_en: "Choose \\(f_s\\), see the samples and the spectrum copies, and hear what the filter does.",
        steps: [
          { do: "בלשונית 3 בוחרים ⁦8 kHz⁩ בלי anti-aliasing. למעלה: הדגימות על האות (ספרו אותן). באמצע: הספקטרום לפני הדגימה, והאזור האדום מעל \\(f_s/2\\). למטה: הספקטרום אחרי הדגימה, עם ההעתקים סביב \\(k f_s\\).", do_en: "In tab 3 choose 8 kHz with no anti-aliasing. Top: the samples on the signal (count them). Middle: the spectrum before sampling, with the red area above \\(f_s/2\\). Bottom: the spectrum after sampling, with the copies around \\(k f_s\\).",
            set: [["fs", "8 kHz", "8 kHz"], ["Anti-aliasing", "כבוי", "off"]],
            fig: [2, 3], table: "rates" },
          { do: "מדליקים את המסנן, מקשיבים עם Listen עם המסנן ובלעדיו, וחוזרים עם ⁦4 kHz⁩ ו-⁦16 kHz⁩.", do_en: "Turn on the filter, listen with Listen with and without it, and repeat at 4 kHz and 16 kHz.",
            table: "rates",
            q: ["מה השתנה בספקטרום אחרי הדגימה כשהמסנן דולק? איך זה נשמע?"], q_en: ["What changed in the spectrum after sampling with the filter on? How does it sound?"] },
          { do: "קיפול בטון נקי: בלשונית 1 בוחרים Test tone של ⁦3000 Hz⁩ ולוחצים Make the signal. בלשונית 3 בוחרים ⁦4 kHz⁩, קודם בלי מסנן ואחר כך עם מסנן.", do_en: "Folding with a clean tone: in tab 1 choose Test tone at 3000 Hz and press Make the signal. In tab 3 choose 4 kHz, first without the filter and then with it.",
            set: [["Tone", "3000 Hz", "3000 Hz"], ["fs", "4 kHz", "4 kHz"]],
            fig: [4],
            q: ["באיזה תדר מופיע הטון אחרי הדגימה? האם זה מה שחזיתם? בכמה dB המסנן הנחית אותו?"], q_en: ["At which frequency does the tone appear after sampling? Is it what you predicted? By how many dB did the filter attenuate it?"] },
        ],
      },
      {
        title: "חלק 3 – קוונטיזציה (50 דק׳)", title_en: "Part 3 – Quantization (50 min)",
        goal: "מחשבים ביד את הרמות והקודים של 8 דגימות, ומודדים כמה כל ביט משפר.", goal_en: "Work out the levels and codes of 8 samples by hand, and measure how much each bit helps.",
        diagram: "gui_quantize.png",
        steps: [
          { do: "חוזרים להקלטה שלכם (מקליטים שוב בלשונית 1). בלשונית 3: ⁦8 kHz⁩ עם מסנן. בלשונית 4: \\(b\\) = 3 ו-\\(A\\) = ⁦1 V⁩. מחשבים ביד \\(L\\), \\(\\Delta\\), \\(R\\) ומספר הביטים בחלון, מקלידים בשדות הצהובים ולוחצים Check my answers.", do_en: "Go back to your recording (record again in tab 1). Tab 3: 8 kHz with the filter. Tab 4: \\(b\\) = 3 and \\(A\\) = 1 V. Work out \\(L\\), \\(\\Delta\\), \\(R\\) and the bits in the window by hand, type them in the yellow fields and press Check my answers.",
            set: [["b", "3", "3"], ["A", "1 V", "1 V"]] },
          { do: "ממלאים בטבלה של ה-GUI את \\(x_q\\) ואת הקוד של 8 הדגימות הראשונות ולוחצים Check my table. רק כשהטבלה נכונה מופיעות הנקודות האדומות והביטים.", do_en: "Fill in \\(x_q\\) and the code of the first 8 samples in the GUI table and press Check my table. The red points and the bits appear only when the table is correct.",
            fig: [5], table: "quant" },
          { do: "משנים את \\(b\\) ל-2, 4 ו-8. בכל פעם מקשיבים (Listen: quantized) ורושמים את ה-SQNR.", do_en: "Change \\(b\\) to 2, 4 and 8. Each time listen (Listen: quantized) and write down the SQNR.",
            fig: [6], table: "bits",
            q: ["כמה dB מוסיף כל ביט? למה ה-SQNR שנמדד בקול נמוך מהנוסחה של סינוס מלא?"], q_en: ["How many dB does each bit add? Why is the SQNR measured on a voice lower than the full-scale-sine formula?"] },
          { do: "ההחלטה שלכם: בוחרים \\(f_s\\) ו-\\(b\\) כך ש-\\(R \\le\\) ⁦64 kb/s⁩. משווים לפחות שתי אפשרויות, למשל ⁦8 kHz × 8 bit⁩ ו-⁦16 kHz × 4 bit⁩, ומקשיבים לשתיהן.", do_en: "Your decision: choose \\(f_s\\) and \\(b\\) so that \\(R \\le\\) 64 kb/s. Compare at least two options, for example 8 kHz × 8 bit and 16 kHz × 4 bit, and listen to both.",
            table: "plan" },
        ],
      },
      {
        title: "חלק 4 – שידור וקליטה (50 דק׳)", title_en: "Part 4 – Send and receive (50 min)",
        goal: "שולחים את הביטים ב-BPSK, קודם בסימולציה ואחר כך ב-Pluto בכבל, ומודדים BER.", goal_en: "Send the bits with BPSK, first in simulation and then through the Pluto over a cable, and measure the BER.",
        steps: [
          { do: "סימולציה: בלשונית 5 בוחרים Simulation, Eb/N0 = ⁦12 dB⁩, ולוחצים Send and receive. אחר כך ⁦3 dB⁩. מקשיבים עם Listen: what arrived.", do_en: "Simulation: in tab 5 choose Simulation, Eb/N0 = 12 dB, and press Send and receive. Then 3 dB. Listen with Listen: what arrived.",
            set: [["Eb/N0", "12 dB · 3 dB", "12 dB · 3 dB"]],
            fig: [7], table: "link" },
          { do: "<b>קודם עוברים את בדיקת הכבל בחלק 0.</b> לא משדרים עם אנטנות. בוחרים ADALM-Pluto, ⁦2450 MHz⁩, TX gain = ⁦−20 dB⁩, ושולחים. אחר כך מורידים את ה-TX gain בצעדים של ⁦20 dB⁩, עד ⁦−80 dB⁩, ובודקים אם מופיעות שגיאות.", do_en: "<b>First pass the cable test in Part 0.</b> Never send with antennas. Choose ADALM-Pluto, 2450 MHz, TX gain = −20 dB, and send. Then lower the TX gain in 20 dB steps, down to −80 dB, and check whether errors appear.",
            set: [["Carrier", "2450 MHz", "2450 MHz"], ["TX gain", "−20 dB ← −40 ← −60 ← −80", "−20 dB → −40 → −60 → −80"]],
            fig: [8], table: "link",
            q: ["חשבו את ההספק שנכנס ל-RX בכל TX gain, והשוו לרגישות המקלט. האם זה מתאים למספר השגיאות שמדדתם?", "בסימולציה: מה קורה לקונסטלציה כשהאות נחלש? אילו שגיאות שומעים יותר: ב-MSB של הקוד או ב-LSB? למה?"], q_en: ["Work out the power into RX at each TX gain and compare it with the receiver sensitivity. Does it match the number of errors you measured?", "In simulation: what happens to the constellation as the signal gets weaker? Which errors do you hear more: in the MSB of the code or in the LSB? Why?"] },
        ],
      },
    ],

    figRules: ["כל איור ממוספר ועם כיתוב: מה רואים, ובאיזה \\(f_s\\) ו-\\(b\\).", "ה-GUI שומר את האיורים כ-PNG בתיקייה שבחרתם, ושם הקובץ כולל את \\(f_s\\) ו-\\(b\\) – משתמשים בהם כמו שהם.", "בכל איור רואים ערכים מהמדידה שלכם, לא מהדוגמה."],
    figRules_en: ["Every figure is numbered and has a caption: what it shows, and at which \\(f_s\\) and \\(b\\).", "The GUI saves the figures as PNG in the folder you chose, and the file name includes \\(f_s\\) and \\(b\\) – use them as they are.", "Every figure shows values from your own measurement, not from the example."],
    figures: [
      { n: 0, part: 0, kind: "graph", t: "בדיקת הכבל: הספקטרום וה-SNR", t_en: "Cable test: the spectrum and the SNR", set: "fig0_cable_test",
        show: "האות שנשלח, האות שהתקבל והשגיאה.", show_en: "The sent signal, the received signal and the error.", check: "איפה קוראים את ה-SNR.", check_en: "Where the SNR is read." },
      { n: 1, part: 1, kind: "graph", t: "ההקלטה: זמן וספקטרוגרמה", t_en: "The recording: time and spectrogram", set: "fig1a_time, fig1b_spectrogram",
        show: "האות בזמן, והתדרים בכל רגע.", show_en: "The signal in time, and the frequencies at each moment.", check: "עד איזה תדר יש אנרגיה.", check_en: "Up to which frequency there is energy." },
      { n: 2, part: 2, kind: "graph", t: "הדגימות בחלון של ⁦5 ms⁩", t_en: "The samples in the 5 ms window", set: "fig3a_samples",
        show: "האות האנלוגי והדגימות ב-⁦8 kHz⁩.", show_en: "The analog signal and the samples at 8 kHz.", check: "\\(N = f_s \\cdot 5\\) ms.", check_en: "\\(N = f_s \\cdot 5\\) ms." },
      { n: 3, part: 2, kind: "graph", t: "הספקטרום אחרי הדגימה, בלי מסנן ועם מסנן", t_en: "The spectrum after sampling, without and with the filter", set: "fig3c_spectrum_after",
        show: "ההעתקים סביב \\(k f_s\\).", show_en: "The copies around \\(k f_s\\).", check: "מה המסנן הוריד.", check_en: "What the filter removed." },
      { n: 4, part: 2, kind: "graph", t: "טון ⁦3 kHz⁩ ב-⁦4 kHz⁩", t_en: "A 3 kHz tone at 4 kHz", set: "fig3c_spectrum_after",
        show: "הטון המקופל, בלי מסנן ועם מסנן.", show_en: "The folded tone, without and with the filter.", check: "התדר שלו מול הניבוי.", check_en: "Its frequency versus the prediction." },
      { n: 5, part: 3, kind: "graph", t: "קוונטיזציה עם הרמות והקודים", t_en: "Quantization with the levels and codes", set: "fig4a_quantization",
        show: "האות, הדגימות והרמות, ב-\\(b\\) = 3.", show_en: "The signal, the samples and the levels, at \\(b\\) = 3.", check: "הנקודות האדומות מתאימות לטבלה 2.", check_en: "The red points match Table 2." },
      { n: 6, part: 3, kind: "graph", t: "שגיאה ורעש קוונטיזציה", t_en: "Quantization error and noise", set: "fig4b_error, fig4c_noise_spectrum",
        show: "השגיאה בין \\(\\pm\\Delta/2\\), וספקטרום הרעש מול האות.", show_en: "The error within \\(\\pm\\Delta/2\\), and the noise spectrum versus the signal.", check: "ה-SQNR שנמדד.", check_en: "The measured SQNR." },
      { n: 7, part: 4, kind: "graph", t: "קונסטלציה: אות חזק ואות חלש", t_en: "Constellation: strong and weak signal", set: "fig5b_constellation",
        show: "הסמלים שהתקבלו, השגיאות באדום.", show_en: "The received symbols, errors in red.", check: "ה-BER בכותרת.", check_en: "The BER in the title." },
      { n: 8, part: 4, kind: "graph", t: "ספקטרום השידור ומה שהגיע", t_en: "The sent spectrum and what arrived", set: "fig5a_link_spectrum, fig5c_sent_received",
        show: "הספקטרום עם \\(\\pm B/2\\), והדגימות שנשלחו מול שהתקבלו.", show_en: "The spectrum with \\(\\pm B/2\\), and the samples sent versus received.", check: "רוחב הסרט מול \\((1+\\alpha)R\\).", check_en: "The bandwidth versus \\((1+\\alpha)R\\)." },
    ],

    tables: [
      { id: "rates", title: "טבלה 1 – קצב דגימה ומסנן", title_en: "Table 1 – sampling rate and filter",
        lead: "ציון: 1 = לא מובן, 5 = כמו המקור. נשמר בדפדפן; אפשר להוריד כ-CSV.", lead_en: "Grade: 1 = not understandable, 5 = like the original. Saved in the browser; you can download it as CSV.",
        rowHead: ["fs", "fs"],
        cols: [["Ts [µs]", "Ts [µs]", "num"], ["N ב-⁦5 ms⁩", "N in 5 ms", "num"], ["הספק מעל fs/2 [%]", "Power above fs/2 [%]", "num"], ["ציון בלי מסנן", "Grade without filter", "num"], ["ציון עם מסנן", "Grade with filter", "num"]],
        rows: [["4 kHz", "4 kHz"], ["8 kHz", "8 kHz"], ["16 kHz", "16 kHz"]] },
      { id: "quant", title: "טבלה 2 – הקוונטיזציה שלכם (b = 3, A = 1 V)", title_en: "Table 2 – your quantization (b = 3, A = 1 V)",
        lead: "8 הדגימות הראשונות בחלון. ממלאים ביד, ואז בודקים ב-GUI.", lead_en: "The first 8 samples in the window. Fill in by hand, then check in the GUI.",
        rowHead: ["n", "n"],
        cols: [["t [ms]", "t [ms]", "num"], ["x [V]", "x [V]", "num"], ["xq [V]", "xq [V]", "num"], ["e = xq − x", "e = xq − x", "num"], ["קוד", "Code", "text"]],
        rows: [["0", "0"], ["1", "1"], ["2", "2"], ["3", "3"], ["4", "4"], ["5", "5"], ["6", "6"], ["7", "7"]] },
      { id: "bits", title: "טבלה 3 – כמה ביטים (fs = 8 kHz)", title_en: "Table 3 – how many bits (fs = 8 kHz)",
        lead: "", lead_en: "",
        rowHead: ["b", "b"],
        cols: [["L", "L", "num"], ["Δ [V]", "Δ [V]", "num"], ["SQNR נמדד [dB]", "Measured SQNR [dB]", "num"], ["6.02b + 1.76", "6.02b + 1.76", "num"], ["איך נשמע (1–5)", "Sound (1–5)", "num"]],
        rows: [["2", "2"], ["3", "3"], ["4", "4"], ["8", "8"]] },
      { id: "plan", title: "טבלה 4 – התכנון לערוץ של 64 kb/s", title_en: "Table 4 – the plan for a 64 kb/s channel",
        lead: "את עמודת R ממלאים בבית (שאלת הכנה 5). בשורה האחרונה – הבחירה שלכם.", lead_en: "Fill in the R column at home (preparation question 5). The last row is your choice.",
        rowHead: ["fs × b", "fs × b"],
        cols: [["R [kb/s]", "R [kb/s]", "num"], ["עובר?", "Fits?", "text"], ["B [kHz]", "B [kHz]", "num"], ["SQNR [dB]", "SQNR [dB]", "num"], ["איך נשמע (1–5)", "Sound (1–5)", "num"]],
        rows: [["8 kHz × 8", "8 kHz × 8"], ["16 kHz × 4", "16 kHz × 4"], ["הבחירה שלכם", "Your choice"]] },
      { id: "link", title: "טבלה 5 – הקישור", title_en: "Table 5 – the link",
        lead: "עם ה-fs וה-b שבחרתם.", lead_en: "With the fs and b you chose.",
        rowHead: ["ערוץ", "Channel"],
        cols: [["Eb/N0 או TX gain [dB]", "Eb/N0 or TX gain [dB]", "num"], ["ביטים", "Bits", "num"], ["שגיאות", "Errors", "num"], ["BER", "BER", "num"], ["SQNR אחרי הקישור [dB]", "SQNR after the link [dB]", "num"], ["איך נשמע (1–5)", "Sound (1–5)", "num"]],
        rows: [["סימולציה 12 dB", "Simulation 12 dB"], ["סימולציה 3 dB", "Simulation 3 dB"], ["Pluto −20 dB", "Pluto −20 dB"], ["Pluto", "Pluto"], ["Pluto", "Pluto"]] },
    ],

    report: {
      lead: "דוח קצר וממוקד: שני עמודים, קובץ PDF אחד במודל. כל תשובה 2–3 משפטים, עם מספר מהמדידה שלכם.",
      lead_en: "A short, focused report: two pages, one PDF on Moodle. Every answer is 2–3 sentences, with a number from your own measurement.",
      sections: [
        ["כותרת", "קורס 130661, מעבדה 7, שמות ומספרי ת״ז, מספר קבוצה ותאריך.", "Header", "Course 130661, Lab 7, names and ID numbers, group number and date."],
        ["איורים", "איורים 1, 2, 3, 5 ו-7, עם כיתוב.", "Figures", "Figures 1, 2, 3, 5 and 7, with captions."],
        ["טבלאות", "טבלאות 2, 4 ו-5.", "Tables", "Tables 2, 4 and 5."],
        ["שאלות", "1. למה בחרתם את ה-\\(f_s\\) וה-\\(b\\) האלה? נמקו במספרים. 2. רעש קוונטיזציה מול שגיאות בערוץ: מה שומעים בכל אחד? 3. האם הגברת ההספק תשפר קול של 3 ביט? למה?", "Questions", "1. Why did you choose this \\(f_s\\) and \\(b\\)? Give numbers. 2. Quantization noise versus channel errors: what do you hear in each? 3. Will more transmit power improve a 3-bit voice? Why?"],
      ],
      style: ["עד 2 עמודים.", "איור – כיתוב מתחת; טבלה – כותרת מעל.", "כל מספר עם יחידות (Hz, V, dB, kb/s)."],
      style_en: ["Up to 2 pages.", "Figures – caption below; tables – title above.", "Every number with units (Hz, V, dB, kb/s)."],
      submit: [
        ["ייצאו ל-PDF (ב-Word: File → Save As → PDF).", "Export to PDF (in Word: File → Save As → PDF)."],
        ["תנו לקובץ שם לפי התבנית:", "Name the file using this pattern:", "Lab7_<ID1>_<ID2>.pdf"],
        ["העלו למטלה במודל של הקורס, עד המועד שמופיע שם, וודאו שהסטטוס \"הוגש לציון\".", "Upload it to the assignment on the course Moodle by the deadline shown there, and check the status reads \"Submitted for grading\"."],
      ],
      check: [
        ["5 איורים עם כיתוב", "5 figures with captions"],
        ["טבלאות 2, 4 ו-5 מלאות", "Tables 2, 4 and 5 complete"],
        ["3 תשובות קצרות, עם מספרים", "3 short answers, with numbers"],
        ["קובץ PDF בשם הנכון, הועלה למודל", "A PDF with the right name, uploaded to Moodle"],
      ],
    },

    files: [
      { file: "pcm_sdr_lab.m", d: "ה-GUI של המעבדה: הקלטה, זום, דגימה, קוונטיזציה ושידור. מזהה Pluto לבד; בלעדיו עובד בסימולציה. Communications Toolbox נדרש לחלק 4 בלבד.", d_en: "The lab GUI: record, zoom, sample, quantize and send. Finds a Pluto by itself; without one it runs in simulation. The Communications Toolbox is needed only for Part 4." },
      { file: "demo_voice.wav", d: "קול לדוגמה, למי שאין לו מיקרופון. שמים באותה תיקייה עם הקוד.", d_en: "A demo voice for anyone without a microphone. Put it in the same folder as the code." },
      { file: "Lab7_PCM_SDR_handout.pdf", d: "התדריך של מעבדה 7 להדפסה: נוסחאות, הכנה, 14 צעדים, טבלאות למילוי והדוח.", d_en: "The Lab 7 handout to print (Hebrew): formulas, preparation, 14 steps, tables to fill in and the report." },
      { file: "pcm_sdr_lab7.pdf", d: "המצגת כ-PDF.", d_en: "The slides as a PDF." },
      { file: "pcm_sdr_lab7.pptx", d: "מצגת הרקע של מעבדה 7 (16 שקפים).", d_en: "The Lab 7 background slides (16 slides, Hebrew)." },
    ],
  },
  {
    id: "sampling",
    course: "comm-lab",
    num: 6,
    dir: "labs/sampling",
    title: "מעבדה 6 – דגימה: מנייקוויסט ועד שמע אמיתי",
    title_en: "Lab 6 – Sampling: from Nyquist to real sound",
    summary: "דוגמים סינוס של ⁦1 Hz⁩ ברכבת פולסים (PAM) בקצבים של 10 עד ⁦1.5 Hz⁩, רואים את ההעתקים בספקטרום ואת הקיפול, ומשחזרים את האות במסנן Butterworth. במשימת הסיום דוגמים שמע אמיתי בחמש דרכים – ושומעים מה כל רכיב במערכת עושה.",
    summary_en: "Sample a 1 Hz sine with a pulse train (PAM) at 10 down to 1.5 Hz, see the copies and the folding in the spectrum, and rebuild the signal with a Butterworth filter. In the final task you sample real sound in five ways – and hear what each part of the system does.",
    time: "3 שעות", time_en: "3 hours",
    tags: ["sampling", "fourier"],
    goals: [
      "לבחון את משפט הדגימה של נייקוויסט: לראות את ההעתקים של הספקטרום סביב כל כפולה של \\(f_s\\).",
      "לממש מעגל דגימה (ZOH ורכבת פולסים, PAM) ומעגל שחזור (LPF והגבר) ב-MATLAB.",
      "לנבא אילו קווים יופיעו בספקטרום בכל קצב דגימה – ולהסביר את הקיפול כשהקצב נמוך מדי.",
      "להבין איך רוחב הפולס קובע את מעטפת ה-sinc של הספקטרום.",
      "משימת סיום: לדגום שמע אמיתי בכמה דרכים, לשמוע את ההבדלים ולהמליץ על מערכת דגימה.",
    ],
    goals_en: [
      "Test the Nyquist sampling theorem: see the copies of the spectrum around every multiple of \\(f_s\\).",
      "Build a sampling circuit (ZOH and a pulse train, PAM) and a reconstruction circuit (LPF and gain) in MATLAB.",
      "Predict which lines appear in the spectrum at each sampling rate – and explain the folding when the rate is too low.",
      "Understand how the pulse width sets the sinc envelope of the spectrum.",
      "Final task: sample real sound in several ways, hear the differences and recommend a sampling system.",
    ],
    equipment: ["מחשב עם MATLAB (R2020a ומעלה, בלי toolbox), עם מיקרופון", "אוזניות חוטיות (לא Bluetooth!)", "לא חובה: קובץ שיר (mp3 או wav) למשימת הסיום"],
    equipment_en: ["A computer with MATLAB (R2020a or later, no toolbox), with a microphone", "Wired headphones (not Bluetooth!)", "Optional: a song file (mp3 or wav) for the final task"],
    prepNote: "הכול בקובץ אחד: <code dir='ltr'>sampling_lab.m</code>. אפשר להריץ אותו בבית: חלק א׳ לא צריך מיקרופון בכלל, ובחלק ב׳ כותבים <code dir='ltr'>SRC = 'sim'</code> ומקבלים קול מסומלץ. לפני המעבדה מלאו את עמודת ה\"ניבוי\" בטבלה 1 ובחרו \\(f_c\\) והגבר לטבלה 2.",
    prepNote_en: "Everything is in one file: <code>sampling_lab.m</code>. You can run it at home: Part A needs no microphone at all, and in Part B set <code>SRC = 'sim'</code> to get a simulated voice. Before the lab, fill in the \"predicted\" column of Table 1 and choose \\(f_c\\) and the gain for Table 2.",

    theory: [
      {
        h: "משפט הדגימה", h_en: "The sampling theorem",
        fig: "copies.png",
        body: String.raw`<p>אם רוצים לדגום אות ולשחזר אותו, צריך לדגום בקצב גדול מפי שניים מרוחב הסרט שלו: \(f_s > 2B\).</p>
<p>הדוגם ה"סטנדרטי" מכפיל את האות ברכבת דלתות במרחק \(T_s = 1/f_s\):</p>
$$x_s(t) = x(t)\sum_{n=-\infty}^{\infty}\delta(t-nT_s) = \sum_{n=-\infty}^{\infty}x(nT_s)\,\delta(t-nT_s)$$
<p>התמרת פורייה של רכבת דלתות במרחק \(T_s\) היא רכבת דלתות במרחק \(f_s\), בגובה \(f_s\). הכפלה בזמן היא קונבולוציה בתדר, ולכן:</p>
$$X_s(f) = f_s\sum_{k=-\infty}^{\infty}X(f-kf_s)$$
<p>הספקטרום של האות מוכפל ב-\(f_s\) וחוזר על עצמו כל \(f_s\). אם \(f_s > 2B\), ההעתקים לא נוגעים זה בזה ומסנן מעביר-נמוכים (LPF) מחזיר את האות המקורי (למעלה באיור). אם לא – הם עולים זה על זה, ואי אפשר לשחזר (למטה).</p>`,
        body_en: String.raw`<p>To sample a signal and rebuild it, you must sample faster than twice its bandwidth: \(f_s > 2B\).</p>
<p>The "standard" sampler multiplies the signal by a train of deltas spaced \(T_s = 1/f_s\):</p>
$$x_s(t) = x(t)\sum_{n=-\infty}^{\infty}\delta(t-nT_s) = \sum_{n=-\infty}^{\infty}x(nT_s)\,\delta(t-nT_s)$$
<p>The Fourier transform of a delta train spaced \(T_s\) is a delta train spaced \(f_s\), of height \(f_s\). Multiplying in time is convolving in frequency, so:</p>
$$X_s(f) = f_s\sum_{k=-\infty}^{\infty}X(f-kf_s)$$
<p>The signal's spectrum is multiplied by \(f_s\) and repeats every \(f_s\). If \(f_s > 2B\), the copies do not touch and a low-pass filter (LPF) gives back the original signal (top of the figure). If not – they overlap, and the signal cannot be rebuilt (bottom).</p>`,
      },
      {
        h: "איך מממשים דוגם: ZOH ורכבת פולסים (PAM)", h_en: "How to build a sampler: ZOH and a pulse train (PAM)",
        fig: "pam.png", fig2: "block.svg",
        body: String.raw`<p>דלתא אמיתית אי אפשר לייצר, ולכן משתמשים ב<b>רכבת פולסים צרים</b>: רוחב 5% מ-\(T_s\), וגובה שנבחר כך ש<b>השטח של כל פולס יהיה 1</b> – כמו דלתא:</p>
$$\text{גובה} = \frac{1}{\tau} = \frac{f_s}{0.05}$$
<p>אם רק מכפילים את האות בפולס, ראש הפולס "עוקב" אחרי האות. בשיטת השידור <b>PAM</b> (Pulse Amplitude Modulation) רוצים פולס שטוח בגובה הדגימה. לכן מוסיפים לפני ההכפלה <b>ZOH</b> (Zero Order Hold), ש"מחזיק" כל דגימה עד הדגימה הבאה – זה הקו המקווקו באיור.</p>
<p>זה המעגל של איור 4 במדריך המקורי. בסקריפט כל המעגל הוא פונקציה אחת: <code dir="ltr">pam_sample</code>.</p>`,
        body_en: String.raw`<p>A real delta cannot be made, so we use a <b>train of narrow pulses</b>: width 5% of \(T_s\), and a height chosen so that <b>each pulse has area 1</b> – like a delta:</p>
$$\text{height} = \frac{1}{\tau} = \frac{f_s}{0.05}$$
<p>If you only multiply the signal by the pulse, the top of the pulse "follows" the signal. In <b>PAM</b> (Pulse Amplitude Modulation) we want a flat pulse at the sample's height. So before the multiplication we add a <b>ZOH</b> (Zero Order Hold), which "holds" each sample until the next one – the dashed line in the figure.</p>
<p>This is the circuit of Figure 4 in the original guide. In the script the whole circuit is one function: <code>pam_sample</code>.</p>`,
      },
      {
        h: "מה רואים בספקטרום", h_en: "What you see in the spectrum",
        fig: "lines_theory.png",
        body: String.raw`<p>לסינוס של \(f_m\) = ⁦1 Hz⁩ יש קו אחד. אחרי הדגימה יש קווים ב:</p>
$$f = k f_s \pm f_m, \qquad k = 0, 1, 2, \dots$$
<p>הגובה של כל קו בערך \(f_s \cdot A\) (השטח של הפולס הוא 1, ויש \(f_s\) פולסים בשנייה). כיוון שהפולס אינו דלתא אלא מלבן ברוחב \(\tau\), הקווים יורדים לאט לפי מעטפת:</p>
$$\left|\text{sinc}(f\tau)\right| = \left|\frac{\sin(\pi f \tau)}{\pi f \tau}\right| \quad\Rightarrow\quad \text{האפס הראשון ב-}\ f = 1/\tau$$
<p>ב-\(f_s\) = ⁦4 Hz⁩ הקו הראשון הוא ⁦1 Hz⁩ – האות עצמו. ב-\(f_s\) = ⁦1.5 Hz⁩ מופיע קו ב-⁦0.5 Hz⁩ (\(1.5 - 1\)), <b>מתחת</b> לאות: זה הקיפול (אדום באיור).</p>`,
        body_en: String.raw`<p>A sine of \(f_m\) = 1 Hz has one line. After sampling there are lines at:</p>
$$f = k f_s \pm f_m, \qquad k = 0, 1, 2, \dots$$
<p>The height of each line is about \(f_s \cdot A\) (each pulse has area 1, and there are \(f_s\) pulses a second). Since the pulse is not a delta but a rectangle of width \(\tau\), the lines slowly drop along an envelope:</p>
$$\left|\text{sinc}(f\tau)\right| = \left|\frac{\sin(\pi f \tau)}{\pi f \tau}\right| \quad\Rightarrow\quad \text{first zero at } f = 1/\tau$$
<p>At \(f_s\) = 4 Hz the first line is 1 Hz – the signal itself. At \(f_s\) = 1.5 Hz a line appears at 0.5 Hz (\(1.5 - 1\)), <b>below</b> the signal: that is the folding (red in the figure).</p>`,
      },
      {
        h: "קיפול, שחזור ומסנן נגד קיפול", h_en: "Aliasing, reconstruction and the anti-aliasing filter",
        fig: "same_samples.png",
        body: String.raw`<p>באיור: ב-\(f_s\) = ⁦1.5 Hz⁩, סינוס של ⁦1 Hz⁩ וסינוס של ⁦0.5 Hz⁩ נותנים <b>בדיוק אותן דגימות</b>. מהדגימות אין שום דרך לדעת מי מהם היה – והמסנן ישחזר ⁦0.5 Hz⁩.</p>
<p><b>שחזור:</b> מעבירים את האות הדגום ב-LPF שמשאיר את ההעתק שסביב 0 ומוריד את כל השאר. תדר הברך צריך להיות בין \(f_m\) לבין ההעתק הבא, \(f_s - f_m\). כיוון שההעתק מוכפל ב-\(f_s\), צריך אחרי המסנן הגבר של \(1/f_s\).</p>
<p><b>מסנן נגד קיפול (anti-aliasing):</b> אחרי שתדר התקפל, שום מסנן לא יכול להפריד אותו מהאות. לכן מסננים <b>לפני</b> הדגימה ומורידים כל מה שמעל \(f_s/2\). מסנן אמיתי לא חותך בחדות, וגם לא דוגמים מ-\(-\infty\) עד \(\infty\) – לכן בפועל תמיד דוגמים מהר מקצב נייקוויסט: טלפון – דיבור עד ⁦3.4 kHz⁩ ב-⁦8 kHz⁩; ‏CD – עד ⁦20 kHz⁩ ב-⁦44.1 kHz⁩.</p>`,
        body_en: String.raw`<p>In the figure: at \(f_s\) = 1.5 Hz, a 1 Hz sine and a 0.5 Hz sine give <b>exactly the same samples</b>. The samples cannot tell which one was there – and the filter will rebuild 0.5 Hz.</p>
<p><b>Reconstruction:</b> pass the sampled signal through an LPF that keeps the copy around 0 and removes all the others. The cutoff must lie between \(f_m\) and the next copy, \(f_s - f_m\). Since the copy is multiplied by \(f_s\), you need a gain of \(1/f_s\) after the filter.</p>
<p><b>Anti-aliasing filter:</b> once a frequency has folded, no filter can separate it from the signal. So you filter <b>before</b> sampling and remove everything above \(f_s/2\). A real filter does not cut sharply, and we never sample from \(-\infty\) to \(\infty\) – so in practice we always sample faster than the Nyquist rate: telephone – speech up to 3.4 kHz at 8 kHz; CD – up to 20 kHz at 44.1 kHz.</p>`,
      },
      {
        h: "משימת הסיום: שמע אמיתי בחמש דרכים", h_en: "The final task: real sound in five ways",
        fig: "chain.svg", fig2: "ways.svg",
        body: String.raw`<p>המיקרופון במחשב הוא מערכת דגימה שלמה: מסנן, ADC שדוגם ב-⁦48 kHz⁩, ובצד השני DAC ומסנן. ההקלטה ב-⁦48 kHz⁩ היא "האמת" שלנו, ומתוכה דוגמים שוב לאט יותר: כל דגימה \(M\)-ית, \(f_s = 48000/M\).</p>
<p>חמש הדרכים בטבלה מוסיפות כל פעם רכיב אחד: מסנן שחזור, מסנן נגד קיפול, ו-ZOH (הפולס השטוח של PAM) במקום פולסים צרים. דרך 5 היא מה שכרטיס קול אמיתי עושה. מקשיבים לכל אחת, ומחליטים מה כל רכיב תורם – בעין (בספקטרום) ובאוזן.</p>`,
        body_en: String.raw`<p>The microphone in your computer is a complete sampling system: a filter, an ADC sampling at 48 kHz, and on the other side a DAC and a filter. The 48 kHz recording is our "truth", and from it we sample again, more slowly: every \(M\)-th sample, \(f_s = 48000/M\).</p>
<p>The five ways in the table add one part each time: a reconstruction filter, an anti-aliasing filter, and a ZOH (the flat PAM pulse) instead of narrow pulses. Way 5 is what a real sound card does. Listen to each one, and decide what each part contributes – by eye (in the spectrum) and by ear.</p>`,
      },
    ],

    instruments: [
      { h: "הרצה לפי סעיפים", h_en: "Running section by section",
        body: "הקובץ sampling_lab.m מחולק ל-8 סעיפים שמתחילים ב-%%. עומדים בתוך סעיף ולוחצים Ctrl+Enter (ב-Mac: Cmd+Enter). בראש כל סעיף יש שורה או שתיים שמשנים (fs, Pw, fcRec, fsNew, SRC) – לא נוגעים בשאר. כל איור נשמר לבד כ-PNG בתיקייה.",
        body_en: "The file sampling_lab.m is split into 8 sections that start with %%. Put the cursor inside a section and press Ctrl+Enter (Mac: Cmd+Enter). Each section starts with one or two lines you change (fs, Pw, fcRec, fsNew, SRC) – leave the rest alone. Every figure is saved by itself as a PNG in the folder." },
      { h: "סעיף 4 נותן שגיאה", h_en: "Section 4 gives an error",
        body: "בכוונה: fcRec ו-Grec ריקים, ואתם צריכים לבחור אותם (שאלת הכנה 4). כתבו את הערכים בשורות המסומנות ב-<-- והריצו שוב.",
        body_en: "On purpose: fcRec and Grec are empty, and you must choose them (preparation question 4). Write your values on the lines marked <-- and run again." },
      { h: "למה Fa = 10000 ו-T = 10?", h_en: "Why Fa = 10000 and T = 10?",
        body: "Fa הוא צעד הזמן של הסימולציה – ה\"אנלוגי\". כדי לראות ספקטרום עד 500 Hz צריך Fa של 1000 לפחות, אבל פולס של 1% ב-10 Hz נמשך רק 1 ms, ולכן לוקחים 10000 (10 נקודות בפולס). זמן הריצה T קובע את הרזולוציה בתדר: 1/T = 0.1 Hz, ומספיק כדי להפריד בין 0.5 ל-1 Hz.",
        body_en: "Fa is the simulation's time step – the \"analog\" one. To see the spectrum up to 500 Hz you need Fa of at least 1000, but a 1% pulse at 10 Hz lasts only 1 ms, so we take 10000 (10 points per pulse). The run time T sets the frequency resolution: 1/T = 0.1 Hz, enough to separate 0.5 from 1 Hz." },
      { h: "המיקרופון לא עובד", h_en: "The microphone does not work",
        body: "Mac: הגדרות מערכת ← פרטיות ואבטחה ← מיקרופון ← לאשר את MATLAB ולהפעיל אותו מחדש. Windows: הגדרות ← פרטיות ← מיקרופון ← לאפשר לאפליקציות שולחניות. סגרו Zoom ו-Teams. אל תשתמשו באוזניות Bluetooth עם מיקרופון – הן דוגמות ב-8 או 16 kHz בלבד. בלי מיקרופון: SRC = 'sim' או קובץ שיר.",
        body_en: "Mac: System Settings → Privacy & Security → Microphone → allow MATLAB and restart it. Windows: Settings → Privacy → Microphone → allow desktop apps. Close Zoom and Teams. Do not use Bluetooth headphones with a microphone – they sample at only 8 or 16 kHz. No microphone: SRC = 'sim' or a song file." },
    ],

    prep: [
      { q: "הוכיחו מתמטית את משפט הדגימה של נייקוויסט לפי הרקע למעלה (כפי שעשינו בשיעור): מצאו את טור פורייה של רכבת הדלתות, את התמרת פורייה שלה, ואת הספקטרום של האות הדגום.",
        q_en: "Prove the Nyquist sampling theorem mathematically, following the background above (as we did in class): find the Fourier series of the delta train, its Fourier transform, and the spectrum of the sampled signal.", items: [], items_en: [] },
      { q: "מדוע בלתי אפשרי לדגום אות בעל אורך סופי ולעמוד בתנאים של משפט הדגימה?",
        q_en: "Why is it impossible to sample a signal of finite length and meet the conditions of the sampling theorem?", items: [], items_en: [] },
      { q: "סינוס של ⁦1 Hz⁩ נדגם ב-\\(f_s\\) = 10, 4, 3, 2 ו-⁦1.5 Hz⁩. לכל קצב: אילו קווים יופיעו בספקטרום בתחום ⁦0–10 Hz⁩? כתבו בעמודת ה\"ניבוי\" בטבלה 1. מה מיוחד ב-⁦2 Hz⁩ כשהסינוס מתחיל מאפס?",
        q_en: "A 1 Hz sine is sampled at \\(f_s\\) = 10, 4, 3, 2 and 1.5 Hz. For each rate: which lines will appear in the spectrum within 0–10 Hz? Write them in the \"predicted\" column of Table 1. What is special about 2 Hz when the sine starts at zero?", items: [], items_en: [] },
      { q: "שחזור ב-\\(f_s\\) = ⁦4 Hz⁩ עם Butterworth מסדר 8: איזה תדר ברך תבחרו, ולמה? מה צריך להיות ההגבר אחרי המסנן, ולמה? כתבו בטבלה 2.",
        q_en: "Reconstruction at \\(f_s\\) = 4 Hz with an 8th-order Butterworth: which cutoff will you choose, and why? What must the gain after the filter be, and why? Write them in Table 2.", items: [], items_en: [] },
      { q: "ב-\\(f_s\\) = ⁦10 Hz⁩: מה רוחב הפולס \\(\\tau\\) ב-5% וב-1%? באיזה תדר יהיה האפס הראשון של מעטפת ה-sinc בכל מקרה?",
        q_en: "At \\(f_s\\) = 10 Hz: what is the pulse width \\(\\tau\\) at 5% and at 1%? At which frequency is the first zero of the sinc envelope in each case?", items: [], items_en: [] },
      { q: "משימת הסיום: דיבור בטלפון הוא עד ⁦3.4 kHz⁩. איזה \\(f_s\\) תבחרו? הסתכלו בחמש הדרכים באיור: איזו לדעתכם תישמע הכי טוב ב-⁦4 kHz⁩, ואיזו הכי גרוע? למה?",
        q_en: "Final task: telephone speech goes up to 3.4 kHz. Which \\(f_s\\) will you choose? Look at the five ways in the figure: which one do you think will sound best at 4 kHz, and which worst? Why?", items: [], items_en: [] },
    ],

    parts: [
      {
        title: "חלק 1 – דגימה ב-⁦10 Hz⁩ (20 דק׳)", title_en: "Part 1 – Sampling at 10 Hz (20 min)",
        goal: "מריצים את המעגל של איור 4 בקצב גבוה, ומבינים את התמונה הכללית של הספקטרום.", goal_en: "Run the circuit of Figure 4 at a high rate, and understand the overall picture of the spectrum.",
        diagram: "block.svg",
        steps: [
          { do: "פתחו את sampling_lab.m והריצו את סעיף 1. רשמו בדוח את הפרמטרים: \\(f_m\\), ‏A, ‏T, ‏Fa.", do_en: "Open sampling_lab.m and run section 1. Write the parameters in your report: \\(f_m\\), A, T, Fa.",
            set: [["fm, A", "1 Hz, 1 V", "1 Hz, 1 V"], ["T", "10 s → Δf = 0.1 Hz", "10 s → Δf = 0.1 Hz"], ["Fa", "10000", "10000"]],
            q: ["מה הרזולוציה בתדר, ולמה בחרנו זמן ריצה של 10 שניות?"], q_en: ["What is the frequency resolution, and why did we choose a run time of 10 seconds?"] },
          { do: "הריצו את סעיף 2. למעלה: הסינוס (שחור), ה-ZOH (כחול) והפולסים (אדום). באמצע: הספקטרום עד ⁦500 Hz⁩ בלי תקריב. למטה: תקריב ⁦0–30 Hz⁩. MATLAB מדפיס את הקווים.", do_en: "Run section 2. Top: the sine (black), the ZOH (blue) and the pulses (red). Middle: the spectrum up to 500 Hz with no zoom. Bottom: zoom on 0–30 Hz. MATLAB prints the lines.",
            set: [["fs", "10 Hz", "10 Hz"], ["Pw", "5 %", "5 %"]],
            fig: [1], table: "lines",
            q: ["הסבירו מדוע התמונה הכללית של הספקטרום נראית כך: איפה הקווים, למה הם בזוגות, ומה קובע את הגובה שלהם?", "באיזה תדר המעטפת מתאפסת? השוו לשאלת הכנה 5."], q_en: ["Explain why the overall picture of the spectrum looks like this: where are the lines, why do they come in pairs, and what sets their height?", "At which frequency does the envelope reach zero? Compare with preparation question 5."] },
        ],
      },
      {
        title: "חלק 2 – מורידים את קצב הדגימה (30 דק׳)", title_en: "Part 2 – Lowering the sampling rate (30 min)",
        goal: "אותו סינוס ב-4, 3, 2 ו-⁦1.5 Hz⁩. בודקים את הניבוי שלכם מטבלה 1.", goal_en: "The same sine at 4, 3, 2 and 1.5 Hz. Check your prediction from Table 1.",
        diagram: "lines_theory.png",
        steps: [
          { do: "הריצו את סעיף 3. משמאל – הדגימות על הסינוס; מימין – הספקטרום בתקריב ⁦0–10 Hz⁩. מלאו את טבלה 1 מהקווים ש-MATLAB הדפיס.", do_en: "Run section 3. Left – the samples on the sine; right – the spectrum zoomed to 0–10 Hz. Fill in Table 1 from the lines MATLAB printed.",
            set: [["fsList", "[4 3 2 1.5]", "[4 3 2 1.5]"]],
            fig: [2], table: "lines",
            q: ["הסבירו מדוע רואים את התדרים שרואים בספקטרום עבור ⁦4 Hz⁩.", "מה קרה ב-⁦2 Hz⁩? (שימו לב לסקלה של הציור ולמיקום הדגימות)", "הסבירו מדוע רואים את התדרים שרואים ב-⁦1.5 Hz⁩. איזה קו הוא \"שקר\"?"], q_en: ["Explain why you see the frequencies you see in the spectrum at 4 Hz.", "What happened at 2 Hz? (look at the scale of the plot and where the samples are)", "Explain why you see the frequencies you see at 1.5 Hz. Which line is a \"lie\"?"] },
        ],
      },
      {
        title: "חלק 3 – שחזור האות האנלוגי (30 דק׳)", title_en: "Part 3 – Rebuilding the analog signal (30 min)",
        goal: "מחברים לאות הדגום LPF מסוג Butterworth מסדר 8 והגבר, ובודקים אם הסינוס חזר.", goal_en: "Connect an 8th-order Butterworth LPF and a gain to the sampled signal, and check whether the sine came back.",
        steps: [
          { do: "בסעיף 4 כתבו את תדר הברך ואת ההגבר שבחרתם (שאלת הכנה 4) והריצו עם fs = 4. MATLAB מדפיס את התדר והאמפליטודה של האות המשוחזר.", do_en: "In section 4 write the cutoff and the gain you chose (preparation question 4) and run it with fs = 4. MATLAB prints the frequency and amplitude of the rebuilt signal.",
            set: [["fs", "4 Hz", "4 Hz"], ["fcRec, Grec", "הבחירה שלכם", "your choice"], ["Nrec", "8", "8"]],
            fig: [3], table: "rebuild",
            q: ["מהו תדר הברך שקבעתם? הסבירו מדוע.", "מה צריך להיות ההגבר? הסבירו מדוע. האם האמפליטודה שנמדדה יצאה ⁦1 V⁩?", "תארו מה רואים: האם האות המשוחזר זהה למקור? מאיפה ההשהיה?"], q_en: ["Which cutoff did you set? Explain why.", "What must the gain be? Explain why. Did the measured amplitude come out 1 V?", "Describe what you see: is the rebuilt signal the same as the original? Where does the delay come from?"] },
          { do: "שנו ל-fs = 1.5 (בלי לשנות את המסנן) והריצו שוב.", do_en: "Change to fs = 1.5 (without changing the filter) and run again.",
            set: [["fs", "1.5 Hz", "1.5 Hz"]],
            fig: [4], table: "rebuild",
            q: ["תארו מה רואים ומדוע. איזה תדר יצא? האם אפשר לבחור מסנן אחר שיחזיר את ⁦1 Hz⁩?"], q_en: ["Describe what you see and why. Which frequency came out? Could another filter bring back 1 Hz?"] },
        ],
      },
      {
        title: "חלק 4 – רוחב הפולס (15 דק׳)", title_en: "Part 4 – The pulse width (15 min)",
        goal: "חוזרים ל-⁦10 Hz⁩, אבל עם פולס של 1% במקום 5%.", goal_en: "Back to 10 Hz, but with a 1% pulse instead of 5%.",
        steps: [
          { do: "הריצו את סעיף 5. הוא מצייר את הספקטרום ללא תקריב לשני רוחבי הפולס, עם המעטפות.", do_en: "Run section 5. It draws the spectrum with no zoom for both pulse widths, with the envelopes.",
            set: [["fs", "10 Hz", "10 Hz"], ["Pw", "5 % · 1 %", "5 % · 1 %"]],
            fig: [5],
            q: ["הסבירו את ההבדל בין שני הספקטרומים. איפה האפס הראשון של כל מעטפת? השוו לשאלת הכנה 5.", "איזה פולס קרוב יותר לדלתא? מה המחיר שלו בעולם האמיתי?"], q_en: ["Explain the difference between the two spectra. Where is the first zero of each envelope? Compare with preparation question 5.", "Which pulse is closer to a delta? What does it cost in the real world?"] },
        ],
      },
      {
        title: "חלק 5 – משימת סיום: דוגמים שמע אמיתי בחמש דרכים (60 דק׳)", title_en: "Part 5 – Final task: sampling real sound in five ways (60 min)",
        goal: "מקליטים משפט (או טוענים שיר), דוגמים אותו בחמש דרכים ובשלושה קצבים, מקשיבים ומדרגים – ובסוף ממליצים על מערכת דגימה.", goal_en: "Record a sentence (or load a song), sample it in five ways and at three rates, listen and grade – and finally recommend a sampling system.",
        diagram: "ways.svg",
        steps: [
          { do: "הריצו את סעיף 6. במשך 4 השניות אמרו משפט שלם (למשל השם ומספר הזהות). MATLAB מדפיס מתחת לאיזה תדר נמצא 99% מההספק, ומשמיע את ההקלטה.", do_en: "Run section 6. During the 4 seconds say a full sentence (for example your name and ID). MATLAB prints below which frequency 99% of the power lies, and plays the recording.",
            set: [["SRC", "'mic'  ·  או 'song.mp3'  ·  או 'sim'", "'mic'  ·  or 'song.mp3'  ·  or 'sim'"]],
            fig: [6],
            q: ["מתחת לאיזה תדר נמצא 99% מההספק? לפי נייקוויסט, מה ה-\\(f_s\\) המינימלי?"], q_en: ["Below which frequency is 99% of the power? According to Nyquist, what is the minimum \\(f_s\\)?"] },
          { do: "הריצו את סעיף 7 עם fsNew = 8000. הוא מצייר חמישה ספקטרומים ומשמיע את חמש הדרכים לפי הסדר (גם שומר כל אחת כקובץ wav). הקשיבו באוזניות ותנו ציון 1–5 לכל דרך בטבלה 3.", do_en: "Run section 7 with fsNew = 8000. It draws five spectra and plays the five ways in order (it also saves each one as a wav file). Listen with headphones and grade each way 1–5 in Table 3.",
            set: [["fsNew", "8000", "8000"]],
            fig: [7], table: "ways",
            q: ["בדרך 1: מה רואים בספקטרום מעל \\(f_s/2\\), ואיך זה נשמע?", "דרך 4 (מדרגות): איפה האפסים בספקטרום? השוו למעטפת ה-sinc מחלק 4."], q_en: ["Way 1: what do you see in the spectrum above \\(f_s/2\\), and how does it sound?", "Way 4 (staircase): where are the zeros in the spectrum? Compare with the sinc envelope from Part 4."] },
          { do: "חזרו על סעיף 7 עם fsNew = 4000, ואחר כך עם קצב שאתם בוחרים (מחלק של 48000: 6000, 12000, 16000…).", do_en: "Repeat section 7 with fsNew = 4000, and then with a rate you choose (a divisor of 48000: 6000, 12000, 16000…).",
            set: [["fsNew", "4000 · הבחירה שלכם", "4000 · your choice"]],
            fig: [8], table: "ways",
            q: ["ב-⁦4 kHz⁩: מה ההבדל בין דרך 2 לדרך 3? מה המסנן נגד הקיפול הציל?", "מה הקצב הנמוך ביותר שבו דרך 5 עוד מובנת לגמרי?", "ההמלצה שלכם: איזו מערכת (דרך וקצב) לדיבור? ולשיר? נמקו בעזרת הספקטרום ומה ששמעתם."], q_en: ["At 4 kHz: what is the difference between way 2 and way 3? What did the anti-aliasing filter save?", "What is the lowest rate at which way 5 is still fully clear?", "Your recommendation: which system (way and rate) for speech? And for a song? Justify with the spectrum and what you heard."] },
          { do: "בונוס: הריצו את סעיף 8 – צפצוף שעולה מ-⁦100 Hz⁩ ל-⁦12 kHz⁩, נדגם ב-⁦8 kHz⁩ בלי מסנן נגד קיפול.", do_en: "Bonus: run section 8 – a beep rising from 100 Hz to 12 kHz, sampled at 8 kHz with no anti-aliasing filter.",
            q: ["מה שמעתם? כמה פעמים הצליל \"מחליף כיוון\", ובאילו תדרים?"], q_en: ["What did you hear? How many times does the sound \"change direction\", and at which frequencies?"] },
        ],
      },
    ],

    figRules: ["כל איור ממוספר ועם כיתוב: מה רואים, ובאיזה \\(f_s\\) ורוחב פולס.", "הסקריפט שומר את האיורים כ-PNG בתיקייה שלכם – משתמשים בהם כמו שהם.", "ליד כל איור: משפט אחד עם מספר (תדר, גובה קו, קצב)."],
    figRules_en: ["Every figure is numbered and has a caption: what it shows, and at which \\(f_s\\) and pulse width.", "The script saves the figures as PNG in your folder – use them as they are.", "Next to every figure: one sentence with a number (frequency, line height, rate)."],
    figures: [
      { n: 1, part: 1, kind: "graph", t: "דגימה ב-⁦10 Hz⁩, ללא תקריב", t_en: "Sampling at 10 Hz, no zoom", set: "A_spectrum_fs10_pw5.png",
        show: "הדגימות בזמן, הספקטרום עד ⁦500 Hz⁩ עם מעטפת ה-sinc, ותקריב.", show_en: "The samples in time, the spectrum up to 500 Hz with the sinc envelope, and a zoom.", check: "קווים ב-\\(kf_s \\pm 1\\), אפס ראשון ב-\\(1/\\tau\\).", check_en: "Lines at \\(kf_s \\pm 1\\), first zero at \\(1/\\tau\\)." },
      { n: 2, part: 2, kind: "graph", t: "4, 3, 2 ו-⁦1.5 Hz⁩ בתקריב ⁦0–10 Hz⁩", t_en: "4, 3, 2 and 1.5 Hz zoomed to 0–10 Hz", set: "A_lower_fs.png",
        show: "הדגימות והספקטרום לכל קצב.", show_en: "The samples and the spectrum at each rate.", check: "הקווים מול הניבוי בטבלה 1.", check_en: "The lines versus the prediction in Table 1." },
      { n: 3, part: 3, kind: "graph", t: "שחזור ב-⁦4 Hz⁩", t_en: "Reconstruction at 4 Hz", set: "A_rebuilt_fs4.png",
        show: "המקור והאות המשוחזר על אותו ציר.", show_en: "The original and the rebuilt signal on the same axis.", check: "תדר ⁦1 Hz⁩, אמפליטודה ⁦1 V⁩.", check_en: "Frequency 1 Hz, amplitude 1 V." },
      { n: 4, part: 3, kind: "graph", t: "שחזור ב-⁦1.5 Hz⁩", t_en: "Reconstruction at 1.5 Hz", set: "A_rebuilt_fs1.5.png",
        show: "האות המשוחזר כשיש קיפול.", show_en: "The rebuilt signal when there is aliasing.", check: "איזה תדר יצא, ולמה.", check_en: "Which frequency came out, and why." },
      { n: 5, part: 4, kind: "graph", t: "רוחב פולס 5% מול 1%", t_en: "Pulse width 5% versus 1%", set: "A_pulse_width.png",
        show: "שני הספקטרומים ושתי המעטפות, ללא תקריב.", show_en: "Both spectra and both envelopes, no zoom.", check: "מיקום האפס הראשון של כל מעטפת.", check_en: "Where each envelope's first zero is." },
      { n: 6, part: 5, kind: "graph", t: "השמע שלכם ב-⁦48 kHz⁩", t_en: "Your sound at 48 kHz", set: "B_sound.png",
        show: "ספקטרום עם קו ה-99%, וספקטרוגרמה.", show_en: "Spectrum with the 99% line, and a spectrogram.", check: "ה-\\(f_s\\) המינימלי לפי נייקוויסט.", check_en: "The minimum \\(f_s\\) according to Nyquist." },
      { n: 7, part: 5, kind: "graph", t: "חמש הדרכים ב-⁦8 kHz⁩", t_en: "The five ways at 8 kHz", set: "B_five_ways_fs8000.png",
        show: "חמישה ספקטרומים זה מתחת לזה.", show_en: "Five spectra one under the other.", check: "ההעתקים, הקיפול ואפסי ה-sinc.", check_en: "The copies, the folding and the sinc zeros." },
      { n: 8, part: 5, kind: "graph", t: "חמש הדרכים ב-⁦4 kHz⁩", t_en: "The five ways at 4 kHz", set: "B_five_ways_fs4000.png",
        show: "כמו איור 7.", show_en: "As in Figure 7.", check: "מה השתנה מ-⁦8 kHz⁩.", check_en: "What changed from 8 kHz." },
    ],

    tables: [
      { id: "lines", title: "טבלה 1 – הקווים בספקטרום, ⁦0–10 Hz⁩", title_en: "Table 1 – the lines in the spectrum, 0–10 Hz",
        lead: "את עמודת הניבוי ממלאים בבית (שאלת הכנה 3). את השאר – מסעיפים 2 ו-3. נשמר בדפדפן; אפשר להוריד כ-CSV.", lead_en: "Fill in the predicted column at home (preparation question 3). The rest – from sections 2 and 3. Saved in your browser; download as CSV.",
        rowHead: ["fs [Hz]", "fs [Hz]"],
        cols: [["ניבוי: קווים [Hz]", "Predicted: lines [Hz]", "text"], ["נמדד: קווים [Hz]", "Measured: lines [Hz]", "text"], ["גובה הקו הראשון", "Height of the first line", "num"]],
        rows: [["10", "10"], ["4", "4"], ["3", "3"], ["2", "2"], ["1.5", "1.5"]] },
      { id: "rebuild", title: "טבלה 2 – שחזור", title_en: "Table 2 – reconstruction",
        lead: "מסעיף 4. ‏fc וההגבר – הבחירה שלכם.", lead_en: "From section 4. fc and the gain – your choice.",
        rowHead: ["fs [Hz]", "fs [Hz]"],
        cols: [["fc [Hz]", "fc [Hz]", "num"], ["הגבר", "Gain", "num"], ["תדר משוחזר [Hz]", "Rebuilt freq [Hz]", "num"], ["אמפליטודה [V]", "Amplitude [V]", "num"]],
        rows: [["4", "4"], ["1.5", "1.5"]] },
      { id: "ways", title: "טבלה 3 – חמש הדרכים: ציון 1 (גרוע) עד 5 (כמו המקור)", title_en: "Table 3 – the five ways: grade 1 (bad) to 5 (like the original)",
        lead: "מסעיף 7. בעמודה האחרונה: מה שמעתם במילה או שתיים (רעש, צליל מתכתי, עמום, ברור…).", lead_en: "From section 7. In the last column: what you heard in a word or two (noise, metallic, muffled, clear…).",
        rowHead: ["דרך", "Way"],
        cols: [["8 kHz", "8 kHz", "num"], ["4 kHz", "4 kHz", "num"], ["הקצב שלכם", "Your rate", "num"], ["מה שמעתם", "What you heard", "text"]],
        rows: [["1 – פולסים בלבד", "1 – impulses only"], ["2 – פולסים + שחזור", "2 – impulses + rebuild"], ["3 – נגד קיפול + פולסים + שחזור", "3 – anti-alias + impulses + rebuild"], ["4 – נגד קיפול + ZOH", "4 – anti-alias + ZOH"], ["5 – נגד קיפול + ZOH + שחזור", "5 – anti-alias + ZOH + rebuild"]] },
    ],

    report: {
      lead: "דוח מסודר: מי שלא היה במעבדה צריך להבין ממנו מה עשיתם, מה ראיתם ומה זה אומר – ולהיות מסוגל לחזור על הניסוי. קובץ PDF אחד במודל.",
      lead_en: "An organized report: someone who was not in the lab must understand what you did, what you saw and what it means – and be able to repeat the experiment. One PDF on Moodle.",
      sections: [
        ["עמוד שער", "שם הקורס ומספרו (130661), מעבדה 6 – דגימה, שמות ומספרי ת״ז, מספר קבוצה ותאריך.", "Title page", "Course name and number (130661), Lab 6 – Sampling, names and ID numbers, group number and date."],
        ["הכנה", "ההוכחה של משפט הדגימה ותשובות לשאלות ההכנה.", "Preparation", "The proof of the sampling theorem and the answers to the preparation questions."],
        ["מערך ושיטה", "איור המעגל (איור 4), וטבלה של <b>כל</b> הפרמטרים: \\(f_m\\), A, T, Fa, \\(f_s\\), רוחב פולס, סדר המסנן, \\(f_c\\) והגבר – כך שאפשר לחזור על הניסוי.", "Setup and method", "The circuit figure (Figure 4), and a table of <b>all</b> the parameters: \\(f_m\\), A, T, Fa, \\(f_s\\), pulse width, filter order, \\(f_c\\) and gain – so the experiment can be repeated."],
        ["תוצאות – חלק א׳", "איורים 1–5 עם כיתוב, טבלאות 1 ו-2, והתשובות לשאלות שמסומנות 'לדוח'.", "Results – Part A", "Figures 1–5 with captions, Tables 1 and 2, and the answers to the questions marked 'for the report'."],
        ["משימת הסיום", "איורים 6–8, טבלה 3, ותשובה מנומקת: מה כל רכיב (מסנן נגד קיפול, ZOH, מסנן שחזור) תורם, ואיזו מערכת אתם ממליצים לדיבור ולשיר.", "Final task", "Figures 6–8, Table 3, and a reasoned answer: what each part (anti-aliasing filter, ZOH, reconstruction filter) contributes, and which system you recommend for speech and for a song."],
        ["מסקנות", "3–5 נקודות קצרות.", "Conclusions", "3–5 short points."],
        ["מקורות", "בסגנון IEEE, למשל: [1] A. V. Oppenheim and R. W. Schafer, <i>Discrete-Time Signal Processing</i>, 3rd ed. Pearson, 2010.", "References", "IEEE style, for example: [1] A. V. Oppenheim and R. W. Schafer, <i>Discrete-Time Signal Processing</i>, 3rd ed. Pearson, 2010."],
      ],
      style: ["עד 8 עמודים.", "איור – כיתוב מתחת; טבלה – כותרת מעל.", "כל מספר עם יחידות (Hz, kHz, V).", "כותבים במילים שלכם; כל מקור עם הפניה."],
      style_en: ["Up to 8 pages.", "Figures – caption below; tables – title above.", "Every number with units (Hz, kHz, V).", "Write in your own words; cite every source."],
      submit: [
        ["ייצאו ל-PDF (ב-Word: File → Save As → PDF).", "Export to PDF (in Word: File → Save As → PDF)."],
        ["תנו לקובץ שם לפי התבנית:", "Name the file using this pattern:", "Lab6_<ID1>_<ID2>.pdf"],
        ["פתחו את ה-PDF ובדקו שהאיורים קריאים.", "Open the PDF and check that the figures are readable."],
        ["העלו למטלה במודל של הקורס, עד המועד שמופיע שם, וודאו שהסטטוס \"הוגש לציון\".", "Upload it to the assignment on the course Moodle by the deadline shown there, and check the status reads \"Submitted for grading\"."],
      ],
      check: [
        ["הוכחת משפט הדגימה", "Proof of the sampling theorem"],
        ["טבלת פרמטרים מלאה", "A complete parameter table"],
        ["8 איורים עם כיתוב ומספרים", "8 figures with captions and numbers"],
        ["טבלאות 1–3 מלאות, ניבוי מול מדידה", "Tables 1–3 complete, prediction versus measurement"],
        ["המלצה מנומקת במשימת הסיום", "A reasoned recommendation in the final task"],
        ["קובץ PDF בשם הנכון, הועלה למודל", "A PDF with the right name, uploaded to Moodle"],
      ],
    },

    files: [
      { file: "sampling_lab.m", d: "הניסוי כולו בקובץ אחד, ב-8 סעיפים: הגדרות, דגימה ב-⁦10 Hz⁩, קצבים נמוכים, שחזור, רוחב פולס, הקלטה, חמש הדרכים, ובונוס צ׳ירפ. לא צריך toolbox.", d_en: "The whole lab in one file, 8 sections: settings, sampling at 10 Hz, lower rates, reconstruction, pulse width, recording, the five ways, and a chirp bonus. No toolbox needed." },
      { file: "Lab6_Sampling_handout.pdf", d: "התדריך של מעבדה 6 להדפסה: רקע, הכנה, מהלך הניסוי, טבלאות למילוי והדוח.", d_en: "The Lab 6 handout to print (Hebrew): background, preparation, procedure, tables to fill in and the report." },
      { file: "song_sampling.m", d: "משימת הסיום עם שיר: שמים קובץ שיר בתיקייה, כותבים את שמו ולוחצים Run – שומעים ורואים את חמש הדרכים.", d_en: "The final task with a song: put a song file in the folder, write its name and press Run – hear and see the five ways." },
      { file: "simulink/Lab6_Sampling.slx", d: "מודל Simulink של איור 4: סינוס, ZOH, רכבת פולסים, מסנן 450 Hz לספקטרום, ו-LPF עם הגבר 1/fs לשחזור. פותחים ולוחצים Run; את fs ואת Pw משנים בחלון הפקודות.", d_en: "The Simulink model of Figure 4: sine, ZOH, pulse train, a 450 Hz filter for the spectrum, and an LPF with gain 1/fs for reconstruction. Open it and press Run; change fs and Pw in the Command Window." },
      { file: "simulink/build_Lab6_model.m", d: "הסקריפט שבונה את מודל ה-Simulink מחדש (למקרה שהקובץ לא נפתח בגרסת MATLAB שלכם).", d_en: "The script that rebuilds the Simulink model (in case the file does not open in your MATLAB version)." },
      { file: "sampling_lab6.pdf", d: "המצגת כ-PDF.", d_en: "The slides as a PDF." },
      { file: "sampling_lab6.pptx", d: "מצגת הרקע של מעבדה 6 (19 שקפים): משפט הדגימה וההוכחה, מהלך הניסוי ומשימת הסיום.", d_en: "The Lab 6 background slides (19 slides, Hebrew): the sampling theorem and its proof, the flow of the lab and the final task." },
      { file: "Lab_06_Sampling_HEB.pdf", d: "המדריך המקורי של מעבדה 6 – אותו ניסוי ב-Simulink, למי שרוצה לבנות את המעגל מבלוקים.", d_en: "The original Lab 6 guide (Hebrew) – the same experiment in Simulink, for anyone who wants to build the circuit from blocks." },
    ],
  },
  {
    id: "am",
    course: "comm-lab",
    num: 3,
    dir: "labs/lab03_am",
    amTables: true,
    title: "מעבדה 3 – אפנון AM ו-DSB-SC",
    title_en: "Lab 3 – AM and DSB-SC modulation",
    summary: "בונים משדר AM ממיקסר ומפצלים, רואים את האות במישור הזמן והתדר, משווים ל-DSB-SC ומפענחים את המידע במקלט סינכרוני.",
    summary_en: "Build an AM transmitter from a mixer and splitters, see the signal in time and frequency, compare it with DSB-SC and recover the message with a synchronous receiver.",
    time: "3 שעות", time_en: "3 hours",
    tags: ["am", "modulation", "scope"],
    goals: [
      "להכיר את מבנה האות המאופנן AM במישור הזמן ובמישור התדר.",
      "להבין את ההבדל בין AM לבין DSB-SC, ואיפה הולך ההספק.",
      "לבנות משדר AM פשוט ממיקסר ומפצלים.",
      "לבנות מקלט סינכרוני ולראות מה קורה כשהמתנד המקומי לא מסונכרן בפאזה או בתדר.",
    ],
    goals_en: [
      "Understand the AM signal in the time and frequency domains.",
      "Understand the difference between AM and DSB-SC, and where the power goes.",
      "Build a simple AM transmitter from a mixer and splitters.",
      "Build a synchronous receiver and see what happens when the local oscillator is off in phase or frequency.",
    ],
    equipment: ["אוסילוסקופ, 2 ערוצים לפחות", "נתח ספקטרום Keysight N9320", "מחולל אותות Keysight 33500 (2 יציאות)", "2 מיקסרים", "2 מפצלים (splitters)", "2 מסנני LPF", "כבלי BNC ומתאמים"],
    equipment_en: ["Oscilloscope, at least 2 channels", "Keysight N9320 spectrum analyzer", "Keysight 33500 signal generator (2 outputs)", "2 mixers", "2 power splitters", "2 low-pass filters", "BNC cables and adapters"],

    theory: [
      {
        h: "אפנון AM במישור הזמן", h_en: "AM in the time domain",
        fig: "am_time.png",
        body: String.raw`<p>אותות מידע כמו קול הם אותות <b>baseband</b> – רוחב הסרט שלהם נמוך, ואי אפשר לשדר אותם ביעילות דרך האוויר. לכן מעלים אותם לתדר גבוה (<b>passband</b>): לוקחים גל נושא בתדר \(f_c\) ומשנים אחת מהתכונות שלו לפי המידע. באפנון משרעת (AM) המשרעת של הגל הנושא עוקבת אחרי המתח הרגעי של המידע.</p>
<p>עבור מידע סינוסי בתדר \(f_m\) ובמשרעת \(A_m\):</p>
$$x_{AM}(t) = \big(A_c + A_m\cos 2\pi f_m t\big)\cos 2\pi f_c t = A_c\big[1 + k_a\cos 2\pi f_m t\big]\cos 2\pi f_c t$$
<p>\(k_a = A_m/A_c\) הוא <b>מקדם (עומק) האפנון</b>, בין 0 ל-1. הקו הכתום באיור הוא המעטפת – והיא בדיוק המידע. מהסקופ קל למדוד את המקסימום והמינימום של המעטפת, ומהם:</p>
$$k_a = \frac{V_{max}-V_{min}}{V_{max}+V_{min}},\qquad A_c = \frac{V_{max}+V_{min}}{2},\qquad A_m = \frac{V_{max}-V_{min}}{2}$$
<p class="note">יש ספרים שמגדירים \(x_{AM}=A_c[1+k_a m(t)]\cos 2\pi f_c t\) ואז עומק האפנון הוא \(k_a\max|m(t)|\). בשתי ההגדרות עומק האפנון הוא המקדם של \(\cos 2\pi f_m t\). במעבדה נשתמש בהגדרה הראשונה.</p>`,
        body_en: String.raw`<p>Message signals such as speech are <b>baseband</b> signals: their bandwidth is low and they cannot be radiated efficiently. We therefore shift them to a high frequency (<b>passband</b>): take a carrier at \(f_c\) and vary one of its properties with the message. In amplitude modulation (AM) the carrier amplitude follows the instantaneous message voltage.</p>
<p>For a sinusoidal message at \(f_m\) with amplitude \(A_m\):</p>
$$x_{AM}(t) = \big(A_c + A_m\cos 2\pi f_m t\big)\cos 2\pi f_c t = A_c\big[1 + k_a\cos 2\pi f_m t\big]\cos 2\pi f_c t$$
<p>\(k_a = A_m/A_c\) is the <b>modulation index (depth)</b>, between 0 and 1. The orange line in the figure is the envelope – and it is exactly the message. On the scope it is easy to read the envelope maximum and minimum, and from them:</p>
$$k_a = \frac{V_{max}-V_{min}}{V_{max}+V_{min}},\qquad A_c = \frac{V_{max}+V_{min}}{2},\qquad A_m = \frac{V_{max}-V_{min}}{2}$$
<p class="note">Some books define \(x_{AM}=A_c[1+k_a m(t)]\cos 2\pi f_c t\), so the depth is \(k_a\max|m(t)|\). In both cases the depth is the coefficient of \(\cos 2\pi f_m t\). This lab uses the first definition.</p>`,
      },
      {
        h: "אפנון AM במישור התדר", h_en: "AM in the frequency domain", sim: "am",
        fig: "am_spectrum.png",
        body: String.raw`<p>בעזרת הזהות \(\cos\alpha\cos\beta = \tfrac12[\cos(\alpha-\beta)+\cos(\alpha+\beta)]\):</p>
$$x_{AM}(t) = A_c\cos 2\pi f_c t + \frac{A_m}{2}\cos 2\pi (f_c-f_m)t + \frac{A_m}{2}\cos 2\pi (f_c+f_m)t$$
<ol><li><b>הגל הנושא</b> ב-\(f_c\) במשרעת \(A_c\) – לא מכיל מידע.</li>
<li><b>פס צד עליון (USB)</b> ב-\(f_c+f_m\) במשרעת \(A_m/2\) – מכיל את המידע.</li>
<li><b>פס צד תחתון (LSB)</b> ב-\(f_c-f_m\) במשרעת \(A_m/2\) – מכיל את המידע.</li></ol>
<p>רוחב הסרט הוא \(2f_m\) – כפול מרוחב הסרט של המידע. נתח ספקטרום מציג את הצד החיובי בלבד (התדרים השליליים "מקופלים" עליו), ולכן רואים בדיוק את שלושת הקווים האלה.</p>
<p><b>איפה ההספק?</b> הספק הגל הנושא \(A_c^2/2\), והספק שני פסי הצד יחד \(A_c^2k_a^2/4\). היעילות – החלק מההספק שנושא מידע:</p>
$$\eta = \frac{k_a^2}{2+k_a^2}\quad\Rightarrow\quad \eta \le 33\%\ \text{(at } k_a=1\text{)}$$`,
        body_en: String.raw`<p>Using \(\cos\alpha\cos\beta = \tfrac12[\cos(\alpha-\beta)+\cos(\alpha+\beta)]\):</p>
$$x_{AM}(t) = A_c\cos 2\pi f_c t + \frac{A_m}{2}\cos 2\pi (f_c-f_m)t + \frac{A_m}{2}\cos 2\pi (f_c+f_m)t$$
<ol><li>The <b>carrier</b> at \(f_c\) with amplitude \(A_c\) – carries no information.</li>
<li>The <b>upper sideband (USB)</b> at \(f_c+f_m\) with amplitude \(A_m/2\) – carries the message.</li>
<li>The <b>lower sideband (LSB)</b> at \(f_c-f_m\) with amplitude \(A_m/2\) – carries the message.</li></ol>
<p>The bandwidth is \(2f_m\) – twice the message bandwidth. A spectrum analyzer shows only positive frequencies (the negative ones are folded onto them), so you see exactly these three lines.</p>
<p><b>Where is the power?</b> The carrier power is \(A_c^2/2\) and both sidebands together carry \(A_c^2k_a^2/4\). The efficiency – the fraction of power that carries information – is:</p>
$$\eta = \frac{k_a^2}{2+k_a^2}\quad\Rightarrow\quad \eta \le 33\%\ \text{(at } k_a=1\text{)}$$`,
      },
      {
        h: "DSB-SC – בלי גל נושא", h_en: "DSB-SC – no carrier",
        fig: "am_vs_dsbsc.png",
        body: String.raw`<p>ב-DSB-SC (Double Sideband – Suppressed Carrier) משדרים רק את שני פסי הצד:</p>
$$x_{DSB}(t) = A_m\cos 2\pi f_m t\,\cos 2\pi f_c t$$
<p>ההבדל היחיד מ-AM הוא האיבר \(A_c\cos 2\pi f_c t\). כל ההספק הולך למידע (יעילות 100%), אבל המעטפת היא \(|m(t)|\) ולא \(m(t)\): בכל מעבר של המידע דרך אפס הפאזה של הגל הנושא מתהפכת. לכן גלאי מעטפת פשוט לא יעבוד, וצריך מקלט סינכרוני.</p>`,
        body_en: String.raw`<p>In DSB-SC (Double Sideband – Suppressed Carrier) only the two sidebands are transmitted:</p>
$$x_{DSB}(t) = A_m\cos 2\pi f_m t\,\cos 2\pi f_c t$$
<p>The only difference from AM is the term \(A_c\cos 2\pi f_c t\). All the power goes into the message (100% efficiency), but the envelope is \(|m(t)|\), not \(m(t)\): every time the message crosses zero the carrier phase flips. A simple envelope detector therefore fails, and a synchronous receiver is needed.</p>`,
      },
      {
        h: "המשדר", h_en: "The transmitter",
        fig: "tx.svg",
        body: String.raw`<p>לפי המשוואה של DSB-SC, המשדר הוא <b>מיקסר</b> (מכפל) שמכפיל את המידע \(m(t)\) בגל נושא שמייצר מתנד מקומי (LO). במוצא המיקסר מתקבל DSB-SC. כשמוסיפים לו את הגל הנושא עצמו (במחבר – במעבדה זה מפצל שעובד הפוך) מתקבל AM.</p>`,
        body_en: String.raw`<p>From the DSB-SC equation, the transmitter is a <b>mixer</b> (multiplier) that multiplies the message \(m(t)\) by a carrier from a local oscillator (LO). The mixer output is DSB-SC. Adding the carrier itself (with a combiner – in the lab, a splitter used in reverse) gives AM.</p>`,
      },
      {
        h: "המקלט הסינכרוני (קוהרנטי)", h_en: "The synchronous (coherent) receiver", sim: "rx",
        fig: "rx.svg",
        body: String.raw`<p>המקלט מכפיל את האות שהתקבל במתנד מקומי בתדר הגל הנושא, ואחר כך מסנן LPF משאיר רק את תדר ההפרש. עבור DSB-SC עם שגיאת פאזה \(\phi\):</p>
$$m(t)\cos(2\pi f_c t)\cdot\cos(2\pi f_c t+\phi) = \tfrac12 m(t)\cos\phi + \underbrace{\tfrac12 m(t)\cos(4\pi f_c t+\phi)}_{\text{removed by the LPF}}$$
<p>כלומר המידע יוצא מוכפל ב-\(\cos\phi\): ב-\(\phi=0\) מקסימום, וב-\(\phi=90^\circ\) – אפס. אם תדר המתנד שונה ב-\(\Delta f\), הפאזה גדלה עם הזמן \(\phi = 2\pi\Delta f\,t\), והמידע "נושם" בקצב \(\Delta f\):</p>
$$\hat m(t) = \tfrac12 m(t)\cos(2\pi\Delta f\, t)$$
<p>זו הסיבה שבמקלט אמיתי צריך לשחזר את הגל הנושא בדיוק (למשל עם PLL או לולאת Costas).</p>`,
        body_en: String.raw`<p>The receiver multiplies the incoming signal by a local oscillator at the carrier frequency, then a low-pass filter keeps only the difference frequency. For DSB-SC with a phase error \(\phi\):</p>
$$m(t)\cos(2\pi f_c t)\cdot\cos(2\pi f_c t+\phi) = \tfrac12 m(t)\cos\phi + \underbrace{\tfrac12 m(t)\cos(4\pi f_c t+\phi)}_{\text{removed by the LPF}}$$
<p>The message comes out multiplied by \(\cos\phi\): maximum at \(\phi=0\), zero at \(\phi=90^\circ\). If the LO is off by \(\Delta f\), the phase grows with time, \(\phi = 2\pi\Delta f\,t\), and the message "breathes" at \(\Delta f\):</p>
$$\hat m(t) = \tfrac12 m(t)\cos(2\pi\Delta f\, t)$$
<p>This is why a real receiver must recover the carrier exactly (for example with a PLL or a Costas loop).</p>`,
        fig2: "coherent.png",
      },
    ],

    /* הרכיבים: תמונה מהמעבדה (jpg) או הסמל שמופיע בסכמות (svg) */
    components: [
      { img: ["mixer.jpg", "mixer_ports.jpg"], name: "מיקסר (מערבל)", name_en: "Mixer", model: "Mini-Circuits ZAD-6+ · 3 kHz–100 MHz", parts: "1, 2, 4",
        role: "מכפיל שני אותות: במוצא מתקבלים תדרי הסכום וההפרש \\(f_L \\pm f_R\\). זה הלב של המשדר (חלק 1) ושל המקלט (חלק 4).",
        role_en: "Multiplies two signals: the output holds the sum and difference frequencies \\(f_L \\pm f_R\\). It is the heart of the transmitter (Part 1) and of the receiver (Part 4).",
        ports: [["L", "הגל הנושא / המתנד המקומי (LO)", "carrier / local oscillator (LO)"], ["R", "המידע (או האות שהתקבל, בחלק 4)", "the message (or the received signal, in Part 4)"], ["I", "המוצא", "output"]],
        tip: "מיקסר פסיבי (דיודות): המוצא חלש מהכניסה בכ-5 dB, והאות ב-L צריך להיות החזק מבין השניים. אל תחברו אות DC או אות גדול מ-1 Vpp.",
        tip_en: "A passive (diode) mixer: the output is about 5 dB weaker than the input, and the L signal should be the stronger of the two. Do not apply DC or signals larger than 1 Vpp." },
      { img: ["comp_splitter.svg"], name: "מפצל / מחבר הספק", name_en: "Power splitter / combiner", model: "2-way, 0°", parts: "2",
        role: "מחלק אות אחד לשניים (<bdi dir='ltr'>S → 1, 2</bdi>). בכיוון ההפוך הוא מחבר שני אותות לאחד (<bdi dir='ltr'>1, 2 → S</bdi>) – כך מוסיפים את הגל הנושא ל-DSB-SC ומקבלים AM.",
        role_en: "Divides one signal into two (S → 1, 2). Used in reverse it combines two signals into one (1, 2 → S) – this is how the carrier is added to DSB-SC to get AM.",
        ports: [["S", "הכניסה המשותפת (Sum)", "common port (Sum)"], ["1, 2", "היציאות", "the branches"]],
        tip: "כל מעבר דרך המפצל מחליש את האות בכ-3 dB (חצי הספק). לכן בחלק 2 הגל הנושא מוגדל ל-700 mVpp.",
        tip_en: "Every pass through the splitter costs about 3 dB (half the power). That is why the carrier is raised to 700 mVpp in Part 2." },
      { img: ["comp_lpf.svg"], name: "מסנן מעביר נמוכים (LPF)", name_en: "Low-pass filter (LPF)", model: "≈1.9 MHz", parts: "4",
        role: "מעביר תדרים נמוכים וחוסם גבוהים. במקלט הוא משאיר את המידע (1 kHz) ומסלק את הרכיב ב-\\(2f_c\\) = 20 MHz.",
        role_en: "Passes low frequencies and blocks high ones. In the receiver it keeps the message (1 kHz) and removes the \\(2f_c\\) = 20 MHz component.",
        ports: [["IN / OUT", "סימטרי – אפשר לחבר בכל כיוון", "symmetric – either way round"]],
        tip: "בדקו את תדר הקיטעון שכתוב על המסנן: הוא צריך להיות הרבה מעל תדר המידע והרבה מתחת ל-20 MHz.",
        tip_en: "Check the cutoff printed on the filter: it must be far above the message frequency and far below 20 MHz." },
      { img: ["tee.jpg"], name: "מחבר T (BNC)", name_en: "BNC T-connector", model: "BNC", parts: "1–4",
        role: "מפצל חיבור אחד לשניים בלי לנתק את המעגל – למשל כדי לראות את אותה נקודה בסקופ ובנתח הספקטרום בבת אחת, או למדוד את המתנד בנקודה 2.",
        role_en: "Splits one connection into two without breaking the circuit – for example to watch the same point on the scope and the spectrum analyzer at once, or to probe the LO at point 2.",
        ports: [], tip: "הסקופ (1 MΩ) כמעט לא מעמיס על המעגל. אל תחברו שני עומסים של 50 Ω על אותו T – המתח ירד בחצי.",
        tip_en: "The scope (1 MΩ) barely loads the circuit. Do not hang two 50 Ω loads on one T – the voltage drops by half." },
      { img: ["comp_gen.svg"], name: "מחולל אותות", name_en: "Signal generator", model: "Keysight 33500", parts: "1–4",
        role: "שתי יציאות עצמאיות: אחת למידע ואחת לגל הנושא (או המשדר והמתנד המקומי בחלק 4), ואפנון AM פנימי לחלק 3.",
        role_en: "Two independent outputs: one for the message and one for the carrier (or the transmitter and the local oscillator in Part 4), plus internal AM modulation for Part 3.",
        ports: [["Output 1, 2", "BNC, 50 Ω", "BNC, 50 Ω"]],
        tip: "המחולל מניח עומס של 50 Ω. בסקופ (1 MΩ) תראו מתח כפול מהמוצג במחולל – זה לא תקלה. אם צריך, קבעו Output Load → High Z.",
        tip_en: "The generator assumes a 50 Ω load. On the scope (1 MΩ) you will see twice the voltage shown on the generator – that is not a fault. If needed, set Output Load → High Z." },
      { img: ["comp_scope.svg"], name: "אוסילוסקופ", name_en: "Oscilloscope", model: "2–4 ch", parts: "1–4",
        role: "מתח כפונקציה של זמן: מעטפת, עומק אפנון, ומדידת המידע המשוחזר במוצא המקלט.",
        role_en: "Voltage versus time: the envelope, the modulation depth, and the recovered message at the receiver output.",
        ports: [["CH1, CH2", "BNC, 1 MΩ", "BNC, 1 MΩ"]],
        tip: "ל-Math → FFT יש גם ספקטרום – שימושי לתדרים נמוכים מ-9 kHz, שנתח הספקטרום לא מגיע אליהם.",
        tip_en: "Math → FFT gives a spectrum too – useful below 9 kHz, where the spectrum analyzer does not reach." },
      { img: ["comp_sa.svg"], name: "נתח ספקטרום", name_en: "Spectrum analyzer", model: "Keysight N9320 · 9 kHz–3 GHz", parts: "1–4",
        role: "עוצמה כפונקציה של תדר: רואים את הגל הנושא ואת פסי הצד כקווים נפרדים ומודדים את גובהם.",
        role_en: "Power versus frequency: the carrier and the sidebands appear as separate lines whose heights you can measure.",
        ports: [["RF IN", "N, 50 Ω – צריך מתאם BNC ל-N", "N-type, 50 Ω – needs a BNC-to-N adapter"]],
        tip: "לעולם לא מתח DC בכניסה. השאירו Attenuation → Auto, ובדקו את הרמה בסקופ לפני שמחברים אות לא מוכר.",
        tip_en: "Never put DC on the input. Keep Attenuation → Auto, and check the level on the scope before connecting an unknown signal." },
    ],

    instruments: [
      { h: "לפני שמתחילים", h_en: "Before you start",
        body: "בדקו את כבלי ה-BNC: הרבה תקלות במעבדה הן מגע רופף. הכניסו אות ידוע מהמחולל ובדקו שהסקופ מציג אותו נכון, ונענעו בעדינות את הכבלים כדי לוודא שהתמונה יציבה.",
        body_en: "Check the BNC cables: many lab problems are loose contacts. Feed a known signal from the generator, check that the scope shows it correctly, and gently wiggle the cables to make sure the picture is stable." },
      { h: "אוסילוסקופ", h_en: "Oscilloscope",
        body: "מציג מתח כפונקציה של זמן. Auto-Setup נותן נקודת התחלה טובה; אחר כך כוונו בסיס זמן (time/div) כך שיראו 2–3 מחזורים של המעטפת, ו-Trigger על הערוץ הנכון. כדי לקרוא ערכים עצרו (Run/Stop) והשתמשו ב-Cursors. לדוח: Save → Image (PNG), ולניתוח ב-MATLAB: Save → Waveform Data (CSV).",
        body_en: "Shows voltage versus time. Auto-Setup is a good starting point; then set the time base so that 2–3 envelope periods are visible and trigger on the right channel. To read values, stop the acquisition (Run/Stop) and use the cursors. For the report: Save → Image (PNG); for MATLAB analysis: Save → Waveform Data (CSV)." },
      { h: "נתח ספקטרום", h_en: "Spectrum analyzer",
        body: "מציג עוצמה כפונקציה של תדר. קבעו Center Frequency על הגל הנושא ו-Span שיכלול את פסי הצד. Peak Search ו-Markers נותנים תדר ועוצמה מדויקים. RBW קטן מפריד בין קווים קרובים אבל מאט את הסריקה. ברירת המחדל היא dBm; למדידת מתחים העבירו את ציר ה-Y ל-Volts.",
        body_en: "Shows power versus frequency. Set the Center Frequency to the carrier and a Span that includes the sidebands. Peak Search and Markers give accurate frequency and level. A small RBW separates close lines but slows the sweep. The default unit is dBm; to measure voltages switch the Y axis to Volts." },
      { h: "מחולל האותות", h_en: "Signal generator",
        body: "לכל יציאה תפריט משלה (Channel 1 / Channel 2): צורת גל, תדר, משרעת ופאזה. האפנון הפנימי נמצא ב-Modulate. לפני שמשנים פאזה בין היציאות, ודאו ששתיהן באותו תדר ולחצו Sync / Align Phase, כדי שהפאזה תימדד מנקודת התחלה משותפת.",
        body_en: "Each output has its own menu (Channel 1 / Channel 2): waveform, frequency, amplitude and phase. The internal modulation is under Modulate. Before changing the phase between the outputs, make sure both are at the same frequency and press Sync / Align Phase, so the phase is measured from a common start." },
    ],

    prep: [
      { q: "באיור הבא אות AM כפי שהוא נראה בסקופ. קבעו:", q_en: "The figure shows an AM signal as seen on a scope. Find:",
        fig: "prep1_scope.png",
        items: ["מהי המשרעת של הגל הנושא \\(A_c\\)?", "מהי המשרעת של המידע \\(A_m\\)?", "מהו התדר של המידע \\(f_m\\)? ומה תדר הגל הנושא?", "מהו מקדם האפנון באחוזים?"],
        items_en: ["What is the carrier amplitude \\(A_c\\)?", "What is the message amplitude \\(A_m\\)?", "What is the message frequency \\(f_m\\)? And the carrier frequency?", "What is the modulation depth in percent?"] },
      { q: "נתון אות AM: גל נושא בתדר 1 MHz ובמשרעת 400 mVpp, עומק אפנון 50%, תדר מידע 20 kHz. שרטטו את הספקטרום (תדרים ומשרעות של כל הקווים).",
        q_en: "An AM signal has a 1 MHz carrier at 400 mVpp, 50% depth and a 20 kHz message. Sketch its spectrum (frequency and amplitude of every line).",
        items: [], items_en: [] },
    ],

    parts: [
      {
        title: "חלק 1 – אות DSB-SC עם מיקסר", title_en: "Part 1 – DSB-SC with a mixer",
        goal: "מכפילים את המידע בגל הנושא במיקסר ומקבלים DSB-SC.", goal_en: "Multiply the message by the carrier in a mixer to get DSB-SC.",
        diagram: "setup1.svg",
        steps: [
          { do: "כוונו את המחולל:", do_en: "Set up the generator:",
            set: [["Output 1", "Sine · 100 kHz · 200 mVpp (מידע)", "Sine · 100 kHz · 200 mVpp (message)"], ["Output 2", "Sine · 10 MHz · 350 mVpp (גל נושא)", "Sine · 10 MHz · 350 mVpp (carrier)"]] },
          { do: "חברו את Output 1 לכניסה R של המיקסר ואת Output 2 לכניסה L, כמו בסכמה. את המוצא I חברו לנתח הספקטרום.", do_en: "Connect Output 1 to the mixer R port and Output 2 to the L port, as in the diagram. Connect the I port to the spectrum analyzer.",
            set: [["Spectrum", "Frequency → Center 10 MHz · Span 500 kHz", "Frequency → Center 10 MHz · Span 500 kHz"]] },
          { do: "לחצו Peak Search והזיזו את ה-Marker בין הקווים.", do_en: "Press Peak Search and move the marker between the lines.",
            q: ["אילו תדרים מופיעים על המסך ובאיזו עוצמה?"], q_en: ["Which frequencies appear on the screen, and at what level?"], fig: [1] },
          { do: "הסבירו את התוצאה.", do_en: "Explain the result.",
            q: ["למה רואים דווקא את התדרים האלה? השתמשו בזהות למכפלת קוסינוסים.", "האם רואים קו ב-10 MHz? אם כן – מאיפה הוא מגיע?"], q_en: ["Why exactly these frequencies? Use the product-of-cosines identity.", "Is there a line at 10 MHz? If so, where does it come from?"],
            hint: "מיקסר אמיתי אינו מכפל מושלם: חלק מאות ה-LO 'דולף' למוצא (LO leakage), ולכן יופיע קו קטן בתדר הגל הנושא. כמה dB הוא נמוך מפסי הצד?", hint_en: "A real mixer is not a perfect multiplier: some LO signal leaks to the output, so a small line appears at the carrier frequency. How many dB below the sidebands is it?" },
          { do: "העבירו את המוצא I לסקופ ועצרו את התצוגה (Run/Stop).", do_en: "Move the I output to the scope and stop the acquisition (Run/Stop).",
            q: ["מהו תדר המעטפת? (קראו מהמשבצות ומבסיס הזמן)", "מהו תדר הגל הנושא?", "האם זה מתאים לציפייה? שימו לב למה שקורה למעטפת כשהמידע עובר דרך אפס."], q_en: ["What is the envelope frequency? (read it from the divisions and the time base)", "What is the carrier frequency?", "Does it match what you expected? Look at what happens to the envelope when the message crosses zero."],
            set: [["Scope", "Time 2 µs/div · Trigger CH1 · Run/Stop", "Time 2 µs/div · Trigger CH1 · Run/Stop"]], fig: [2],
            hint: "מעטפת של DSB-SC היא \\(|m(t)|\\): היא חוזרת על עצמה פעמיים בכל מחזור של המידע. אל תתבלבלו – תדר המידע הוא 100 kHz גם אם 'נראה' 200 kHz.", hint_en: "The DSB-SC envelope is \\(|m(t)|\\): it repeats twice per message period. Don't be fooled – the message is 100 kHz even if it 'looks like' 200 kHz." },
        ],
      },
      {
        title: "חלק 2 – אות AM: מוסיפים את הגל הנושא", title_en: "Part 2 – AM: adding the carrier",
        goal: "מוסיפים למוצא המיקסר את הגל הנושא בעזרת מפצלים, ומקבלים AM.", goal_en: "Add the carrier to the mixer output with splitters to get AM.",
        diagram: "setup2.svg",
        steps: [
          { do: "חברו את המעגל לפי הסכמה. מפצל 1 מחלק את הגל הנושא: חלק אחד למיקסר וחלק אחד ישירות למפצל 2, שמחבר אותו עם מוצא המיקסר. שימו לב: הגל הנושא עכשיו 700 mVpp, כי המפצל מחלק את ההספק.", do_en: "Wire the circuit as in the diagram. Splitter 1 divides the carrier: one branch to the mixer and one straight to splitter 2, which combines it with the mixer output. Note: the carrier is now 700 mVpp because the splitter divides the power.",
            set: [["Output 1", "Sine · 100 kHz · 200 mVpp", "Sine · 100 kHz · 200 mVpp"], ["Output 2", "Sine · 10 MHz · 700 mVpp", "Sine · 10 MHz · 700 mVpp"]] },
          { do: "חברו את מוצא המשדר (S של מפצל 2) לסקופ.", do_en: "Connect the transmitter output (S of splitter 2) to the scope.",
            q: ["מה ההבדל בין האות שקיבלתם כאן לבין DSB-SC מחלק 1?", "מדדו \\(V_{max}\\) ו-\\(V_{min}\\) וחשבו את עומק האפנון."], q_en: ["How does this signal differ from the DSB-SC of Part 1?", "Measure \\(V_{max}\\) and \\(V_{min}\\) and compute the modulation depth."],
            set: [["Scope", "Cursors → Y1 = Vmax · Y2 = Vmin", "Cursors → Y1 = Vmax · Y2 = Vmin"]], fig: [3] },
          { do: "העבירו את המוצא לנתח הספקטרום.", do_en: "Move the output to the spectrum analyzer.",
            q: ["אילו תדרים רואים? השוו לחלק 1.", "מה המרחק בין הקווים?", "מופיעים גם קווים לא צפויים – ציינו אותם ונסו להסביר (אי-לינאריות של המיקסר, הרמוניות)."], q_en: ["Which frequencies do you see? Compare with Part 1.", "What is the spacing between the lines?", "Some unexpected lines also appear – list them and try to explain them (mixer nonlinearity, harmonics)."],
            fig: [4] },
        ],
      },
      {
        title: "חלק 3 – AM מהמחולל: עומק אפנון והספק", title_en: "Part 3 – AM from the generator: depth and power",
        goal: "מייצרים AM עם האפנון הפנימי של המחולל (בלי מיקסר), משנים את עומק האפנון ומודדים איך מתחלק ההספק.", goal_en: "Generate AM with the generator's internal modulation (no mixer), vary the depth and measure how the power is split.",
        steps: [
          { do: "הכינו את נתח הספקטרום למדידת מתחים גבוהים:", do_en: "Prepare the spectrum analyzer for higher voltages:",
            set: [["Spectrum", "Amplitude → Attenuation → Auto", "Amplitude → Attenuation → Auto"], ["Spectrum", "Amplitude → Reference Level → 2 V", "Amplitude → Reference Level → 2 V"]] },
          { do: "השתמשו ביציאה אחת בלבד וחברו אותה לסקופ. עצרו את התצוגה.", do_en: "Use a single output and connect it to the scope. Stop the acquisition.",
            set: [["Output 1", "Sine · 10 MHz · 1 Vrms", "Sine · 10 MHz · 1 Vrms"], ["Modulate", "On · Type AM · Depth 50% · AM Freq 100 kHz", "On · Type AM · Depth 50% · AM Freq 100 kHz"]] },
          { do: "שנו את עומק האפנון ל-30%, 70% ו-100%. בכל פעם הריצו ועצרו את הסקופ.", do_en: "Change the depth to 30%, 70% and 100%. Each time, run and stop the scope.",
            q: ["מה קורה לאות כשהעומק גדל? מה קורה ב-100%?", "מדדו בכל מקרה \\(V_{max}, V_{min}\\) ובדקו שהנוסחה לעומק האפנון נותנת את הערך שקבעתם."], q_en: ["What happens to the signal as the depth increases? What happens at 100%?", "For each case measure \\(V_{max}, V_{min}\\) and check that the depth formula gives the value you set."],
            fig: [5], sim: true },
          { do: "כבו את Modulate וחברו את המחולל לנתח הספקטרום. העבירו את ציר Y ל-Volts.", do_en: "Turn Modulate off and connect the generator to the spectrum analyzer. Switch the Y axis to Volts.",
            q: ["כמה מתח נותן המחולל? (זה הגל הנושא בלבד)"], q_en: ["What voltage does the generator give? (carrier only)"] },
          { do: "הדליקו את Modulate בעומק 100%.", do_en: "Turn Modulate on at 100% depth.",
            fig: [7],
            q: ["אילו תדרים רואים?", "מדדו את המתח של שלושת הקווים. מה סכומם? השוו לסעיף הקודם.", "כמה מתח יש בסך הכול, וכמה ממנו במידע (פסי הצד)?"], q_en: ["Which frequencies do you see?", "Measure the voltage of the three lines. What is their sum? Compare with the previous step.", "How much voltage is there in total, and how much of it is in the message (sidebands)?"], table: true },
          { do: "חזרו על המדידה בעומק 30%, 50% ו-70%, ומלאו את הטבלה.", do_en: "Repeat the measurement at 30%, 50% and 70% depth and fill in the table.",
            q: ["מה המסקנה? השוו ליעילות התאורטית \\(\\eta = k_a^2/(2+k_a^2)\\) – שימו לב שהיא מחושבת מהספקים, לא ממתחים."], q_en: ["What do you conclude? Compare with the theoretical efficiency \\(\\eta = k_a^2/(2+k_a^2)\\) – note that it is a power ratio, not a voltage ratio."], table: true, fig: [6] },
          { do: "עברו ל-DSB-SC: More → DSSC On, והחזירו את העומק ל-100%.", do_en: "Switch to DSB-SC: More → DSSC On, and set the depth back to 100%.",
            q: ["מה רואים בספקטרום? כמה מתח יש עכשיו במידע?"], q_en: ["What do you see on the spectrum? How much voltage is in the message now?"], fig: [7] },
          { do: "סכמו את ההשוואה בין שתי השיטות.", do_en: "Summarize the comparison between the two methods.",
            q: ["איזו שיטת אפנון יעילה יותר מבחינת ניצול ההספק? נמקו.", "אם כך, למה משתמשים גם בשיטה הפחות יעילה? (רמז: מה צריך המקלט?)"], q_en: ["Which method uses power more efficiently? Explain.", "Then why is the less efficient method used at all? (Hint: what does the receiver need?)"] },
        ],
      },
      {
        title: "חלק 4 – המקלט הסינכרוני", title_en: "Part 4 – The synchronous receiver",
        goal: "מכפילים את אות ה-AM במתנד מקומי ומסננים – ורואים איך פאזה ותדר של המתנד משפיעים על המידע.", goal_en: "Multiply the AM signal by a local oscillator and filter it – and see how the LO phase and frequency affect the message.",
        diagram: "setup4.svg",
        steps: [
          { do: "חברו את המערכת לפי הסכמה. Output 1 משמש כמשדר (אות AM) ו-Output 2 כמתנד המקומי של המקלט. אנחנו משדרים מידע של 1 kHz על גל נושא של 10 MHz.", do_en: "Wire the system as in the diagram. Output 1 is the transmitter (AM signal) and Output 2 is the receiver's local oscillator. We send a 1 kHz message on a 10 MHz carrier.",
            set: [["Output 1", "10 MHz · 200 mVpp · Modulate On · AM · Depth 50% · AM Freq 1 kHz", "10 MHz · 200 mVpp · Modulate On · AM · Depth 50% · AM Freq 1 kHz"], ["Output 2", "Sine · 10 MHz · 350 mVpp", "Sine · 10 MHz · 350 mVpp"]] },
          { do: "בעזרת נתח הספקטרום מדדו את התדרים בכל אחת מ-4 הנקודות המסומנות בסכמה.", do_en: "Use the spectrum analyzer to measure the frequencies at each of the 4 marked points.",
            set: [["Points 1–2", "Center 10 MHz · Span 20 kHz", "Center 10 MHz · Span 20 kHz"], ["Point 3", "Start 9 kHz · Stop 25 MHz", "Start 9 kHz · Stop 25 MHz"]],
            q: ["אילו תדרים יש בנקודות 1, 2 ו-3? הסבירו כל אחד מהם.", "מה צפוי בנקודה 4, ולמה מודדים אותה בסקופ?"], q_en: ["Which frequencies are present at points 1, 2 and 3? Explain each one.", "What do you expect at point 4, and why is it measured with the scope?"], fig: [8],
            hint: "בנקודה 3 מצפים לרכיבים סביב 0 (המידע) וסביב 20 MHz. נתח הספקטרום מתחיל ב-9 kHz, ולכן את המידע ב-1 kHz (נקודה 4) מודדים בסקופ – או ב-FFT של הסקופ (Math → FFT).", hint_en: "At point 3 expect components near 0 (the message) and near 20 MHz. The spectrum analyzer starts at 9 kHz, so the 1 kHz message (point 4) is measured on the scope – or with the scope's FFT (Math → FFT)." },
          { do: "חברו את מוצא המקלט (נקודה 4) לסקופ.", do_en: "Connect the receiver output (point 4) to the scope.",
            set: [["Scope", "Time 500 µs/div · Measure → Frequency, Pk-Pk", "Time 500 µs/div · Measure → Frequency, Pk-Pk"]],
            q: ["מה רואים? האם שחזרנו את המידע? מה התדר והמשרעת שלו?"], q_en: ["What do you see? Did we recover the message? What are its frequency and amplitude?"], fig: [9] },
          { do: "שנו את הפאזה של Output 2. קודם מצאו את הפאזה שבה המידע במשרעת מקסימלית והגדירו אותה כ-0° (הפאזה שמוצגת במחולל אינה הפאזה האמיתית בין האותות). משם הזיזו ל-30°, 60° ו-90°.", do_en: "Change the phase of Output 2. First find the phase at which the message amplitude is largest and call it 0° (the phase shown on the generator is not the true phase between the signals). From there, move to 30°, 60° and 90°.",
            q: ["מה קורה למידע בכל אחד מהפרשי הפאזה?", "הסבירו מתמטית: הראו שהמשרעת פרופורציונית ל-\\(\\cos\\phi\\) והשוו למדידה."], q_en: ["What happens to the message at each phase difference?", "Explain mathematically: show that the amplitude is proportional to \\(\\cos\\phi\\) and compare with your measurement."],
            fig: [10], table2: true, sim: "rx" },
          { do: "החזירו את הפאזה ל-0° ושנו את התדר של Output 2 ל-10.000002 MHz. בסקופ ספרו כמה פעמים בשנייה המידע נעלם.", do_en: "Set the phase back to 0° and change the Output 2 frequency to 10.000002 MHz. On the scope, count how many times per second the message vanishes.",
            set: [["Scope", "Time 100 ms/div · Roll mode", "Time 100 ms/div · Roll mode"]], fig: [11],
            q: ["מה קורה עכשיו למידע? באיזה קצב?", "הסבירו מתמטית למה זה קורה."], q_en: ["What happens to the message now? At what rate?", "Explain mathematically why this happens."],
            hint: "הפרש התדרים הוא 2 Hz, ולכן הפאזה בין המשדר למקלט מסתובבת פעמיים בשנייה – והמידע מוכפל ב-\\(\\cos(2\\pi\\cdot 2\\cdot t)\\). למכפלה הזו 4 נקודות אפס בשנייה.", hint_en: "The frequency difference is 2 Hz, so the phase between transmitter and receiver rotates twice per second – and the message is multiplied by \\(\\cos(2\\pi\\cdot 2\\cdot t)\\), which has 4 nulls per second." },
          { do: "סכמו.", do_en: "Conclude.",
            q: ["מה המסקנה לגבי תכנון מקלט סינכרוני? איך מקלט אמיתי פותר את הבעיה?"], q_en: ["What do you conclude about designing a synchronous receiver? How does a real receiver solve the problem?"] },
        ],
      },
    ],

    /* האיורים שמגישים: מספר, חלק, מה רואים, הגדרות, ומה בודקים מול התאוריה */
    figRules: [
      "כל איור ממוספר ועם כיתוב: מה רואים ובאילו הגדרות (Span, RBW, time/div, V/div).",
      "צילומי מסך נשמרים מהמכשיר (Save → Image), לא מצולמים בטלפון.",
      "כשמשווים כמה מצבים – אותו קנה מידה בכל התמונות.",
      "בגרפים מ-MATLAB: כותרת, צירים עם יחידות, מקרא ורשת. מדידות כנקודות, תאוריה כקו.",
      "ליד כל איור: משפט אחד שמשווה לתאוריה, עם מספרים.",
    ],
    figRules_en: [
      "Every figure is numbered and has a caption: what it shows and the settings (Span, RBW, time/div, V/div).",
      "Screenshots are saved from the instrument (Save → Image), not photographed with a phone.",
      "When comparing several cases – use the same scale in every image.",
      "MATLAB graphs: title, axes with units, legend and grid. Measurements as markers, theory as a line.",
      "Next to every figure: one sentence that compares it with theory, with numbers.",
    ],
    figures: [
      { n: 1, part: 1, kind: "spec", t: "ספקטרום DSB-SC במוצא המיקסר", t_en: "DSB-SC spectrum at the mixer output",
        set: "Center 10 MHz · Span 500 kHz", show: "Markers על 9.9 MHz ו-10.1 MHz עם הרמה ב-dBm, וגם על הקו ב-10 MHz (דליפת LO).", show_en: "Markers on 9.9 MHz and 10.1 MHz with their level in dBm, and on the 10 MHz line (LO leakage).",
        check: "שני קווים שווים ב-\\(f_c \\pm f_m\\). בכמה dB נמוכה דליפת ה-LO מפסי הצד?", check_en: "Two equal lines at \\(f_c \\pm f_m\\). How many dB below the sidebands is the LO leakage?" },
      { n: 2, part: 1, kind: "scope", t: "DSB-SC בסקופ", t_en: "DSB-SC on the scope",
        set: "2 µs/div", show: "2 מחזורים של המידע. סמנו נקודה שבה המעטפת נוגעת באפס.", show_en: "Two message periods. Mark a point where the envelope touches zero.",
        check: "המעטפת היא \\(|m(t)|\\) וחוזרת כל 5 µs, אבל תדר המידע הוא 100 kHz.", check_en: "The envelope is \\(|m(t)|\\) and repeats every 5 µs, but the message is 100 kHz." },
      { n: 3, part: 2, kind: "scope", t: "AM מהמשדר שבניתם", t_en: "AM from the transmitter you built",
        set: "2 µs/div · Cursors", show: "Cursors על \\(V_{max}\\) ו-\\(V_{min}\\) של המעטפת, עם הערכים בכיתוב.", show_en: "Cursors on the envelope \\(V_{max}\\) and \\(V_{min}\\), with the values in the caption.",
        check: "עומק האפנון \\(k_a\\) מהנוסחה.", check_en: "The depth \\(k_a\\) from the formula." },
      { n: 4, part: 2, kind: "spec", t: "ספקטרום ה-AM מהמשדר שבניתם", t_en: "Spectrum of the AM from your transmitter",
        set: "Center 10 MHz · Span 500 kHz", show: "Markers על שלושת הקווים. סמנו בחץ קווים לא צפויים.", show_en: "Markers on the three lines. Point out any unexpected lines with an arrow.",
        check: "היחס בין פס צד לגל הנושא צריך להיות \\(20\\log_{10}(k_a/2)\\) dB. האם זה מתאים ל-\\(k_a\\) מאיור 3?", check_en: "The sideband-to-carrier ratio should be \\(20\\log_{10}(k_a/2)\\) dB. Does it match \\(k_a\\) from Figure 3?" },
      { n: 5, part: 3, kind: "scope", t: "עומק אפנון 30%, 50%, 70%, 100% – לוח 2×2", t_en: "Depth 30%, 50%, 70%, 100% – a 2×2 panel",
        set: "אותו V/div ו-time/div בכל הארבעה", set_en: "Same V/div and time/div in all four", show: "בכל תמונה: \\(V_{max}\\), \\(V_{min}\\) והעומק שחישבתם.", show_en: "In each image: \\(V_{max}\\), \\(V_{min}\\) and the depth you computed.",
        check: "העומק המחושב מול העומק שהוגדר במחולל. מה קורה למעטפת ב-100%?", check_en: "Computed depth versus the depth set on the generator. What happens to the envelope at 100%?" },
      { n: 6, part: 3, kind: "graph", t: "גרף: חלק ההספק בפסי הצד מול עומק האפנון", t_en: "Graph: power fraction in the sidebands versus depth",
        set: "lab03_report_plots.m", show: "4 נקודות מדידה מטבלה 1, ועקומת התאוריה \\(\\eta = k_a^2/(2+k_a^2)\\) מ-0 עד 100%.", show_en: "4 measured points from Table 1, and the theory curve \\(\\eta = k_a^2/(2+k_a^2)\\) from 0 to 100%.",
        check: "המקסימום 33% ב-100%. מה השגיאה היחסית בכל נקודה?", check_en: "Maximum 33% at 100%. What is the relative error at each point?" },
      { n: 7, part: 3, kind: "spec", t: "AM מול DSB-SC בנתח הספקטרום, זה לצד זה", t_en: "AM versus DSB-SC on the analyzer, side by side",
        set: "Y axis: Volts · אותו Ref Level", set_en: "Y axis: Volts · same Ref Level", show: "AM בעומק 100%, ו-DSB-SC (DSSC On). Markers על כל הקווים.", show_en: "AM at 100% depth, and DSB-SC (DSSC On). Markers on every line.",
        check: "ב-DSB-SC הגל הנושא נעלם וכל המתח בפסי הצד.", check_en: "In DSB-SC the carrier disappears and all the voltage is in the sidebands." },
      { n: 8, part: 4, kind: "spec", t: "הספקטרום בנקודות 1–3 של המקלט", t_en: "The spectrum at receiver points 1–3",
        set: "1–2: Span 20 kHz · 3: 9 kHz–25 MHz", show: "שלוש תמונות. בנקודה 3 סמנו את הרכיב סביב 20 MHz.", show_en: "Three images. At point 3 mark the component around 20 MHz.",
        check: "בנקודה 3: \\(2f_c\\) ופסי הצד שלו, והמידע ליד 0 (מתחת לטווח של הנתח).", check_en: "At point 3: \\(2f_c\\) with its sidebands, and the message near 0 (below the analyzer's range)." },
      { n: 9, part: 4, kind: "scope", t: "המידע המשוחזר במוצא המקלט (נקודה 4)", t_en: "The recovered message at the receiver output (point 4)",
        set: "500 µs/div · Measure", show: "Measure של Frequency ו-Pk-Pk על המסך.", show_en: "Frequency and Pk-Pk measurements on the screen.",
        check: "תדר 1 kHz. מה המשרעת הצפויה לפי \\(\\tfrac12 m(t)\\cos\\phi\\) ואיבודי המיקסר?", check_en: "1 kHz. What amplitude do you expect from \\(\\tfrac12 m(t)\\cos\\phi\\) and the mixer loss?" },
      { n: 10, part: 4, kind: "graph", t: "גרף: משרעת המידע מול פאזת המתנד", t_en: "Graph: message amplitude versus LO phase",
        set: "lab03_report_plots.m", show: "4 נקודות מטבלה 2 (מנורמלות ל-0°) ועקומת \\(\\cos\\phi\\) מ-0° עד 90°. מצרפים גם 4 צילומי מסך בלוח אחד.", show_en: "4 points from Table 2 (normalized to 0°) and the \\(\\cos\\phi\\) curve from 0° to 90°. Attach the 4 screenshots as one panel too.",
        check: "ב-90° המידע כמעט נעלם. כמה רחוקה כל נקודה מ-\\(\\cos\\phi\\)?", check_en: "At 90° the message almost vanishes. How far is each point from \\(\\cos\\phi\\)?" },
      { n: 11, part: 4, kind: "scope", t: "המידע עם שגיאת תדר של 2 Hz", t_en: "The message with a 2 Hz frequency error",
        set: "100 ms/div · Roll", show: "שנייה אחת על המסך. סמנו את נקודות האפס של המעטפת.", show_en: "One second on the screen. Mark the envelope nulls.",
        check: "4 נקודות אפס בשנייה: המעטפת היא \\(|\\cos(2\\pi\\Delta f\\,t)|\\) עם \\(\\Delta f\\) = 2 Hz.", check_en: "4 nulls per second: the envelope is \\(|\\cos(2\\pi\\Delta f\\,t)|\\) with \\(\\Delta f\\) = 2 Hz." },
    ],

    /* כתיבת הדוח והגשה במודל */
    report: {
      lead: "הדוח הוא דוח מעבדה אקדמי: מי שלא היה במעבדה צריך להבין ממנו מה נבדק, איך נמדד, מה יצא ומה זה אומר. כותבים במילים שלכם, בעברית או באנגלית, ומגישים קובץ PDF אחד במודל של הקורס.",
      lead_en: "The report is an academic lab report: someone who was not in the lab must be able to understand what was tested, how it was measured, what came out and what it means. Write in your own words, in Hebrew or English, and submit a single PDF file on the course Moodle.",
      sections: [
        ["עמוד שער", "שם המוסד והמחלקה, שם הקורס ומספרו (130661), מספר המעבדה ושמה, שמות המגישים ומספרי ת״ז, מספר קבוצה, תאריך הביצוע ותאריך ההגשה, ושם המרצה.",
         "Title page", "Institution and department, course name and number (130661), lab number and title, names and ID numbers of the authors, group number, date of the lab and of submission, and the lecturer's name."],
        ["תקציר", "5–8 שורות: מה נבדק, באיזו שיטה, התוצאות העיקריות במספרים (למשל: חלק ההספק בפסי הצד ב-100% נמדד 32.0% מול 33.3% בתאוריה), ומסקנה אחת. כותבים אותו אחרון.",
         "Abstract", "5–8 lines: what was tested, how, the main results with numbers (for example: the sideband power share at 100% was measured as 32.0% versus 33.3% in theory), and one conclusion. Write it last."],
        ["מבוא ורקע תאורטי", "מטרות הניסוי, ורקע קצר במילים שלכם: אות AM במישור הזמן והתדר, DSB-SC, חלוקת ההספק והמקלט הסינכרוני. משוואות ממוספרות – (1), (2) – ומפנים אליהן בטקסט. לא מעתיקים את המדריך.",
         "Introduction and background", "The goals, and a short background in your own words: AM in time and frequency, DSB-SC, the power split and the synchronous receiver. Number the equations – (1), (2) – and refer to them in the text. Do not copy the guide."],
        ["מערך הניסוי ושיטת המדידה", "רשימת הציוד עם דגמים, סכמת חיבורים לכל חלק (אפשר להשתמש בסכמות מהמדריך עם הפניה), וההגדרות של המחולל, הסקופ ונתח הספקטרום.",
         "Setup and method", "The equipment with model numbers, a wiring diagram for each part (you may reuse the guide's diagrams with a reference), and the settings of the generator, scope and spectrum analyzer."],
        ["תוצאות", "לפי חלקים 1–4 בסדר: איורים 1–11 עם כיתוב, טבלאות 1–2, וגרפי MATLAB (איורים 6 ו-10). התשובות לשאלות שמסומנות 'לדוח' נכתבות ליד האיור המתאים. כל איור וטבלה מוזכרים בטקסט.",
         "Results", "Part by part, in order: Figures 1–11 with captions, Tables 1–2 and the MATLAB graphs (Figures 6 and 10). Answer the questions marked 'for the report' next to the relevant figure. Every figure and table is mentioned in the text."],
        ["דיון", "השוואה בין המדידה לתאוריה עם שגיאה יחסית באחוזים \\(\\varepsilon = |x_{meas}-x_{th}|/x_{th}\\cdot 100\\%\\). הסבירו את מקורות השגיאה: דליפת LO, אי-לינאריות של המיקסר, איבודי המפצלים, עומסים, דיוק הקריאה. מה הפתיע אתכם?",
         "Discussion", "Compare measurement with theory, with the relative error in percent \\(\\varepsilon = |x_{meas}-x_{th}|/x_{th}\\cdot 100\\%\\). Explain the error sources: LO leakage, mixer nonlinearity, splitter loss, loading, reading accuracy. What surprised you?"],
        ["מסקנות", "4–6 נקודות קצרות שעונות על מטרות הניסוי: AM מול DSB-SC, יעילות ההספק, והדרישות ממקלט סינכרוני.",
         "Conclusions", "4–6 short points that answer the lab goals: AM versus DSB-SC, power efficiency, and the requirements of a synchronous receiver."],
        ["מקורות", "רשימה ממוספרת בסגנון IEEE, והפניות בטקסט בסוגריים מרובעים [1]. למשל: [1] S. Haykin and M. Moher, <i>Introduction to Analog and Digital Communications</i>, 2nd ed. Wiley, 2007. ‏[2] Mini-Circuits, ZAD-6+ mixer datasheet.",
         "References", "A numbered list in IEEE style, cited in the text in square brackets [1]. For example: [1] S. Haykin and M. Moher, <i>Introduction to Analog and Digital Communications</i>, 2nd ed. Wiley, 2007. [2] Mini-Circuits, ZAD-6+ mixer datasheet."],
        ["נספחים", "קוד MATLAB שכתבתם או שיניתם, קובצי הנתונים (CSV) וחישובים ארוכים. לא חלק ממגבלת העמודים.",
         "Appendices", "MATLAB code you wrote or changed, the data files (CSV) and long calculations. Not counted in the page limit."],
      ],
      style: [
        "עד 12 עמודים בלי הנספחים. גופן 12, ריווח 1.5, שוליים 2.5 ס״מ, מספרי עמודים.",
        "איור – כיתוב מתחת לאיור (\"איור 3: אות AM בסקופ, 2 µs/div\"). טבלה – כותרת מעל הטבלה.",
        "כל מספר עם יחידות SI ובדיוק סביר (2–3 ספרות משמעותיות).",
        "משוואות בעורך משוואות (Word או LaTeX), לא צילום של כתב יד.",
        "כותבים בזמן עבר על מה שנעשה, ובזמן הווה על התאוריה.",
        "כל מה שלקוח ממקור – עם הפניה. דוחות של קבוצות אחרות אינם מקור.",
      ],
      style_en: [
        "Up to 12 pages without the appendices. 12 pt font, 1.5 line spacing, 2.5 cm margins, page numbers.",
        "Figures – caption below the figure (\"Figure 3: AM signal on the scope, 2 µs/div\"). Tables – title above the table.",
        "Every number with SI units and sensible precision (2–3 significant digits).",
        "Equations with an equation editor (Word or LaTeX), not a photo of handwriting.",
        "Use the past tense for what you did and the present tense for theory.",
        "Anything taken from a source needs a citation. Other groups' reports are not a source.",
      ],
      submit: [
        ["ייצאו את הדוח ל-PDF: ב-Word – File → Save As → PDF; ב-Overleaf – Download PDF. לא מגישים docx או תמונות.", "Export the report to PDF: in Word – File → Save As → PDF; in Overleaf – Download PDF. Do not submit docx or images."],
        ["תנו לקובץ שם לפי התבנית:", "Name the file using this pattern:", "Lab03_AM_<ID1>_<ID2>.pdf"],
        ["פתחו את ה-PDF ובדקו: האיורים קריאים, העברית והנוסחאות תקינות, וכל העמודים שם.", "Open the PDF and check: the figures are readable, the text and equations render correctly, and every page is there."],
        ["במודל של הקורס היכנסו למטלה \"דוח מעבדה 3\", לחצו \"הוספת הגשה\", גררו את הקובץ ולחצו \"שמירת שינויים\". אם מופיע כפתור \"הגשה לבדיקה\" – לחצו גם עליו.", "On the course Moodle open the assignment \"Lab report 3\", click \"Add submission\", drag in the file and click \"Save changes\". If there is a \"Submit assignment\" button, click it too."],
        ["ודאו שהסטטוס הוא \"הוגש לציון\". מגישים עד המועד שמופיע במטלה במודל.", "Make sure the status reads \"Submitted for grading\". Submit by the deadline shown in the Moodle assignment."],
      ],
      check: [
        ["עמוד שער מלא, כולל ת״ז ומספר קבוצה", "Complete title page, including IDs and group number"],
        ["תקציר עם התוצאות העיקריות במספרים", "Abstract with the main results in numbers"],
        ["משוואות ממוספרות ומוזכרות בטקסט", "Equations numbered and referred to in the text"],
        ["כל 11 האיורים, עם כיתוב, ומוזכרים בטקסט", "All 11 figures, with captions, referred to in the text"],
        ["טבלאות 1 ו-2 עם כותרות ויחידות", "Tables 1 and 2 with titles and units"],
        ["שני גרפי MATLAB – מדידה מול תאוריה", "Both MATLAB graphs – measurement versus theory"],
        ["תשובות לכל השאלות שמסומנות 'לדוח'", "Answers to every question marked 'for the report'"],
        ["דיון עם שגיאות באחוזים ומקורות שגיאה", "Discussion with percent errors and error sources"],
        ["מסקנות ורשימת מקורות", "Conclusions and a reference list"],
        ["קובץ PDF אחד בשם הנכון, הועלה למודל", "One PDF with the right name, uploaded to Moodle"],
      ],
    },

    files: [
      { file: "lab03_am_explore.m", d: "לפני המעבדה: מייצר AM ו-DSB-SC, מציג זמן ותדר ומחשב את חלוקת ההספק. שנו את \\(k_a\\) ובדקו את שאלת הכנה 2.", d_en: "Before the lab: generates AM and DSB-SC, plots time and frequency and computes the power split. Change \\(k_a\\) and check preparation question 2." },
      { file: "lab03_coherent_receiver.m", d: "סימולציה של חלק 4: מקלט סינכרוני עם שגיאת פאזה ושגיאת תדר. השוו לסקופ.", d_en: "Simulation of Part 4: a synchronous receiver with phase and frequency errors. Compare with the scope." },
      { file: "lab03_report_plots.m", d: "אחרי המעבדה: קורא את שתי טבלאות ה-CSV מהאתר ומצייר את איורים 6 ו-10 – מדידה מול תאוריה – ושומר אותם כ-PNG לדוח.", d_en: "After the lab: reads the two CSV tables from the site, draws Figures 6 and 10 – measurement versus theory – and saves them as PNG for the report." },
      { file: "lab03_scope_analysis.m", d: "אחרי המעבדה: טוען קובץ CSV מהסקופ, מוצא את המעטפת, מחשב \\(V_{max}, V_{min}\\) ועומק אפנון ומציג ספקטרום.", d_en: "After the lab: loads a scope CSV file, finds the envelope, computes \\(V_{max}, V_{min}\\) and the depth, and plots the spectrum." },
    ],
  },
  {
    id: "vco",
    course: "comm-lab",
    dir: "labs/vco",
    slides: { file: "VCO_slides_he.pdf", file_en: "VCO_slides_en.pdf", cover: "VCO_slides_cover_he.jpg", cover_en: "VCO_slides_cover_en.jpg", count: 15,
      note: "15 שקפים: מה זה VCO, מה-datasheet לתיאוריה, הקשר ל-FM, Simulink, תכנון הסריקה, איך מודדים בכל חלק, וניחות.",
      note_en: "15 slides: what a VCO is, from the datasheet to the theory, the link to FM, Simulink, planning the sweep, how to measure in each part, and attenuation." },
    pdf: { file: "VCO_guide_he.pdf", file_en: "VCO_guide_en.pdf" },
    title: "ניסוי VCO – מתנד מבוקר מתח",
    title_en: "VCO lab – the voltage-controlled oscillator",
    summary: "לוקחים VCO מהקופסה, מחשבים לו ⁦f₀⁩ ו-⁦K_v⁩ מה-datasheet, מסמלצים ב-MATLAB וב-Simulink, ומודדים את התדר כפונקציה של המתח בנתח הספקטרום. אחר כך מנסים לראות את אותו אות בסקופ – ומבינים למה זה לא פשוט. בסוף: כבל BNC מול SMA.",
    summary_en: "Take a VCO from the box, compute its f₀ and K_v from the datasheet, simulate it in MATLAB and Simulink, and measure frequency versus voltage on the spectrum analyzer. Then try to see the same signal on the scope – and understand why that is not simple. Finally: a BNC cable versus SMA.",
    time: "3 שעות", time_en: "3 hours",
    tags: ["vco", "fm", "scope", "spectrum"],
    goals: [
      "להבין איך VCO עובד: התדר נקבע על ידי מתח, \\(f = f_0 + K_v V_{tune}\\).",
      "לחשב \\(f_0\\) ו-\\(K_v\\) מה-datasheet של ה-VCO שלכם, ולבנות מהם גרף תיאורטי וסימולציה.",
      "למדוד את התדר כפונקציה של המתח ולהשוות לתיאוריה.",
      "לראות את אותו אות במישור התדר ובמישור הזמן – ולהסביר את ההבדל בין מה שכל מכשיר מראה.",
      "למדוד את ההבדל בין כבל BNC לכבל SMA בתדרים גבוהים.",
    ],
    goals_en: [
      "Understand how a VCO works: the frequency is set by a voltage, \\(f = f_0 + K_v V_{tune}\\).",
      "Compute \\(f_0\\) and \\(K_v\\) from YOUR VCO's datasheet, and build a theoretical graph and a simulation from them.",
      "Measure frequency versus voltage and compare with the theory.",
      "See the same signal in the frequency domain and in the time domain – and explain the difference between what each instrument shows.",
      "Measure the difference between a BNC and an SMA cable at high frequencies.",
    ],
    equipment: ["VCO מהקופסה (Mini-Circuits ZX95 או דומה)", "ספק כוח DC עם 2 ערוצים (CH1 ל-Vcc, ‏CH2 ל-Vtune)", "נתח ספקטרום Keysight N9320", "אוסילוסקופ", "מולטימטר", "כבלי BNC, כבל SMA ומתאמי SMA↔BNC", "מחשב עם MATLAB ו-Simulink"],
    equipment_en: ["A VCO from the box (Mini-Circuits ZX95 or similar)", "Dual-channel DC power supply (CH1 for Vcc, CH2 for Vtune)", "Keysight N9320 spectrum analyzer", "Oscilloscope", "Multimeter", "BNC cables, an SMA cable and SMA↔BNC adapters", "Computer with MATLAB and Simulink"],
    prepNote: "כל זוג לוקח VCO אחר מהקופסה – ולכן לכל זוג תיאוריה משלו. את ה-datasheet מוצאים לפי הדגם שעל המדבקה: <code dir='ltr'>minicircuits.com/pdfs/&lt;model&gt;.pdf</code>. הדוגמה בכל המדריך היא ZX95-550A+.",
    prepNote_en: "Every pair takes a different VCO from the box – so every pair has its own theory. Find the datasheet by the model on the label: <code>minicircuits.com/pdfs/&lt;model&gt;.pdf</code>. The example throughout this guide is the ZX95-550A+.",

    theory: [
      {
        h: "מה זה VCO", h_en: "What a VCO is",
        fig: "vco_photo.jpg",
        body: String.raw`<p><b>VCO</b> (Voltage Controlled Oscillator) הוא מתנד שתדר המוצא שלו נקבע על ידי מתח. יש לו שלוש כניסות DC ויציאה אחת:</p>
<ul><li><b>Vcc</b> – מתח הזנה קבוע (בדרך כלל ⁦5 V⁩ או ⁦12 V⁩, לפי ה-datasheet).</li>
<li><b>Vtune</b> – מתח הבקרה. משנים אותו – והתדר משתנה.</li>
<li><b>GND</b> – אדמה משותפת.</li>
<li><b>RF OUT</b> – אות סינוסי בתדר \(f_{out}\), לעומס של ⁦50 Ω⁩.</li></ul>
<p>בקירוב ליניארי:</p>
$$f_{out} = f_0 + K_v\,V_{tune}$$
<p>\(f_0\) – התדר כשהמתח אפס (free-running), \(K_v\) – הרגישות ב-⁦MHz/V⁩.</p>`,
        body_en: String.raw`<p>A <b>VCO</b> (Voltage Controlled Oscillator) is an oscillator whose output frequency is set by a voltage. It has three DC inputs and one output:</p>
<ul><li><b>Vcc</b> – a fixed supply voltage (usually 5 V or 12 V, see the datasheet).</li>
<li><b>Vtune</b> – the control voltage. Change it – and the frequency changes.</li>
<li><b>GND</b> – common ground.</li>
<li><b>RF OUT</b> – a sine wave at \(f_{out}\), into a 50 Ω load.</li></ul>
<p>In the linear approximation:</p>
$$f_{out} = f_0 + K_v\,V_{tune}$$
<p>\(f_0\) – the frequency at zero volts (free-running), \(K_v\) – the sensitivity in MHz/V.</p>`,
      },
      {
        h: "מה-datasheet לתיאוריה", h_en: "From the datasheet to the theory",
        fig: "vco_fig1_characteristic.png",
        body: String.raw`<p>ב-datasheet של Mini-Circuits יש טבלה של \(V_{tune}\) מול התדר. מתאימים לה קו ישר (בטווח שתוכלו להפעיל), ומקבלים \(f_0\) ו-\(K_v\). בדוגמה (ZX95-550A+, טווח העבודה ⁦0.5–14 V⁩):</p>
$$f_0 \approx 516.0\ \text{MHz},\qquad K_v \approx 4.87\ \text{MHz/V}$$
<p>למטה באיור: כמה כל נקודה ב-datasheet רחוקה מהקו הישר, ב-MHz. הסטייה מגיעה עד כ-⁦±1.5 MHz⁩ באמצע התחום ו-⁦3 MHz⁩ בקצה – כלומר האופיין קצת מעוקל, והקו הישר הוא רק קירוב. גרף כזה תבנו גם מהמדידות שלכם.</p>
<p class="note">הקוד: סעיפים 1–2 ב-<code dir='ltr'>vco_lab.m</code>. מעתיקים את הטבלה של ה-VCO <b>שלכם</b>.</p>`,
        body_en: String.raw`<p>A Mini-Circuits datasheet has a table of \(V_{tune}\) versus frequency. Fit a straight line to it (over the range you can apply) and you get \(f_0\) and \(K_v\). In the example (ZX95-550A+, operating range 0.5–14 V):</p>
$$f_0 \approx 516.0\ \text{MHz},\qquad K_v \approx 4.87\ \text{MHz/V}$$
<p>Bottom of the figure: how far each datasheet point is from the straight line, in MHz. The deviation reaches about ±1.5 MHz in the middle and 3 MHz at the end – the characteristic is slightly curved, and the straight line is only an approximation. You will build the same graph from your own measurements.</p>
<p class="note">The code: sections 1–2 of <code>vco_lab.m</code>. Copy the table of <b>your</b> VCO.</p>`,
      },
      {
        h: "מתדר לאות: למה צריך אינטגרל", h_en: "From frequency to signal: why an integral",
        fig: "vco_simulink_model.png",
        body: String.raw`<p>התדר הוא קצב השינוי של הפאזה. לכן, כשהתדר משתנה בזמן, הפאזה היא האינטגרל שלו:</p>
$$\theta(t) = 2\pi\int_0^t f(\tau)\,d\tau,\qquad s(t) = A\sin\theta(t)$$
<p>זה בדיוק המודל ב-Simulink: \(V_{tune}\) → \(K_v\) → ‏\(+f_0\) → אינטגרטור → \(\sin(2\pi u)\).</p>
<p>ואם \(V_{tune}=m(t)\) הוא אות מידע – קיבלנו <b>אפנון FM</b>, עם \(k_f = K_v\):</p>
$$s(t) = A\cos\!\Big(2\pi f_0 t + 2\pi K_v\!\int_0^t m(\tau)\,d\tau\Big)$$
<p class="note">הקוד: <code dir='ltr'>vco_simulink.m</code> בונה את המודל, מריץ אותו ושומר צילום שלו לדוח.</p>`,
        body_en: String.raw`<p>Frequency is the rate of change of phase. So when the frequency changes in time, the phase is its integral:</p>
$$\theta(t) = 2\pi\int_0^t f(\tau)\,d\tau,\qquad s(t) = A\sin\theta(t)$$
<p>That is exactly the Simulink model: \(V_{tune}\) → \(K_v\) → \(+f_0\) → integrator → \(\sin(2\pi u)\).</p>
<p>And if \(V_{tune}=m(t)\) is a message – we have <b>FM</b>, with \(k_f = K_v\):</p>
$$s(t) = A\cos\!\Big(2\pi f_0 t + 2\pi K_v\!\int_0^t m(\tau)\,d\tau\Big)$$
<p class="note">The code: <code>vco_simulink.m</code> builds the model, runs it and saves a picture of it for the report.</p>`,
      },
      {
        h: "VCO במישור הזמן ובמישור התדר", h_en: "A VCO in time and in frequency",
        fig: "vco_fig2_time.png",
        body: String.raw`<p>סעיף 3 ב-<code dir='ltr'>vco_lab.m</code> מעלה את \(V_{tune}\) מ-⁦0.5⁩ עד ⁦14 V⁩ במשך ⁦1 µs⁩:</p>
<ul><li><b>במישור הזמן</b> – סינוס שהמחזור שלו מתקצר: ⁦1.94 ns⁩ בהתחלה, ⁦1.72 ns⁩ בסוף. ההבדל קטן – צריך לחפש אותו.</li>
<li><b>במישור התדר</b> – הספקטרום "צובע" את כל הרצועה מ-\(f(0)\) עד \(f(V_{max})\).</li></ul>
<p>במעבדה תראו את אותו אות בשני מכשירים: <b>נתח ספקטרום</b> (מישור התדר) ו<b>אוסילוסקופ</b> (מישור הזמן). לפני שמחברים – קראו מה כתוב על כל מכשיר, ובדקו את ההגדרות.</p>`,
        body_en: String.raw`<p>Section 3 of <code>vco_lab.m</code> raises \(V_{tune}\) from 0.5 to 14 V over 1 µs:</p>
<ul><li><b>In time</b> – a sine whose period gets shorter: 1.94 ns at the start, 1.72 ns at the end. The difference is small – you have to look for it.</li>
<li><b>In frequency</b> – the spectrum "paints" the whole band from \(f(0)\) to \(f(V_{max})\).</li></ul>
<p>In the lab you will see the same signal on two instruments: a <b>spectrum analyzer</b> (frequency domain) and an <b>oscilloscope</b> (time domain). Before you connect – read what is written on each instrument, and check the settings.</p>`,
      },
      {
        h: "עוצמה, dBm וניחות", h_en: "Power, dBm and attenuation",
        fig: "vco_setup_cables.svg",
        body: String.raw`<p>נתח הספקטרום מציג הספק ב-<b>dBm</b> – דציבל ביחס ל-⁦1 mW⁩:</p>
$$P[\text{dBm}] = 10\log_{10}\frac{P}{1\ \text{mW}},\qquad +3\ \text{dBm}\approx 2\ \text{mW},\quad 0\ \text{dBm} = 1\ \text{mW}$$
<p>כבל מחליש את האות. ה<b>ניחות</b> הוא כמה dB הלכו בדרך, וכשמחלקים באורך – dB למטר:</p>
$$A = P_{in}-P_{out}\ [\text{dB}],\qquad \alpha = \frac{A}{L}\ [\text{dB/m}],\qquad \frac{P_{out}}{P_{in}} = 10^{-A/10}$$
<p>את \(P_{in}\) לא יודעים בדיוק, ולכן מודדים פעם בלי הכבל (<b>ייחוס</b>) ופעם עם הכבל, באותו תדר. הניחות גדל עם התדר, ומחבר BNC מתוכנן לתדרים נמוכים יותר מ-SMA – זה מה שתבדקו בחלק 4.</p>`,
        body_en: String.raw`<p>The spectrum analyzer shows power in <b>dBm</b> – decibels relative to 1 mW:</p>
$$P[\text{dBm}] = 10\log_{10}\frac{P}{1\ \text{mW}},\qquad +3\ \text{dBm}\approx 2\ \text{mW},\quad 0\ \text{dBm} = 1\ \text{mW}$$
<p>A cable attenuates the signal. The <b>attenuation</b> is how many dB were lost on the way, and divided by the length – dB per meter:</p>
$$A = P_{in}-P_{out}\ [\text{dB}],\qquad \alpha = \frac{A}{L}\ [\text{dB/m}],\qquad \frac{P_{out}}{P_{in}} = 10^{-A/10}$$
<p>You do not know \(P_{in}\) exactly, so you measure once without the cable (<b>reference</b>) and once with it, at the same frequency. Attenuation grows with frequency, and a BNC connector is designed for lower frequencies than SMA – that is what you test in Part 4.</p>`,
      },
    ],

    components: [
      { img: ["vco_photo.jpg"], name: "VCO", name_en: "VCO", model: "Mini-Circuits ZX95-… (מהקופסה)", parts: "1–4",
        role: "המתנד. שלושה פינים ל-DC (Vcc, ‏GND, ‏Vtune) ומחבר SMA ל-RF OUT. רשמו את הדגם מהמדבקה.",
        role_en: "The oscillator. Three DC pins (Vcc, GND, Vtune) and an SMA connector for RF OUT. Write down the model from the label.",
        ports: [["Vcc", "ערוץ 1 של הספק (לפי ה-datasheet)", "supply channel 1 (per the datasheet)"], ["Vtune", "ערוץ 2 של הספק", "supply channel 2"], ["GND", "ה-(−) של שני הערוצים", "the (−) of both channels"], ["RF OUT", "לנתח / לסקופ", "to the analyzer / the scope"]],
        tip: "לעולם לא מעל Vcc ו-Vtune המקסימליים ב-datasheet (בדוגמה: ⁦7 V⁩ ו-⁦16 V⁩). מחברים DC רק כשהספק כבוי.",
        tip_en: "Never above the maximum Vcc and Vtune in the datasheet (example: 7 V and 16 V). Connect DC only with the supply off." },
      { img: ["comp_psu.svg"], name: "ספק כוח DC – 2 ערוצים", name_en: "Dual DC power supply", model: "2 ch", parts: "1–4",
        role: "ערוץ 1 נותן את Vcc, ערוץ 2 נותן את Vtune. שני הערוצים מבודדים זה מזה.",
        role_en: "Channel 1 supplies Vcc, channel 2 supplies Vtune. The two channels are isolated from each other.",
        ports: [["CH1 (+)", "ל-Vcc", "to Vcc"], ["CH2 (+)", "ל-Vtune", "to Vtune"], ["CH1 (−), CH2 (−)", "מחוברים יחד ל-GND של ה-VCO", "tied together to the VCO GND"]],
        tip: "הערוצים מבודדים: אם לא מחברים את שני ה-(−) ל-GND, ל-Vtune אין נקודת ייחוס. קבעו מתח ומגבלת זרם לפני שמחברים, ובדקו שהספק לא במצב Series/Parallel.",
        tip_en: "The channels are isolated: if both (−) terminals are not tied to GND, Vtune has no reference. Set the voltage and the current limit before connecting, and check the supply is not in Series/Parallel mode." },
      { img: ["comp_sa.svg"], name: "נתח ספקטרום", name_en: "Spectrum analyzer", model: "Keysight N9320 · 9 kHz–3 GHz", parts: "1, 2, 4",
        role: "מודד את התדר והעוצמה של ה-VCO.", role_en: "Measures the VCO frequency and power.",
        ports: [["RF IN", "מ-RF OUT", "from RF OUT"]],
        tip: "לעולם לא DC בכניסה. Marker → Peak Search נותן תדר ועוצמה.", tip_en: "Never DC at the input. Marker → Peak Search gives frequency and power." },
      { img: ["comp_scope.svg"], name: "אוסילוסקופ", name_en: "Oscilloscope", model: "2–4 ch", parts: "3",
        role: "מציג מתח כפונקציה של זמן.", role_en: "Shows voltage versus time.",
        ports: [["CH1", "מ-RF OUT", "from RF OUT"]],
        tip: "לפני שמודדים: מה כתוב על הפאנל הקדמי ליד שם הדגם?", tip_en: "Before you measure: what is written on the front panel next to the model name?" },
    ],

    instruments: [
      { h: "סדר ההדלקה", h_en: "Power-up order",
        body: "מחברים הכול כשיציאות הספק כבויות. מדליקים קודם את Vcc (ערוץ 1), ורק אחר כך את Vtune (ערוץ 2). מכבים בסדר הפוך.",
        body_en: "Connect everything with the supply outputs off. Turn on Vcc (channel 1) first, then Vtune (channel 2). Turn off in reverse order." },
      { h: "ספק הכוח", h_en: "The power supply",
        body: "לפני שמחברים: בכל ערוץ קבעו מתח ומגבלת זרם (CH1: Vcc, כ-⁦50 mA⁩; ‏CH2: ⁦0 V⁩, כ-⁦10 mA⁩) ובדקו שהיציאה כבויה (Output Off). מחברים, ואז Output On. את Vtune משנים רק בערוץ 2. אם הספק נכנס להגבלת זרם (CC) – משהו מחובר לא נכון.",
        body_en: "Before connecting: on each channel set the voltage and the current limit (CH1: Vcc, about 50 mA; CH2: 0 V, about 10 mA) and check the output is off. Connect, then Output On. Change Vtune only on channel 2. If the supply goes into current limit (CC) – something is wired wrong." },
      { h: "נתח הספקטרום (N9320)", h_en: "The spectrum analyzer (N9320)",
        body: "FREQ → Center Freq = התדר הצפוי. SPAN = ⁦100 MHz⁩ כדי למצוא את הקו, ואז ⁦1 MHz⁩ כדי למדוד. Peak Search שם Marker על השיא; Marker → Mkr→CF מעביר אותו למרכז. BW → RBW קטן (⁦10 kHz⁩) נותן תדר מדויק יותר. AMPTD → Ref Level = ⁦10 dBm⁩ – ואל תשנו אותו בין מדידות של עוצמה.",
        body_en: "FREQ → Center Freq = the expected frequency. SPAN = 100 MHz to find the line, then 1 MHz to measure. Peak Search puts a marker on the peak; Marker → Mkr→CF moves it to the center. BW → a small RBW (10 kHz) gives a more accurate frequency. AMPTD → Ref Level = 10 dBm – and do not change it between power measurements." },
      { h: "האוסילוסקופ", h_en: "The oscilloscope",
        body: "Default Setup, הדליקו את הערוץ, Auto Scale – ואחר כך כוונו ידנית: Time/div כך שיראו כמה מחזורים, Trigger על הערוץ (Edge, רמה ⁦0 V⁩). Measure נותן Period, ‏Frequency ו-Peak-Peak. בתפריט הערוץ בדקו Coupling, עכבת כניסה ו-BW Limit.",
        body_en: "Default Setup, turn the channel on, Auto Scale – then adjust by hand: Time/div so that a few periods are visible, Trigger on the channel (Edge, level 0 V). Measure gives Period, Frequency and Peak-Peak. In the channel menu check Coupling, input impedance and BW Limit." },
    ],

    prep: [
      { q: "לפי טבלת ה-datasheet של ZX95-550A+ (באיור למעלה): \\(f\\) = 524.8 MHz ב-2 V ו-\\(f\\) = 556.3 MHz ב-8 V.",
        q_en: "From the ZX95-550A+ datasheet table (figure above): \\(f\\) = 524.8 MHz at 2 V and \\(f\\) = 556.3 MHz at 8 V.",
        items: ["חשבו את \\(K_v\\) ואת \\(f_0\\) מהקו העובר בשתי הנקודות.", "מה התדר הצפוי ב-5 V? השוו לטבלה (539.9 MHz)."],
        items_en: ["Compute \\(K_v\\) and \\(f_0\\) from the line through the two points.", "What frequency do you expect at 5 V? Compare with the table (539.9 MHz)."] },
      { q: "תכנון המדידה: ב-datasheet של ZX95-550A+ טווח Vtune הוא 0.5–14 V. רוצים 15 נקודות על הגרף.",
        q_en: "Planning the measurement: in the ZX95-550A+ datasheet the Vtune range is 0.5–14 V. You want 15 points on the graph.",
        items: ["מה גודל הצעד \\(\\Delta V = (V_{max}-V_{min})/(N-1)\\)? לאיזה ערך נוח הייתם מעגלים אותו?", "כמה MHz משתנה התדר בין שתי נקודות סמוכות?", "למה לא כדאי למדוד מחוץ לטווח ה-datasheet, ולמה לא מספיקות 3–4 נקודות?"],
        items_en: ["What is the step \\(\\Delta V = (V_{max}-V_{min})/(N-1)\\)? To what convenient value would you round it?", "By how many MHz does the frequency change between two neighbouring points?", "Why should you not measure outside the datasheet range, and why are 3–4 points not enough?"] },
      { q: "למה ב-Simulink צריך אינטגרטור? מה יקרה אם במקום זה נממש \\(s(t)=\\sin(2\\pi f(t)\\,t)\\) – כמה יהיה התדר הרגעי כש-\\(f(t)\\) משתנה?",
        q_en: "Why does the Simulink model need an integrator? What happens if we implement \\(s(t)=\\sin(2\\pi f(t)\\,t)\\) instead – what is the instantaneous frequency when \\(f(t)\\) changes?", items: [], items_en: [] },
      { q: "מחברים ל-Vtune סינוס במשרעת 0.2 V ובתדר 10 kHz סביב 5 V. עם \\(K_v\\) = 5 MHz/V:",
        q_en: "A 0.2 V, 10 kHz sine around 5 V is applied to Vtune. With \\(K_v\\) = 5 MHz/V:",
        items: ["מהי סטיית התדר \\(\\Delta f\\)?", "מהו מקדם האפנון \\(\\beta\\)?", "מהו רוחב הסרט לפי קרסון?"],
        items_en: ["What is the frequency deviation \\(\\Delta f\\)?", "What is the modulation index \\(\\beta\\)?", "What is the Carson bandwidth?"] },
      { q: "הספק המוצא של ה-VCO הוא +3 dBm לעומס של 50 Ω.",
        q_en: "The VCO output power is +3 dBm into 50 Ω.",
        items: ["כמה זה ב-mW?", "מהי המשרעת (peak) ומה ה-Vpp על 50 Ω?", "מהו זמן המחזור ב-540 MHz? כמה מחזורים נכנסים ב-10 ns?"],
        items_en: ["How much is that in mW?", "What is the peak amplitude and the Vpp on 50 Ω?", "What is the period at 540 MHz? How many periods fit in 10 ns?"] },
      { q: "כבל מחליש את האות ב-1 dB. איזה אחוז מההספק הגיע לקצה השני? ואם הניחות 3 dB? הציעו דרך למדוד את הניחות של כבל עם ה-VCO ונתח הספקטרום, כשההספק המדויק של ה-VCO לא ידוע לכם.",
        q_en: "A cable attenuates the signal by 1 dB. What percent of the power reaches the other end? And at 3 dB? Suggest a way to measure a cable's attenuation with the VCO and the spectrum analyzer, when you do not know the VCO's exact power.", items: [], items_en: [] },
      { q: "בספק עם 2 ערוצים מבודדים מחברים את (+) של ערוץ 1 ל-Vcc, את (+) של ערוץ 2 ל-Vtune, ורק את ה-(−) של ערוץ 1 ל-GND. מה המתח ב-Vtune ביחס ל-GND? מה צריך לתקן, ולמה?",
        q_en: "On a supply with 2 isolated channels, CH1 (+) goes to Vcc, CH2 (+) to Vtune, and only CH1 (−) to GND. What is the voltage at Vtune relative to GND? What must be fixed, and why?", items: [], items_en: [] },
    ],

    parts: [
      {
        title: "חלק 1 – ה-VCO שלכם: datasheet, תיאוריה וסימולציה (30 דק׳)", title_en: "Part 1 – Your VCO: datasheet, theory and simulation (30 min)",
        goal: "בוחרים VCO מהקופסה ומכינים לו תיאוריה משלו – לפני שמחברים משהו. בסוף החלק יש לכם תחום תדרים צפוי, \\(f_0\\) ו-\\(K_v\\).",
        goal_en: "Pick a VCO from the box and build its own theory – before connecting anything. At the end of this part you have an expected frequency range, \\(f_0\\) and \\(K_v\\).",
        steps: [
          { do: "קחו VCO מהקופסה. רשמו בטבלה 1 את הדגם המדויק מהמדבקה (למשל ZX95-550A+).", do_en: "Take a VCO from the box. Write the exact model from the label in Table 1 (for example ZX95-550A+).", table: true },
          { do: "פתחו את ה-datasheet: <code dir='ltr'>minicircuits.com/pdfs/&lt;model&gt;.pdf</code>. בטבלה <b>Electrical Specifications</b> מצאו ורשמו בטבלה 1: Vcc ‏(DC Operating Power), טווח Vtune ‏(Tuning Voltage Range), הספק מוצא (Power Output) והמקסימום המותר (Maximum Ratings).",
            do_en: "Open the datasheet: <code>minicircuits.com/pdfs/&lt;model&gt;.pdf</code>. In the <b>Electrical Specifications</b> table find and write in Table 1: Vcc (DC Operating Power), the Vtune range (Tuning Voltage Range), the output power (Power Output) and the maximum allowed (Maximum Ratings).",
            table: true, q: ["האם טווח Vtune כולל מתח שלילי? מה Vcc המקסימלי?"], q_en: ["Does the Vtune range include a negative voltage? What is the maximum Vcc?"],
            hint: "התדרים שעל המדבקה (Min–Max) הם התחום שהיצרן <b>מבטיח</b>. בפועל ה-VCO מכסה תחום רחב יותר – רואים את זה בטבלת Performance Data.", hint_en: "The frequencies on the label (Min–Max) are the range the maker <b>guarantees</b>. In practice the VCO covers a wider range – you can see it in the Performance Data table." },
          { do: "בעמוד 2, בטבלת <b>Performance Data</b>, העתיקו את העמודות V TUNE ו-FREQUENCY ‏(+25°C) ל-vco_lab.m סעיף 1 (המשתנים Vds ו-fds). עדכנו גם model, ‏Vcc, ‏VtuneMin, VtuneMax, Npoints ו-Pout_dBm.",
            do_en: "On page 2, in the <b>Performance Data</b> table, copy the V TUNE and FREQUENCY (+25°C) columns into vco_lab.m section 1 (the variables Vds and fds). Also update model, Vcc, VtuneMin, VtuneMax, Npoints and Pout_dBm." },
          { do: "הריצו סעיפים 1–3 (Ctrl+Enter בכל סעיף). רשמו בטבלה 1 את \\(f_0\\) ו-\\(K_v\\) ש-MATLAB הדפיס.", do_en: "Run sections 1–3 (Ctrl+Enter in each section). Write in Table 1 the \\(f_0\\) and \\(K_v\\) that MATLAB printed.",
            fig: [1, 2], table: true, q: ["באיזה תחום תדרים תמדדו?", "בגרף התחתון של איור 1: איפה ה-datasheet רחוק ביותר מהקו הישר, ובכמה MHz?", "מה זמן המחזור בתחילת התחום ובסופו (איור 2)?"],
            q_en: ["Which frequency range will you measure?", "In the bottom plot of Figure 1: where is the datasheet furthest from the straight line, and by how many MHz?", "What is the period at the start and at the end of the range (Figure 2)?"] },
          { do: "<b>תכנון הסריקה:</b> לפי טווח Vtune מה-datasheet (\\(V_{min}\\) עד \\(V_{max}\\)) בחרו כמה נקודות למדוד – 10 עד 15 – וחשבו את הצעד \\(\\Delta V = (V_{max}-V_{min})/(N-1)\\). אפשר לעגל לערך נוח. vco_lab.m סעיף 2 מדפיס את הצעד ואת רשימת המתחים עם התדר הצפוי בכל אחד – העתיקו אותה לעמודה הראשונה בטבלה 2.",
            do_en: "<b>Plan the sweep:</b> from the Vtune range in the datasheet (\\(V_{min}\\) to \\(V_{max}\\)) choose how many points to measure – 10 to 15 – and compute the step \\(\\Delta V = (V_{max}-V_{min})/(N-1)\\). You may round it to a convenient value. vco_lab.m section 2 prints the step and the list of voltages with the expected frequency at each – copy it into the first column of Table 2.",
            table: true, set: [["דוגמה", "⁦0.5–14 V⁩, ‏N = 15 ← ‏ΔV ≈ ⁦0.96 V⁩ (או ⁦1 V⁩ מעוגל)", "0.5–14 V, N = 15 → ΔV ≈ 0.96 V (or 1 V rounded)"]],
            q: ["כמה נקודות בחרתם, ומה הצעד?", "מה התדר הצפוי בנקודה הראשונה ובאחרונה?"], q_en: ["How many points did you choose, and what is the step?", "What frequency do you expect at the first and at the last point?"] },
          { do: "פתחו את vco_simulink.m, הכניסו את \\(f_0\\) ו-\\(K_v\\) שלכם (ב-Hz וב-Hz/V) ואת VtuneMin ו-VtuneMax, והריצו. המודל נפתח ונשמרים שני קבצים: צילום המודל והתוצאה.",
            do_en: "Open vco_simulink.m, put in your \\(f_0\\) and \\(K_v\\) (in Hz and Hz/V) and VtuneMin and VtuneMax, and run it. The model opens and two files are saved: a picture of the model and the result.",
            fig: [3], q: ["האם התדר בסימולציה בתחילת הסריקה ובסופה מתאים לחישוב?"], q_en: ["Do the frequencies at the start and end of the simulated sweep match your calculation?"] },
        ],
      },
      {
        title: "חלק 2 – מישור התדר: f כפונקציה של Vtune (45 דק׳)", title_en: "Part 2 – Frequency domain: f versus Vtune (45 min)",
        goal: "מודדים בנתח הספקטרום את התדר ואת העוצמה של ה-VCO בכל מתח, ומשווים לתיאוריה.", goal_en: "Measure the VCO's frequency and power at every voltage on the spectrum analyzer, and compare with the theory.",
        diagram: "vco_setup_sa.svg",
        steps: [
          { do: "<b>הכנת הספק, לפני שמחברים:</b> הדליקו את הספק כשהיציאות כבויות (Output Off). בערוץ 1 קבעו את Vcc מטבלה 1 ומגבלת זרם של כ-⁦50 mA⁩. בערוץ 2 קבעו את \\(V_{min}\\) (המתח הראשון בתוכנית) ומגבלת זרם של כ-⁦10 mA⁩.",
            do_en: "<b>Prepare the supply, before connecting:</b> turn on the supply with the outputs off (Output Off). On channel 1 set the Vcc from Table 1 and a current limit of about 50 mA. On channel 2 set \\(V_{min}\\) (the first voltage in your plan) and a current limit of about 10 mA.",
            set: [["CH1", "Vcc (בדוגמה ⁦5 V⁩) · ⁦50 mA⁩", "Vcc (example 5 V) · 50 mA"], ["CH2", "\\(V_{min}\\) · ⁦10 mA⁩", "\\(V_{min}\\) · 10 mA"]] },
          { do: "<b>חיווט:</b> (+) של ערוץ 1 ל-Vcc, ‏(+) של ערוץ 2 ל-Vtune, ושני ה-(−) יחד ל-GND של ה-VCO. חברו את RF OUT לכניסת הנתח בכבל SMA קצר. הראו למדריך לפני ההדלקה.",
            do_en: "<b>Wiring:</b> channel 1 (+) to Vcc, channel 2 (+) to Vtune, and both (−) together to the VCO GND. Connect RF OUT to the analyzer input with a short SMA cable. Show the instructor before turning on." },
          { do: "<b>הדלקה:</b> Output On – קודם ערוץ 1, אחר כך ערוץ 2. בדקו שהזרם בערוץ 1 קרוב למה שכתוב ב-datasheet (בדוגמה כ-⁦30 mA⁩) ושהספק לא במצב הגבלת זרם (CC).",
            do_en: "<b>Turn on:</b> Output On – channel 1 first, then channel 2. Check that the channel 1 current is close to the datasheet value (example about 30 mA) and the supply is not in current limit (CC).",
            q: ["מה הזרם שהספק מציג בערוץ 1? ובערוץ 2?"], q_en: ["What current does the supply show on channel 1? And on channel 2?"] },
          { do: "<b>מוצאים את הקו בנתח:</b> Preset ← FREQ → Center Freq = \\(f_0\\) שחישבתם ← SPAN = ⁦100 MHz⁩ ← AMPTD → Ref Level = ⁦10 dBm⁩ ← Peak Search. ה-Marker יושב על הקו של ה-VCO.",
            do_en: "<b>Find the line on the analyzer:</b> Preset → FREQ → Center Freq = your \\(f_0\\) → SPAN = 100 MHz → AMPTD → Ref Level = 10 dBm → Peak Search. The marker sits on the VCO line.",
            set: [["Center", "\\(f_0\\) שלכם", "your \\(f_0\\)"], ["Span", "⁦100 MHz⁩", "100 MHz"], ["Ref Level", "⁦10 dBm⁩", "10 dBm"]] },
          { do: "<b>מדידה מדויקת:</b> Marker → Mkr→CF (הקו עובר למרכז) ← SPAN = ⁦1 MHz⁩ ← BW → RBW = ⁦10 kHz⁩ ← Peak Search. קראו את התדר ואת העוצמה של ה-Marker. צלמו את המסך (Save → Screen).",
            do_en: "<b>Accurate measurement:</b> Marker → Mkr→CF (the line moves to the center) → SPAN = 1 MHz → BW → RBW = 10 kHz → Peak Search. Read the marker frequency and power. Save a screenshot (Save → Screen).",
            fig: [4], set: [["Span", "⁦1 MHz⁩", "1 MHz"], ["RBW", "⁦10 kHz⁩", "10 kHz"]], q: ["מה התדר והעוצמה בנקודה הראשונה? השוו לתדר הצפוי ולהספק ב-datasheet."], q_en: ["What are the frequency and the power at the first point? Compare with the expected frequency and the datasheet power."] },
          { do: "<b>הסריקה:</b> העלו את ערוץ 2 לפי התוכנית שלכם – בצעדים של ΔV, מ-\\(V_{min}\\) עד \\(V_{max}\\). בכל צעד: (1) בדקו את המתח בכניסת ה-VCO עם המולטימטר; (2) Peak Search, ואם הקו יצא מהמסך – Mkr→CF; (3) רשמו בטבלה 2 את המתח שנמדד, את התדר ואת העוצמה.",
            do_en: "<b>The sweep:</b> raise channel 2 according to your plan – in steps of ΔV, from \\(V_{min}\\) to \\(V_{max}\\). At each step: (1) check the voltage at the VCO input with the multimeter; (2) Peak Search, and if the line left the screen – Mkr→CF; (3) write in Table 2 the measured voltage, the frequency and the power.",
            table: true, q: ["האם התדר עולה באופן ליניארי? איפה הוא סוטה מהקו?", "האם העוצמה קבועה לאורך התחום? בכמה dB היא משתנה?"], q_en: ["Does the frequency rise linearly? Where does it depart from the line?", "Is the power constant over the range? By how many dB does it change?"] },
          { do: "<b>השוואה לתיאוריה:</b> ב-vco_lab.m סעיף 4 הכניסו את המדידות (fmeas, ‏Pmeas) והריצו. MATLAB מדפיס את \\(K_v\\) שנמדד ואת השגיאה באחוזים.",
            do_en: "<b>Compare with the theory:</b> in vco_lab.m section 4 enter your measurements (fmeas, Pmeas) and run it. MATLAB prints the measured \\(K_v\\) and the error in percent.",
            fig: [5], q: ["מה \\(K_v\\) שנמדד, ומה השגיאה מהתיאוריה?", "האם הסטייה מהקו הישר דומה לגרף התחתון של איור 1?"], q_en: ["What \\(K_v\\) did you measure, and what is the error from the theory?", "Does the deviation from the straight line look like the bottom plot of Figure 1?"] },
        ],
      },
      {
        title: "חלק 3 – מישור הזמן: אותו ניסוי בסקופ (30 דק׳)", title_en: "Part 3 – Time domain: the same experiment on the scope (30 min)",
        goal: "חוזרים על אותה מדידה – הפעם באוסילוסקופ: מציגים את הסינוס של ה-VCO, ומודדים זמן מחזור, תדר ו-Vpp בכמה ערכי Vtune.",
        goal_en: "Repeat the same measurement – this time on the oscilloscope: display the VCO sine, and measure the period, the frequency and the Vpp at a few Vtune values.",
        diagram: "vco_setup_scope.svg",
        steps: [
          { do: "החזירו את ערוץ 2 ל-\\(V_{min}\\). העבירו את RF OUT מהנתח לערוץ 1 של הסקופ עם כבל BNC (ומתאם SMA↔BNC).", do_en: "Set channel 2 back to \\(V_{min}\\). Move RF OUT from the analyzer to scope channel 1 with a BNC cable (and an SMA↔BNC adapter)." },
          { do: "<b>הכנת הסקופ:</b> Default Setup ← הדליקו את CH1 ← Auto Scale. אחר כך כוונו ידנית: בסיס זמן כך שיראו 3–5 מחזורים (חשבו מראש לפי זמן המחזור מחלק 1), Trigger על CH1, ‏Edge, ברמה ⁦0 V⁩.",
            do_en: "<b>Prepare the scope:</b> Default Setup → turn CH1 on → Auto Scale. Then adjust by hand: a time base that shows 3–5 periods (work it out in advance from the period in Part 1), Trigger on CH1, Edge, level 0 V.",
            set: [["Time/div", "לפי זמן המחזור שחישבתם", "from the period you computed"], ["Trigger", "CH1 · Edge · 0 V", "CH1 · Edge · 0 V"]] },
          { do: "<b>מדידה:</b> Measure → Period, ‏Frequency ו-Peak-Peak על CH1. צלמו את המסך.", do_en: "<b>Measure:</b> Measure → Period, Frequency and Peak-Peak on CH1. Save a screenshot.",
            fig: [6], q: ["מה ראיתם על המסך? האם זה סינוס?"], q_en: ["What did you see on the screen? Is it a sine?"] },
          { do: "<b>אותה סריקה:</b> קבעו Vtune בתחילת הטווח, באמצעו ובסופו (\\(V_{min}\\), האמצע, \\(V_{max}\\)). בכל ערך רשמו בטבלה 3 את התדר, זמן המחזור וה-Vpp שהסקופ מציג, ולידם את התדר שמדדתם בנתח באותו מתח (מטבלה 2).",
            do_en: "<b>The same sweep:</b> set Vtune at the start, the middle and the end of the range (\\(V_{min}\\), the middle, \\(V_{max}\\)). At each value write in Table 3 the frequency, period and Vpp the scope shows, and next to them the frequency you measured on the analyzer at the same voltage (from Table 2).",
            table: true, q: ["האם התדר שהסקופ מודד עולה עם Vtune, כמו בנתח?", "האם ה-Vpp מתאים לחישוב בשאלת הכנה 4?"], q_en: ["Does the frequency the scope measures rise with Vtune, as on the analyzer?", "Does the Vpp match your answer to preparation question 4?"] },
          { do: "<b>אם זה לא מתאים – מצאו למה.</b> רשמו את כל מה שיכול להשפיע: מה כתוב על הפאנל הקדמי של הסקופ ליד שם הדגם (MHz, ‏GSa/s), עכבת הכניסה של הערוץ (1 MΩ או 50 Ω), ‏Coupling ו-BW Limit. שנו את מה שאפשר, מדדו שוב, ורשמו בטבלה 3 מה השתנה ומה לא.",
            do_en: "<b>If it does not match – find out why.</b> Write down everything that could matter: what is written on the scope front panel next to the model name (MHz, GSa/s), the channel input impedance (1 MΩ or 50 Ω), Coupling and BW Limit. Change what you can, measure again, and write in Table 3 what changed and what did not.",
            table: true, q: ["מה רוחב הסרט של הסקופ, ומה קצב הדגימה שלו? השוו לתדר של ה-VCO.", "כמה דגימות נכנסות במחזור אחד של ה-VCO?"], q_en: ["What is the scope bandwidth, and its sample rate? Compare with the VCO frequency.", "How many samples fit in one VCO period?"],
            hint: "אחרי המעבדה: ב-vco_lab.m סעיף 5 מכניסים את רוחב הסרט וקצב הדגימה של הסקופ שלכם ואת מה שמדדתם בטבלה 3. מתקבל איור של מה שהסקופ <b>אמור</b> להראות – השתמשו בו כדי להסביר בדוח את מה שראיתם.",
            hint_en: "After the lab: in vco_lab.m section 5 enter your scope's bandwidth and sample rate and what you measured in Table 3. You get a figure of what the scope <b>should</b> show – use it to explain in the report what you saw." },
        ],
      },
      {
        title: "חלק 4 – עוצמה וניחות: כבל BNC מול כבל SMA (30 דק׳)", title_en: "Part 4 – Power and attenuation: BNC versus SMA cable (30 min)",
        goal: "מודדים כמה כל כבל מחליש את האות, ב-dB ו-dB למטר, בשלושה תדרים. הרעיון: מודדים את ההספק פעם בלי הכבל (ייחוס) ופעם עם הכבל – וההפרש הוא הניחות.",
        goal_en: "Measure how much each cable attenuates the signal, in dB and dB per meter, at three frequencies. The idea: measure the power once without the cable (reference) and once with it – the difference is the attenuation.",
        diagram: "vco_setup_cables.svg",
        steps: [
          { do: "החזירו את RF OUT לנתח. מדדו בסרגל את האורך של כבל ה-SMA ושל כבל ה-BNC ורשמו בטבלה 4.", do_en: "Move RF OUT back to the analyzer. Measure the length of the SMA cable and of the BNC cable with a ruler and write them in Table 4.", table: true },
          { do: "<b>ייחוס:</b> חברו את ה-VCO ישירות לנתח (מתאם SMA בלבד, בלי כבל). בשלושה מתחים – \\(V_{min}\\), האמצע ו-\\(V_{max}\\) – עשו Peak Search ורשמו את התדר ואת העוצמה \\(P_{ref}\\).",
            do_en: "<b>Reference:</b> connect the VCO directly to the analyzer (an SMA adapter only, no cable). At three voltages – \\(V_{min}\\), the middle and \\(V_{max}\\) – do Peak Search and write down the frequency and the power \\(P_{ref}\\).",
            table: true, set: [["Span", "⁦1 MHz⁩ · RBW ⁦10 kHz⁩", "1 MHz · RBW 10 kHz"], ["AMPTD", "Ref Level ⁦10 dBm⁩ · אותה הגדרה בכל המדידות", "Ref Level 10 dBm · the same in every measurement"]] },
          { do: "<b>כבל SMA:</b> הכניסו את כבל ה-SMA בין ה-VCO לנתח. באותם שלושה מתחים רשמו את \\(P_{SMA}\\).", do_en: "<b>SMA cable:</b> insert the SMA cable between the VCO and the analyzer. At the same three voltages write down \\(P_{SMA}\\).", table: true },
          { do: "<b>כבל BNC:</b> החליפו לכבל ה-BNC, עם מתאם SMA↔BNC בכל צד. באותם שלושה מתחים רשמו את \\(P_{BNC}\\).", do_en: "<b>BNC cable:</b> swap in the BNC cable, with an SMA↔BNC adapter on each side. At the same three voltages write down \\(P_{BNC}\\).", table: true },
          { do: "<b>חישוב הניחות:</b> לכל כבל ובכל תדר חשבו \\(A = P_{ref}-P_{cable}\\) [dB], את הניחות למטר \\(\\alpha = A/L\\) [dB/m], ואת אחוז ההספק שהגיע לנתח \\(10^{-A/10}\\). הכניסו את המדידות ל-vco_lab.m סעיף 6 ובדקו את החישוב שלכם.",
            do_en: "<b>Compute the attenuation:</b> for each cable and each frequency compute \\(A = P_{ref}-P_{cable}\\) [dB], the attenuation per meter \\(\\alpha = A/L\\) [dB/m], and the percent of the power that reached the analyzer \\(10^{-A/10}\\). Enter the measurements in vco_lab.m section 6 and check your calculation.",
            fig: [7], q: ["כמה dB מאבד כל כבל? מה ההבדל ביניהם?", "האם הניחות גדל עם התדר?", "חפשו את ה-datasheet של הכבלים (למשל RG-58 ל-BNC, ‏RG-316 ל-SMA) והשוו את \\(\\alpha\\) שמדדתם לערך שם."],
            q_en: ["How many dB does each cable lose? What is the difference between them?", "Does the attenuation grow with frequency?", "Look up the datasheet of the cables (for example RG-58 for BNC, RG-316 for SMA) and compare your \\(\\alpha\\) with the value there."],
            hint: "למה צריך ייחוס? ההספק של ה-VCO לא ידוע בדיוק (ב-datasheet הוא טיפוסי, ומשתנה עם Vtune). כשמחסרים \\(P_{ref}-P_{cable}\\) באותו תדר, כל מה שלא קשור לכבל – ה-VCO, המתאם והנתח – מתבטל.",
            hint_en: "Why a reference? The VCO's power is not known exactly (the datasheet value is typical, and it changes with Vtune). When you subtract \\(P_{ref}-P_{cable}\\) at the same frequency, everything that is not the cable – the VCO, the adapter and the analyzer – cancels out." },
          { do: "אם יש בקופסה VCO מעל ⁦1 GHz⁩ – חזרו על מדידת הניחות איתו (עד ⁦3 GHz⁩, התחום של הנתח).", do_en: "If the box has a VCO above 1 GHz – repeat the attenuation measurement with it (up to 3 GHz, the analyzer's range).",
            table: true, q: ["למה מחבר BNC מוגבל בתדר, ומחבר SMA לא? עד איזה תדר כל אחד מיועד?"], q_en: ["Why is a BNC connector limited in frequency, and an SMA connector not? Up to which frequency is each one rated?"] },
          { do: "<b>כיבוי:</b> Output Off – קודם ערוץ 2 (Vtune), אחר כך ערוץ 1 (Vcc). נתקו והחזירו את ה-VCO לקופסה.", do_en: "<b>Turn off:</b> Output Off – channel 2 (Vtune) first, then channel 1 (Vcc). Disconnect and put the VCO back in the box." },
        ],
      },
    ],

    figRules: ["כל איור ממוספר ועם כיתוב: מה רואים, הדגם של ה-VCO וה-Vtune.", "צילומי מסך מהנתח ומהסקופ – עם הצירים והערכים קריאים.", "ליד כל איור: משפט אחד עם מספר (תדר, ‏K_v, ‏dB)."],
    figRules_en: ["Every figure is numbered and has a caption: what it shows, the VCO model and the Vtune.", "Screenshots from the analyzer and the scope – with readable axes and values.", "Next to every figure: one sentence with a number (frequency, K_v, dB)."],
    figures: [
      { n: 1, part: 1, kind: "graph", t: "האופיין התיאורטי", t_en: "The theoretical characteristic", set: "vco_lab · sections 1–2",
        show: "נקודות ה-datasheet והקו \\(f_0+K_vV\\); למטה – הסטייה של ה-datasheet מהקו.", show_en: "The datasheet points and the line \\(f_0+K_vV\\); below – the datasheet's deviation from the line.", check: "\\(f_0\\) ו-\\(K_v\\) בכותרת.", check_en: "\\(f_0\\) and \\(K_v\\) in the title." },
      { n: 2, part: 1, kind: "graph", t: "VCO בזמן ובתדר (סימולציה)", t_en: "VCO in time and frequency (simulation)", set: "vco_lab · section 3",
        show: "Vtune ו-f(t), הסינוס בתחילת הסריקה ובסופה, והספקטרום של הסריקה.", show_en: "Vtune and f(t), the sine at the start and the end of the sweep, and the spectrum of the sweep.", check: "זמן המחזור בהתחלה ובסוף.", check_en: "The period at the start and at the end." },
      { n: 3, part: 1, kind: "gui", t: "מודל ה-Simulink והתוצאה", t_en: "The Simulink model and its result", set: "vco_simulink",
        show: "צילום המודל, ו-f מול V.", show_en: "A picture of the model, and f versus V.", check: "התאמה לאיור 1.", check_en: "Agreement with Figure 1." },
      { n: 4, part: 2, kind: "spec", t: "הקו של ה-VCO בנתח", t_en: "The VCO line on the analyzer", set: "Vmin · Span 1 MHz · RBW 10 kHz",
        show: "קו אחד, עם Marker על השיא.", show_en: "One line, with a marker on the peak.", check: "תדר ועוצמה מול ה-datasheet.", check_en: "Frequency and power versus the datasheet." },
      { n: 5, part: 2, kind: "graph", t: "תיאוריה מול מדידה", t_en: "Theory versus measurement", set: "vco_lab · section 4",
        show: "הקו התיאורטי, המדידות וההתאמה שלהן, והסטייה בכל נקודה.", show_en: "The theoretical line, the measurements and their fit, and the deviation at each point.", check: "\\(K_v\\) שנמדד מול התיאורטי, באחוזים.", check_en: "Measured versus theoretical \\(K_v\\), in percent." },
      { n: 6, part: 3, kind: "scope", t: "ה-VCO בסקופ", t_en: "The VCO on the scope", set: "Vmin ו-Vmax · CH1",
        show: "שני צילומים של מה שהסקופ הציג בפועל – גם אם זה לא סינוס – ולידם האיור של vco_lab סעיף 5.", show_en: "Two screenshots of what the scope really showed – even if it is not a sine – and next to them the figure from vco_lab section 5.", check: "התדר וה-Vpp מול הנתח והחישוב.", check_en: "The frequency and the Vpp versus the analyzer and the calculation." },
      { n: 7, part: 4, kind: "graph", t: "ניחות הכבלים", t_en: "Cable attenuation", set: "vco_lab · section 6",
        show: "הניחות ב-dB/m של כל כבל כפונקציה של התדר.", show_en: "The attenuation in dB/m of each cable versus frequency.", check: "מול ה-datasheet של הכבל.", check_en: "Versus the cable datasheet." },
    ],

    tables: [
      { id: "dut", title: "טבלה 1 – ה-VCO שלכם", title_en: "Table 1 – your VCO",
        lead: "מהמדבקה ומה-datasheet, והתוצאה של vco_lab סעיף 2.", lead_en: "From the label and the datasheet, and the result of vco_lab section 2.",
        rowHead: ["פרמטר", "Parameter"],
        cols: [["ערך", "Value", "text"], ["יחידות", "Units", "text"]],
        rows: [["דגם", "Model"], ["תחום תדרים מובטח (מדבקה)", "Guaranteed range (label)"], ["Vcc (טיפוסי / מקסימום)", "Vcc (typical / max)"], ["טווח Vtune: ‏Vmin–Vmax", "Vtune range: Vmin–Vmax"], ["Vtune מקסימלי מותר", "Absolute max Vtune"], ["הספק מוצא (datasheet)", "Output power (datasheet)"], ["⁦f₀⁩ (חישוב)", "f₀ (computed)"], ["⁦K_v⁩ (חישוב)", "K_v (computed)"], ["מספר נקודות N וצעד ΔV", "Number of points N and step ΔV"]] },
      { id: "fv", title: "טבלה 2 – מישור התדר: f כפונקציה של Vtune", title_en: "Table 2 – frequency domain: f versus Vtune",
        lead: "שורה לכל נקודה בתוכנית (10–15 נקודות; שורות מיותרות משאירים ריקות). 'Vtune בספק' – מהתוכנית, 'V נמדד' – מהמולטימטר. עמודת 'תיאוריה' – \\(f_0+K_vV\\).", lead_en: "One row per point in your plan (10–15 points; leave extra rows empty). 'Vtune set' – from the plan, 'V measured' – from the multimeter. The 'theory' column – \\(f_0+K_vV\\).",
        rowHead: ["נקודה", "Point"],
        cols: [["Vtune בספק [V]", "Vtune set [V]", "num"], ["V נמדד [V]", "V measured [V]", "num"], ["f נמדד [MHz]", "f measured [MHz]", "num"], ["P [dBm]", "P [dBm]", "num"], ["f תיאוריה [MHz]", "f theory [MHz]", "num"], ["סטייה [MHz]", "Deviation [MHz]", "num"]],
        rows: [["1", "1"], ["2", "2"], ["3", "3"], ["4", "4"], ["5", "5"], ["6", "6"], ["7", "7"], ["8", "8"], ["9", "9"], ["10", "10"], ["11", "11"], ["12", "12"], ["13", "13"], ["14", "14"], ["15", "15"]] },
      { id: "scope", title: "טבלה 3 – מישור הזמן: אותה סריקה בסקופ", title_en: "Table 3 – time domain: the same sweep on the scope",
        lead: "בכל Vtune: מה הסקופ מראה, ולידו התדר מהנתח (טבלה 2). בעמודה האחרונה – ההגדרות שבהן השתמשתם.", lead_en: "At each Vtune: what the scope shows, and next to it the analyzer frequency (Table 2). In the last column – the settings you used.",
        rowHead: ["Vtune [V]", "Vtune [V]"],
        cols: [["f נתח [MHz]", "f analyzer [MHz]", "num"], ["f סקופ [MHz]", "f scope [MHz]", "num"], ["מחזור סקופ [ns]", "Period scope [ns]", "num"], ["Vpp סקופ [mV]", "Vpp scope [mV]", "num"], ["הגדרות הסקופ", "Scope settings", "text"]],
        rows: [["Vmin", "Vmin"], ["אמצע הטווח", "Middle"], ["Vmax", "Vmax"], ["אחרי שינוי הגדרות", "After changing settings"]] },
      { id: "cable", title: "טבלה 4 – עוצמה וניחות", title_en: "Table 4 – power and attenuation",
        lead: "אותו VCO, אותם מתחים – רק מה שבין ה-VCO לנתח משתנה. הניחות: \\(A = P_{ref}-P_{cable}\\).", lead_en: "Same VCO, same voltages – only what is between the VCO and the analyzer changes. The attenuation: \\(A = P_{ref}-P_{cable}\\).",
        rowHead: ["מדידה", "Measurement"],
        cols: [["אורך [m]", "Length [m]", "num"], ["P ב-Vmin [dBm]", "P at Vmin [dBm]", "num"], ["P באמצע [dBm]", "P at middle [dBm]", "num"], ["P ב-Vmax [dBm]", "P at Vmax [dBm]", "num"]],
        rows: [["ייחוס (בלי כבל)", "Reference (no cable)"], ["כבל SMA", "SMA cable"], ["כבל BNC + מתאמים", "BNC cable + adapters"], ["VCO מעל 1 GHz – ייחוס", "VCO above 1 GHz – reference"], ["VCO מעל 1 GHz – SMA", "VCO above 1 GHz – SMA"], ["VCO מעל 1 GHz – BNC", "VCO above 1 GHz – BNC"]] },
    ],

    report: {
      lead: "דוח מסודר וקצר: מי שלא היה במעבדה צריך להבין ממנו איזה VCO בדקתם, מה ציפיתם, מה מדדתם, למה הסקופ והנתח הראו דברים שונים, וכמה כל כבל מחליש. קובץ PDF אחד במודל.",
      lead_en: "A short, organized report: someone who was not in the lab must understand which VCO you tested, what you expected, what you measured, why the scope and the analyzer showed different things, and how much each cable attenuates. One PDF on Moodle.",
      sections: [
        ["עמוד שער", "שם הקורס, שם הניסוי, שמות ומספרי ת״ז, מספר קבוצה, תאריך – ודגם ה-VCO.", "Title page", "Course, experiment name, names and ID numbers, group number, date – and the VCO model."],
        ["מבוא ורקע", "חצי עמוד במילים שלכם: מה זה VCO, ‏\\(f=f_0+K_vV\\), למה הפאזה היא אינטגרל של התדר, הקשר ל-FM, ומה זה dBm וניחות.", "Introduction and background", "Half a page in your own words: what a VCO is, \\(f=f_0+K_vV\\), why the phase is the integral of the frequency, the link to FM, and what dBm and attenuation are."],
        ["תיאוריה וסימולציה", "טבלה 1, החישוב של \\(f_0\\) ו-\\(K_v\\), איורים 1–3.", "Theory and simulation", "Table 1, the calculation of \\(f_0\\) and \\(K_v\\), Figures 1–3."],
        ["מערך ושיטה", "הסכמות, הציוד, וההגדרות של כל מכשיר בכל חלק (Center, ‏Span, ‏RBW, ‏Time/div, Trigger).", "Setup and method", "The diagrams, the equipment, and the settings of each instrument in each part (Center, Span, RBW, Time/div, Trigger)."],
        ["תוצאות", "לפי החלקים: איורים 4–7, טבלאות 2–4, והחישובים של הניחות.", "Results", "Part by part: Figures 4–7, Tables 2–4, and the attenuation calculations."],
        ["דיון", "\\(K_v\\) שנמדד מול התיאוריה ומה גורם לסטייה. מה הסקופ הראה ולמה – עם מספרים (רוחב סרט, קצב דגימה, עכבת כניסה). הניחות של כל כבל מול ה-datasheet שלו, ומתי ההבדל בין BNC ל-SMA חשוב.", "Discussion", "Measured versus theoretical \\(K_v\\) and what causes the deviation. What the scope showed and why – with numbers (bandwidth, sample rate, input impedance). Each cable's attenuation versus its datasheet, and when the difference between BNC and SMA matters."],
        ["מסקנות", "3–5 נקודות קצרות.", "Conclusions", "3–5 short points."],
        ["מקורות", "בסגנון IEEE, למשל: [1] Mini-Circuits, \"ZX95-550A+ Voltage Controlled Oscillator\", datasheet. ‏[2] Keysight, \"N9320B Spectrum Analyzer User's Guide\".", "References", "IEEE style, for example: [1] Mini-Circuits, \"ZX95-550A+ Voltage Controlled Oscillator\", datasheet. [2] Keysight, \"N9320B Spectrum Analyzer User's Guide\"."],
      ],
      style: ["עד 8 עמודים.", "איור – כיתוב מתחת; טבלה – כותרת מעל.", "כל מספר עם יחידות (MHz, ‏MHz/V, ‏dBm, ‏dB/m).", "כותבים במילים שלכם; כל מקור עם הפניה."],
      style_en: ["Up to 8 pages.", "Figures – caption below; tables – title above.", "Every number with units (MHz, MHz/V, dBm, dB/m).", "Write in your own words; cite every source."],
      submit: [
        ["ייצאו ל-PDF (ב-Word: File → Save As → PDF).", "Export to PDF (in Word: File → Save As → PDF)."],
        ["תנו לקובץ שם לפי התבנית:", "Name the file using this pattern:", "Lab_VCO_<ID1>_<ID2>.pdf"],
        ["פתחו את ה-PDF ובדקו שהאיורים קריאים.", "Open the PDF and check that the figures are readable."],
        ["העלו למטלה במודל של הקורס, עד המועד שמופיע שם, וודאו שהסטטוס \"הוגש לציון\".", "Upload it to the assignment on the course Moodle by the deadline shown there, and check the status reads \"Submitted for grading\"."],
      ],
      check: [
        ["עמוד שער מלא, עם דגם ה-VCO", "Complete title page, with the VCO model"],
        ["7 איורים עם כיתוב ומספרים", "7 figures with captions and numbers"],
        ["טבלאות 1–4 מלאות", "Tables 1–4 complete"],
        ["\\(K_v\\) נמדד מול תיאוריה, באחוזים", "Measured versus theoretical \\(K_v\\), in percent"],
        ["הסבר מנומק למה שהסקופ הראה", "A reasoned explanation of what the scope showed"],
        ["ניחות כל כבל ב-dB וב-dB/m, מול ה-datasheet", "Each cable's attenuation in dB and dB/m, versus its datasheet"],
        ["קובץ PDF בשם הנכון, הועלה למודל", "A PDF with the right name, uploaded to Moodle"],
      ],
    },

    files: [
      { file: "VCO_guide_he.pdf", d: "התדריך המלא להדפסה, בעברית.", d_en: "The full printable guide, in Hebrew." },
      { file: "VCO_guide_en.pdf", d: "התדריך המלא להדפסה, באנגלית.", d_en: "The full printable guide, in English." },
      { file: "vco_lab.zip", d: "כל מה שצריך: vco_lab.m ו-vco_simulink.m. פרסו לתיקייה אחת.", d_en: "Everything you need: vco_lab.m and vco_simulink.m. Unzip into one folder." },
      { file: "vco_lab.m", d: "הניסוי ב-6 סעיפים: ה-VCO שלכם, תיאוריה, סימולציה בזמן, המדידות, הסבר הסקופ, וכבלים.", d_en: "The lab in 6 sections: your VCO, theory, time simulation, your measurements, the scope explained, and cables." },
      { file: "vco_simulink.m", d: "בונה את מודל ה-Simulink של ה-VCO, מריץ אותו ושומר צילום לדוח.", d_en: "Builds the VCO Simulink model, runs it and saves a picture for the report." },
    ],
  },
  {
    id: "sdr-intro",
    course: "comm-lab",
    dir: "labs/sdr_spectrum",
    slides: { file: "sdr_intro_slides.pdf", cover: "sdr_intro_slides_cover.jpg", count: 10,
      note: "10 שקפים קצרים לפני הניסוי: מה זה SDR, fc ו-fs, איך קוראים את המסך, רוחב סרט, והשלט של הרכב.",
      note_en: "10 short slides before the pre-lab: what an SDR is, fc and fs, reading the screen, bandwidth, and the car remote (in Hebrew)." },
    title: "ניסוי מקדים: היכרות עם ה-SDR – מה רואים באוויר",
    title_en: "Pre-lab: Meet the SDR – what you can see on the air",
    summary: "החיבור הראשון ל-ADALM-Pluto: קובעים רק תדר מרכזי וקצב דגימה, רואים ספקטרום ו-waterfall, מודדים רוחב סרט של תחנות במישור הזמן והתדר, ומקליטים את השלט של הרכב – בלי לפענח.",
    summary_en: "The first connection to the ADALM-Pluto: set only the center frequency and the sample rate, see a spectrum and a waterfall, measure the bandwidth of stations in time and frequency, and record a car remote – without decoding it.",
    time: "שעה", time_en: "1 hour",
    tags: ["sdr", "spectrum"],
    goals: [
      "להתחבר ל-SDR ולקבוע את שתי ההגדרות הבסיסיות: תדר מרכזי וקצב דגימה.",
      "לקרוא ספקטרום ו-waterfall: איפה יש אות, האם הוא רציף או בפרצים, ובערך כמה הוא רחב.",
      "להכיר את המפה: אילו שירותים נמצאים איפה בספקטרום, ומה מהם אפשר לפענח.",
      "למדוד רוחב סרט של תחנות שונות (FM ועוד) ולצלם כל אחת במישור הזמן ובמישור התדר.",
      "להקליט שלט של רכב או שער ולראות את הלחיצות – בלי לפענח ובלי לשדר.",
    ],
    goals_en: [
      "Connect to the SDR and set the two basic settings: center frequency and sample rate.",
      "Read a spectrum and a waterfall: where there is a signal, whether it is continuous or bursty, and roughly how wide it is.",
      "Learn the map: which services sit where in the spectrum, and which of them can be decoded.",
      "Measure the bandwidth of different stations (FM and more) and capture each one in the time and frequency domains.",
      "Record a car or gate remote and see the presses – without decoding and without transmitting.",
    ],
    equipment: ["ADALM-Pluto עם אנטנה", "כבל micro-USB לנתונים", "מחשב עם MATLAB וחבילת התמיכה ל-ADALM-Pluto", "שלט של רכב או של שער (שלכם)"],
    equipment_en: ["ADALM-Pluto with an antenna", "micro-USB data cable", "Computer with MATLAB and the ADALM-Pluto support package", "A car or gate remote (your own)"],
    prepNote: "הכול בקובץ אחד: <code dir='ltr'>sdr_intro.m</code>. בבית אפשר להריץ אותו <b>בלי רדיו</b> – משנים בשורה הראשונה ל-<code dir='ltr'>USE_PLUTO = false</code> ורואים סימולציה של אותו מסך.",
    prepNote_en: "Everything is in one file: <code>sdr_intro.m</code>. At home you can run it <b>without a radio</b> – change the first line to <code>USE_PLUTO = false</code> and you see a simulation of the same screen.",

    theory: [
      {
        h: "SDR בשני מספרים", h_en: "An SDR in two numbers",
        fig: "pluto_rx.svg",
        body: String.raw`<p><b>SDR</b> (Software Defined Radio) הוא מקלט שהחומרה שלו רק קולטת ודוגמת את האות – וכל השאר נעשה במחשב. בניסוי הזה קובעים רק שני מספרים:</p>
<ul><li><b>תדר מרכזי \(f_c\)</b> – איפה מסתכלים. זה אמצע המסך.</li>
<li><b>קצב דגימה \(f_s\)</b> – כמה רחב מסתכלים. המסך מראה בדיוק \(f_s\).</li></ul>
$$f_c - \tfrac{f_s}{2} \quad \longrightarrow \quad f_c + \tfrac{f_s}{2}$$
<p>דוגמה: \(f_c\) = ⁦433.5 MHz⁩ ו-\(f_s\) = ⁦2 MSPS⁩ ← רואים מ-⁦432.5⁩ עד ⁦434.5 MHz⁩. את ההגבר הרדיו קובע לבד (AGC), אז בינתיים לא צריך לחשוב עליו.</p>
<p class="note">קו קבוע בדיוק באמצע המסך הוא של הרדיו עצמו (DC), לא אות מהאוויר. לכן מכוונים קצת לצד של מה שרוצים לראות.</p>`,
        body_en: String.raw`<p>An <b>SDR</b> (Software Defined Radio) is a receiver whose hardware only picks up and samples the signal – everything else happens in the computer. In this pre-lab you set only two numbers:</p>
<ul><li><b>Center frequency \(f_c\)</b> – where you look. It is the middle of the screen.</li>
<li><b>Sample rate \(f_s\)</b> – how wide you look. The screen shows exactly \(f_s\).</li></ul>
$$f_c - \tfrac{f_s}{2} \quad \longrightarrow \quad f_c + \tfrac{f_s}{2}$$
<p>Example: \(f_c\) = 433.5 MHz and \(f_s\) = 2 MSPS → you see 432.5 to 434.5 MHz. The radio sets the gain by itself (AGC), so you don't need to think about it yet.</p>
<p class="note">A fixed line exactly in the middle of the screen belongs to the radio itself (DC), not to the air. That is why you tune a little to the side of what you want to see.</p>`,
      },
      {
        h: "איך קוראים את המסך", h_en: "How to read the screen",
        fig: "intro_live.png",
        body: String.raw`<p><b>למעלה – ספקטרום:</b> עוצמה כפונקציה של תדר, ברגע הזה. "גבעה" = אות. ככל שהיא רחבה יותר, האות תופס יותר רוחב סרט.</p>
<p><b>למטה – waterfall:</b> כל שורה היא רגע אחד, החדש למעלה, והצבע הוא העוצמה. אות רציף (רדיו, סלולר) הוא פס אנכי קבוע. אות בפרצים (שלט, Wi-Fi) מופיע כמקפים קצרים שבאים והולכים.</p>
<p>באיור (סימולציה): השלט ב-⁦433.92 MHz⁩ בזמן לחיצה, הקו של הרדיו באמצע (⁦433.5 MHz⁩), והעתק חלש שלו בצד השני (image).</p>`,
        body_en: String.raw`<p><b>Top – spectrum:</b> power versus frequency, right now. A "hill" = a signal. The wider it is, the more bandwidth the signal takes.</p>
<p><b>Bottom – waterfall:</b> each row is one moment, newest on top, and the color is the power. A continuous signal (radio, cellular) is a steady vertical stripe. A bursty signal (a remote, Wi-Fi) appears as short dashes that come and go.</p>
<p>In the figure (simulation): the remote at 433.92 MHz while pressed, the radio's own line in the middle (433.5 MHz), and a weak copy of the remote on the other side (the image).</p>`,
      },
      {
        h: "רוחב סרט, במישור הזמן ובמישור התדר", h_en: "Bandwidth, in the time and frequency domains",
        fig: "intro_station.png",
        body: String.raw`<p>סעיף 4 בסקריפט מצלם תחנה אחת בשני מישורים ומודד את רוחב הסרט שלה:</p>
<ul><li><b>במישור הזמן</b> (למעלה): I, ‏Q ו-\(|x|\). מכוונים ⁦300 kHz⁩ מתחת לתחנה, ולכן I ו-Q מסתובבים ב-⁦300 kHz⁩. ב-FM המשרעת \(|x|\) כמעט קבועה – המידע נמצא בתדר ולא בעוצמה.</li>
<li><b>במישור התדר</b> (למטה): הספקטרום, ועליו שני מדדים לרוחב הסרט: <b>‎-26 dB</b> – הרוחב שבו הספקטרום יורד ⁦26 dB⁩ מתחת לשיא (אדום), ו-<b>99%</b> – הרצועה שמכילה 99% מההספק (ירוק).</li></ul>
<p>לתחנת FM מצפים לרוחב לפי כלל קרסון:</p>
$$B \approx 2(\Delta f + W) = 2(75 + 15) = 180\ \text{kHz}$$
<p>בפועל רואים בדרך כלל ⁦150–200 kHz⁩, וזה משתנה עם התוכן. למכשיר קשר PMR446: \(\Delta f\) = ⁦2.5 kHz⁩, \(W\) = ⁦3 kHz⁩ ← בערך ⁦11 kHz⁩.</p>`,
        body_en: String.raw`<p>Section 4 of the script captures one station in two domains and measures its bandwidth:</p>
<ul><li><b>Time domain</b> (top): I, Q and \(|x|\). We tune 300 kHz below the station, so I and Q rotate at 300 kHz. In FM the amplitude \(|x|\) is almost constant – the information is in the frequency, not the strength.</li>
<li><b>Frequency domain</b> (bottom): the spectrum, with two measures of bandwidth: <b>-26 dB</b> – the width where the spectrum drops 26 dB below its peak (red), and <b>99%</b> – the band that holds 99% of the power (green).</li></ul>
<p>For an FM station, Carson's rule predicts:</p>
$$B \approx 2(\Delta f + W) = 2(75 + 15) = 180\ \text{kHz}$$
<p>In practice you usually see 150–200 kHz, and it changes with the content. A PMR446 radio: \(\Delta f\) = 2.5 kHz, \(W\) = 3 kHz → about 11 kHz.</p>`,
      },
      {
        h: "מה יש באוויר – ומה אפשר לפענח", h_en: "What is on the air – and what can be decoded",
        fig: "band_map.png",
        body: String.raw`<ul>
<li><b>שידורי FM</b> (⁦87.5–108 MHz⁩) – אנלוגי, פתוח: אפשר להאזין. דורש רדיו במצב AD9364.</li>
<li><b>תעופה AM</b> (⁦118–137 MHz⁩) ו-<b>PMR446</b> (⁦446 MHz⁩) – דיבור אנלוגי, פתוח.</li>
<li><b>שלטים</b> (⁦433.92 MHz⁩) – דיגיטלי, בפרצים קצרים. משתמשים בקוד מתגלגל (rolling code): <b>רק רואים ומקליטים</b>.</li>
<li><b>ADS-B</b> (⁦1090 MHz⁩) – מטוסים משדרים מיקום, דיגיטלי ופתוח: אפשר לפענח בתוכנה.</li>
<li><b>סלולר (LTE/5G)</b> ו-<b>Wi-Fi</b> (⁦2.4 GHz⁩) – דיגיטלי ומוצפן: רואים את הצורה בלבד.</li>
</ul>
<p class="note">קליטה מותרת בכל תדר. משדרים רק עם רישיון – ובמעבדה הזאת לא משדרים בכלל.</p>`,
        body_en: String.raw`<ul>
<li><b>FM broadcast</b> (87.5–108 MHz) – analog, open: you can listen. Needs the radio in AD9364 mode.</li>
<li><b>Airband AM</b> (118–137 MHz) and <b>PMR446</b> (446 MHz) – analog voice, open.</li>
<li><b>Remotes</b> (433.92 MHz) – digital, short bursts. They use a rolling code: <b>look and record only</b>.</li>
<li><b>ADS-B</b> (1090 MHz) – aircraft broadcast their position, digital and open: it can be decoded in software.</li>
<li><b>Cellular (LTE/5G)</b> and <b>Wi-Fi</b> (2.4 GHz) – digital and encrypted: you see the shape only.</li>
</ul>
<p class="note">Receiving is allowed on any frequency. Transmitting needs a license – and in this lab we do not transmit at all.</p>`,
      },
    ],

    components: [
      { name: "ADALM-Pluto", name_en: "ADALM-Pluto", model: "325 MHz – 3.8 GHz (AD9363)", parts: "1–3",
        role: "הרדיו. מחברים אנטנה לשקע RX ואת הכבל לשקע ה-USB.", role_en: "The radio. Antenna to the RX connector, cable to the USB port.",
        ports: [["RX", "אנטנה", "antenna"], ["USB", "למחשב (השקע עם סמל ה-USB)", "to the computer (the port with the USB symbol)"]],
        tip: "TX לא מחובר. במעבדה הזאת לא משדרים.", tip_en: "TX stays unconnected. We do not transmit in this lab." },
      { name: "שלט של רכב או שער", name_en: "Car or gate remote", model: "433.92 MHz", parts: "3",
        role: "מקור אות שאתם שולטים בו: כל לחיצה היא פרץ קצר של שידור.", role_en: "A signal source you control: every press is a short burst of transmission.",
        ports: [], tip: "רק השלט שלכם, ורק מקליטים. לא משדרים חזרה אות שהוקלט.", tip_en: "Only your own remote, and only record. Never transmit a recorded signal back." },
    ],

    instruments: [
      { h: "הרצה לפי סעיפים", h_en: "Running section by section",
        body: "הקובץ sdr_intro.m מחולק לסעיפים שמתחילים ב-%%. עומדים בתוך סעיף ולוחצים Ctrl+Enter (ב-Mac: Cmd+Enter). כדי להסתכל על תדר אחר: משנים את fc בסעיף 1 ומריצים שוב את סעיפים 1–3.",
        body_en: "The file sdr_intro.m is split into sections that start with %%. Put the cursor inside a section and press Ctrl+Enter (Mac: Cmd+Enter). To look at another frequency: change fc in section 1 and run sections 1–3 again." },
      { h: "אם משהו לא עובד", h_en: "If something does not work",
        body: "'No devices found': בדקו שהכבל בשקע הנכון ושהנורית LED1 מהבהבת, או הריצו sdr_setup_check. 'Radio busy': הריצו release(rx). תדר מתחת ל-325 MHz לא עובד: הרדיו במצב AD9363 – זה תקין לניסוי הזה.",
        body_en: "'No devices found': check the cable is in the right port and LED1 blinks, or run sdr_setup_check. 'Radio busy': run release(rx). A frequency below 325 MHz fails: the radio is in AD9363 mode – that is fine for this pre-lab." },
    ],

    prep: [
      { q: "המקלט מכוון ל-\\(f_c\\) = 433.5 MHz עם \\(f_s\\) = 2 MSPS. איזה תחום תדרים רואים? האם שלט ב-433.92 MHz יופיע על המסך, ובאיזה צד של המרכז?",
        q_en: "The receiver is tuned to \\(f_c\\) = 433.5 MHz with \\(f_s\\) = 2 MSPS. Which frequency range do you see? Will a remote at 433.92 MHz appear, and on which side of the center?", items: [], items_en: [] },
      { q: "רוצים לראות את כל רצועת ה-Wi-Fi, 2400–2483.5 MHz, בתמונה אחת. איזה \\(f_c\\) ואיזה \\(f_s\\) מינימלי צריך?",
        q_en: "You want to see the whole Wi-Fi band, 2400–2483.5 MHz, in one picture. Which \\(f_c\\) and which minimum \\(f_s\\) do you need?", items: [], items_en: [] },
      { q: "לפי כלל קרסון, מה רוחב הסרט הצפוי של תחנת FM (\\(\\Delta f\\) = 75 kHz, \\(W\\) = 15 kHz) ושל מכשיר קשר PMR446 (\\(\\Delta f\\) = 2.5 kHz, \\(W\\) = 3 kHz)?",
        q_en: "Using Carson's rule, what bandwidth do you expect for an FM station (\\(\\Delta f\\) = 75 kHz, \\(W\\) = 15 kHz) and for a PMR446 radio (\\(\\Delta f\\) = 2.5 kHz, \\(W\\) = 3 kHz)?", items: [], items_en: [] },
      { q: "לפי המפה למעלה: לאילו שירותים אפשר להאזין או לפענח, ואילו אפשר רק לראות? למה?",
        q_en: "Using the map above: which services can you listen to or decode, and which can you only see? Why?", items: [], items_en: [] },
    ],

    parts: [
      {
        title: "חלק 1 – חיבור (5 דק׳)", title_en: "Part 1 – Connect (5 min)",
        goal: "מחברים את הרדיו וקובעים את שני המספרים.", goal_en: "Connect the radio and set the two numbers.",
        steps: [
          { do: "חברו אנטנה ל-RX ואת הכבל ל-USB. חכו כ-20 שניות עד ש-LED1 מהבהב.", do_en: "Connect the antenna to RX and the cable to USB. Wait about 20 s until LED1 blinks." },
          { do: "פתחו את sdr_intro.m והריצו את סעיפים 1 ו-2.", do_en: "Open sdr_intro.m and run sections 1 and 2.",
            set: [["fc", "433.5 MHz", "433.5 MHz"], ["fs", "2 MSPS", "2 MSPS"]],
            q: ["איזה תחום תדרים MATLAB הדפיס? האם הוא מתאים לחישוב בשאלת הכנה 1?"], q_en: ["Which frequency range did MATLAB print? Does it match your answer to preparation question 1?"] },
        ],
      },
      {
        title: "חלק 2 – מסתכלים על האוויר (15 דק׳)", title_en: "Part 2 – Look at the air (15 min)",
        goal: "משנים רק את fc (ולפעמים את fs) ומגלים מה יש בכל מקום.", goal_en: "Change only fc (and sometimes fs) and find out what is in each place.",
        steps: [
          { do: "הריצו את סעיף 3 (30 שניות של ספקטרום ו-waterfall חיים). מה רואים ב-⁦433.5 MHz⁩ כשאף אחד לא לוחץ על שלט?", do_en: "Run section 3 (30 seconds of live spectrum and waterfall). What do you see at 433.5 MHz when nobody presses a remote?",
            q: ["מצאו את הקו של הרדיו באמצע המסך. איך יודעים שהוא לא אות מהאוויר?"], q_en: ["Find the radio's line in the middle of the screen. How do you know it is not a signal from the air?"] },
          { do: "עברו בין התדרים: בכל פעם שנו את fc ו-fs בסעיף 1 והריצו שוב את סעיפים 1–3. האיור נשמר לבד כ-live_<fc>MHz.png.", do_en: "Go through the frequencies: each time change fc and fs in section 1 and run sections 1–3 again. The figure is saved by itself as live_<fc>MHz.png.",
            set: [["PMR446", "fc 446.1 MHz · fs 1 MSPS", "fc 446.1 MHz · fs 1 MSPS"], ["ADS-B", "fc 1089 MHz · fs 4 MSPS", "fc 1089 MHz · fs 4 MSPS"], ["LTE", "fc 1842 MHz · fs 20 MSPS", "fc 1842 MHz · fs 20 MSPS"], ["Wi-Fi", "fc 2437 MHz · fs 20 MSPS", "fc 2437 MHz · fs 20 MSPS"]],
            fig: [1, 2],
            q: ["באיזה תדר יש אות רציף, ובאיזה אות בפרצים?", "בערך כמה רחב כל אות? (קראו מציר התדר)"], q_en: ["Where is there a continuous signal, and where a bursty one?", "Roughly how wide is each signal? (read it from the frequency axis)"] },
        ],
      },
      {
        title: "חלק 3 – רוחב סרט של תחנות: זמן ותדר (15 דק׳)", title_en: "Part 3 – Bandwidth of stations: time and frequency (15 min)",
        goal: "מצלמים שלוש תחנות במישור הזמן ובמישור התדר ומודדים את רוחב הסרט של כל אחת.", goal_en: "Capture three stations in the time and frequency domains and measure the bandwidth of each one.",
        diagram: "intro_station.png",
        steps: [
          { do: "בסעיף 4 קבעו את fStation לתחנת FM חזקה והריצו אותו. האיור נשמר לבד כ-station_<f>MHz.png, והמדידה מודפסת.", do_en: "In section 4 set fStation to a strong FM station and run it. The figure is saved by itself as station_<f>MHz.png, and the measurement is printed.",
            set: [["fStation", "FM: ⁦87.5–108 MHz⁩ (AD9364) · אחרת PMR446: ⁦446.05625 MHz⁩", "FM: 87.5–108 MHz (AD9364) · else PMR446: 446.05625 MHz"]],
            fig: [3], table: true,
            q: ["מה רואים במישור הזמן? למה \\(|x|\\) כמעט קבוע?", "מה רוחב הסרט ב-‎-⁦26 dB⁩ וב-99%? השוו לקרסון (שאלת הכנה 3)."], q_en: ["What do you see in the time domain? Why is \\(|x|\\) almost constant?", "What is the -26 dB and the 99% bandwidth? Compare with Carson (preparation question 3)."] },
          { do: "חזרו על סעיף 4 עם עוד שתי תחנות: אחת חלשה, ואחת מסוג אחר (למשל PMR446 או תחנת FM נוספת).", do_en: "Repeat section 4 with two more stations: a weak one, and one of another kind (for example PMR446 or another FM station).",
            fig: [4, 5], table: true,
            q: ["למה תחנה חלשה נראית צרה יותר?", "במה שונה ה-PMR446 מתחנת FM, בזמן ובתדר?"], q_en: ["Why does a weak station look narrower?", "How does PMR446 differ from an FM station, in time and in frequency?"] },
        ],
      },
      {
        title: "חלק 4 – מקליטים שלט (15 דק׳)", title_en: "Part 4 – Record a remote (15 min)",
        goal: "רואים את השלט באוויר, מקליטים שלוש שניות ומסתכלים על הלחיצות. לא מפענחים ולא משדרים.", goal_en: "See the remote on the air, record three seconds and look at the presses. No decoding, no transmitting.",
        steps: [
          { do: "החזירו את fc ל-⁦433.5 MHz⁩ והריצו את סעיפים 1–3. בזמן שהמסך רץ, לחצו על השלט ליד האנטנה.", do_en: "Set fc back to 433.5 MHz and run sections 1–3. While the screen runs, press the remote near the antenna.",
            fig: [6], q: ["באיזה תדר מופיע השלט? (אם לא רואים כלום – אולי השלט ב-315 או ב-⁦868 MHz⁩: נסו)", "איך נראית לחיצה ב-waterfall?"], q_en: ["At which frequency does the remote appear? (If you see nothing – the remote may be at 315 or 868 MHz: try)", "What does a press look like in the waterfall?"] },
          { do: "הריצו את סעיף 5: לחצו Enter ואז לחצו על השלט פעם או פעמיים במשך 3 השניות. ההקלטה נשמרת ב-my_recording.mat.", do_en: "Run section 5: press Enter, then press the remote once or twice during the 3 seconds. The recording is saved to my_recording.mat." },
          { do: "הריצו את סעיף 6 והסתכלו על ההקלטה. הגדילו (zoom) על לחיצה אחת. האיור נשמר כ-remote_recording.png.", do_en: "Run section 6 and look at the recording. Zoom in on one press. The figure is saved as remote_recording.png.",
            fig: [7], q: ["כמה זמן נמשכת לחיצה? כמה פעמים חוזר בה אותו \"מקטע\"?", "השלט משנה את הקוד בכל לחיצה (rolling code). למה זה מונע ממישהו להקליט ולשדר חזרה?"], q_en: ["How long does a press last? How many times does the same \"burst\" repeat inside it?", "The remote changes its code with every press (rolling code). Why does that stop someone from recording and transmitting it back?"] },
          { do: "הריצו את סעיף 7 – שחרור הרדיו. סיימתם.", do_en: "Run section 7 – release the radio. Done." },
        ],
      },
    ],

    figRules: ["כל איור ממוספר ועם כיתוב: מה רואים, ובאיזה fc ו-fs.", "הסקריפט שומר את האיורים כ-PNG בתיקייה שלכם – משתמשים בהם כמו שהם.", "ליד כל איור: משפט אחד עם מספר (תדר, רוחב, משך)."],
    figRules_en: ["Every figure is numbered and has a caption: what it shows, and at which fc and fs.", "The script saves the figures as PNG in your folder – use them as they are.", "Next to every figure: one sentence with a number (frequency, width, duration)."],
    figures: [
      { n: 1, part: 2, kind: "graph", t: "אות רציף", t_en: "A continuous signal", set: "LTE · fc 1842 MHz · fs 20 MSPS",
        show: "ספקטרום ו-waterfall עם פס קבוע.", show_en: "Spectrum and waterfall with a steady stripe.", check: "רוחב משוער של האות.", check_en: "The approximate width of the signal." },
      { n: 2, part: 2, kind: "graph", t: "אות בפרצים", t_en: "A bursty signal", set: "Wi-Fi 2437 MHz / ADS-B 1089 MHz",
        show: "waterfall עם מקפים קצרים.", show_en: "A waterfall with short dashes.", check: "מה ההבדל מאיור 1?", check_en: "How does it differ from Figure 1?" },
      { n: 3, part: 3, kind: "graph", t: "תחנה 1 – זמן ותדר", t_en: "Station 1 – time and frequency", set: "sdr_intro · section 4",
        show: "I, Q ו-|x| בזמן; ספקטרום עם רוחב ‎-⁦26 dB⁩ ו-99%.", show_en: "I, Q and |x| in time; spectrum with the -26 dB and 99% widths.", check: "הרוחב מול קרסון.", check_en: "The width versus Carson." },
      { n: 4, part: 3, kind: "graph", t: "תחנה 2 (חלשה) – זמן ותדר", t_en: "Station 2 (weak) – time and frequency", set: "sdr_intro · section 4",
        show: "כמו איור 3.", show_en: "As in Figure 3.", check: "למה הרוחב שנמדד קטן יותר?", check_en: "Why is the measured width smaller?" },
      { n: 5, part: 3, kind: "graph", t: "תחנה 3 (סוג אחר) – זמן ותדר", t_en: "Station 3 (another kind) – time and frequency", set: "sdr_intro · section 4",
        show: "כמו איור 3.", show_en: "As in Figure 3.", check: "ההבדל מ-FM בזמן ובתדר.", check_en: "The difference from FM in time and frequency." },
      { n: 6, part: 4, kind: "graph", t: "השלט בזמן לחיצה", t_en: "The remote while pressed", set: "fc 433.5 MHz · fs 2 MSPS",
        show: "השלט ב-⁦433.92 MHz⁩ והקו של הרדיו באמצע.", show_en: "The remote at 433.92 MHz and the radio's line in the middle.", check: "תדר השלט מול הצפוי.", check_en: "The remote's frequency versus the expected one." },
      { n: 7, part: 4, kind: "graph", t: "הקלטת השלט", t_en: "The remote recording", set: "sdr_intro · section 6",
        show: "תדר מול זמן, ועוצמה מול זמן.", show_en: "Frequency versus time, and strength versus time.", check: "משך לחיצה ומספר החזרות.", check_en: "Press length and number of repeats." },
    ],

    tables: [
      { id: "map", title: "טבלה 1 – מה מצאתם באוויר", title_en: "Table 1 – what you found on the air",
        lead: "שורה לכל תדר שבדקתם בחלק 2. נשמר בדפדפן; אפשר להוריד כ-CSV.", lead_en: "One row per frequency you checked in Part 2. Saved in your browser; download as CSV.",
        rowHead: ["שירות", "Service"],
        cols: [["fc [MHz]", "fc [MHz]", "num"], ["fs [MSPS]", "fs [MSPS]", "num"], ["רציף / בפרצים", "Continuous / bursty", "text"], ["רוחב משוער [kHz]", "Approx. width [kHz]", "num"], ["אפשר לפענח?", "Decodable?", "text"]],
        rows: [["שלט 433.92", "Remote 433.92"], ["PMR446", "PMR446"], ["ADS-B", "ADS-B"], ["LTE", "LTE"], ["Wi-Fi", "Wi-Fi"]] },
      { id: "bw", title: "טבלה 2 – רוחב הסרט של התחנות", title_en: "Table 2 – the bandwidth of the stations",
        lead: "מהמדידה של סעיף 4. בעמודת 'צפוי' – לפי קרסון.", lead_en: "From the section 4 measurement. In the 'expected' column – from Carson.",
        rowHead: ["תחנה", "Station"],
        cols: [["תדר [MHz]", "Freq [MHz]", "num"], ["סוג", "Type", "text"], ["-26 dB [kHz]", "-26 dB [kHz]", "num"], ["99% [kHz]", "99% [kHz]", "num"], ["צפוי [kHz]", "Expected [kHz]", "num"], ["SNR [dB]", "SNR [dB]", "num"]],
        rows: [["תחנה 1", "Station 1"], ["תחנה 2 (חלשה)", "Station 2 (weak)"], ["תחנה 3 (סוג אחר)", "Station 3 (another kind)"]] },
    ],

    report: {
      lead: "דוח מסודר וקצר: מי שלא היה במעבדה צריך להבין ממנו מה עשיתם, מה ראיתם ומה זה אומר. קובץ PDF אחד במודל.",
      lead_en: "A short, organized report: someone who was not in the lab must understand what you did, what you saw and what it means. One PDF on Moodle.",
      sections: [
        ["עמוד שער", "שם הקורס, שם הניסוי, שמות ומספרי ת״ז, מספר קבוצה ותאריך.", "Title page", "Course, experiment name, names and ID numbers, group number and date."],
        ["מבוא ורקע", "חצי עמוד במילים שלכם: מה זה SDR, מה קובעים fc ו-fs, ומה מודדים רוחב סרט (‎-⁦26 dB⁩, ‏99%, קרסון).", "Introduction and background", "Half a page in your own words: what an SDR is, what fc and fs set, and how bandwidth is measured (-26 dB, 99%, Carson)."],
        ["מערך ושיטה", "הציוד, והגדרות כל מדידה (fc, ‏fs) בטבלה קטנה.", "Setup and method", "The equipment, and the settings of every measurement (fc, fs) in a small table."],
        ["תוצאות", "לפי החלקים: איורים 1–7 עם כיתוב, טבלאות 1 ו-2, והתשובות לשאלות שמסומנות 'לדוח'.", "Results", "Part by part: Figures 1–7 with captions, Tables 1 and 2, and the answers to the questions marked 'for the report'."],
        ["דיון", "רוחב הסרט שמדדתם מול קרסון, באחוזים. מה ההבדל בין רציף לפרצים, ובין FM ל-PMR במישור הזמן והתדר. מה אפשר לפענח ומה לא – ולמה.", "Discussion", "Your measured bandwidth versus Carson, in percent. The difference between continuous and bursty, and between FM and PMR in time and frequency. What can and cannot be decoded – and why."],
        ["מסקנות", "3–5 נקודות קצרות.", "Conclusions", "3–5 short points."],
        ["מקורות", "בסגנון IEEE, למשל: [1] Analog Devices, \"ADALM-PLUTO SDR Active Learning Module\". ‏[2] MathWorks, \"Communications Toolbox Support Package for ADALM-Pluto Radio\".", "References", "IEEE style, for example: [1] Analog Devices, \"ADALM-PLUTO SDR Active Learning Module\". [2] MathWorks, \"Communications Toolbox Support Package for ADALM-Pluto Radio\"."],
      ],
      style: ["עד 6 עמודים.", "איור – כיתוב מתחת; טבלה – כותרת מעל.", "כל מספר עם יחידות (MHz, kHz, dB).", "כותבים במילים שלכם; כל מקור עם הפניה."],
      style_en: ["Up to 6 pages.", "Figures – caption below; tables – title above.", "Every number with units (MHz, kHz, dB).", "Write in your own words; cite every source."],
      submit: [
        ["ייצאו ל-PDF (ב-Word: File → Save As → PDF).", "Export to PDF (in Word: File → Save As → PDF)."],
        ["תנו לקובץ שם לפי התבנית:", "Name the file using this pattern:", "Lab_SDR0_<ID1>_<ID2>.pdf"],
        ["פתחו את ה-PDF ובדקו שהאיורים קריאים.", "Open the PDF and check that the figures are readable."],
        ["העלו למטלה במודל של הקורס, עד המועד שמופיע שם, וודאו שהסטטוס \"הוגש לציון\".", "Upload it to the assignment on the course Moodle by the deadline shown there, and check the status reads \"Submitted for grading\"."],
      ],
      check: [
        ["עמוד שער מלא", "Complete title page"],
        ["7 איורים עם כיתוב ומספרים", "7 figures with captions and numbers"],
        ["טבלאות 1 ו-2 מלאות", "Tables 1 and 2 complete"],
        ["השוואה לקרסון באחוזים", "Comparison with Carson in percent"],
        ["תשובות לכל השאלות", "Answers to every question"],
        ["קובץ PDF בשם הנכון, הועלה למודל", "A PDF with the right name, uploaded to Moodle"],
      ],
    },

    files: [
      { file: "sdr_intro_lab.zip", d: "כל מה שצריך: sdr_intro.m, מדידת רוחב הסרט והסימולטור. פרסו לתיקייה אחת.", d_en: "Everything you need: sdr_intro.m, the bandwidth measurement and the simulator. Unzip into one folder." },
      { file: "sdr_intro.m", d: "הניסוי כולו בקובץ אחד, ב-7 סעיפים: הגדרות, חיבור, צפייה חיה, מדידת תחנה, הקלטה, הצגת ההקלטה ושחרור.", d_en: "The whole pre-lab in one file, 7 sections: settings, connect, live view, measure a station, record, show the recording and release." },
      { file: "sdr_measure_bw.m", d: "מודד רוחב סרט: ‎-⁦26 dB⁩ ו-99%.", d_en: "Measures bandwidth: -26 dB and 99%." },
      { file: "sdr_setup_check.m", d: "אם הרדיו לא מתחבר: בודק את MATLAB, את חבילת התמיכה ואת הרדיו.", d_en: "If the radio does not connect: checks MATLAB, the support package and the radio." },
    ],
  },
  {
    id: "sdr",
    course: "comm-lab",
    dir: "labs/sdr_spectrum",
    title: "מעבדת SDR – מה יש באוויר? רוחב סרט של אותות אמיתיים",
    title_en: "SDR lab – What is on the air? The bandwidth of real signals",
    summary: "עם ADALM-Pluto ו-MATLAB סורקים את הספקטרום, לומדים מה כל פרמטר של ה-SDR עושה ומה המגבלות שלו, מאזינים לתחנת FM ומודדים את רוחב הסרט של אותות אנלוגיים ודיגיטליים.",
    summary_en: "With an ADALM-Pluto and MATLAB you scan the spectrum, learn what every SDR parameter does and where its limits are, listen to an FM station and measure the bandwidth of analog and digital signals.",
    time: "שעה במעבדה + חצי שעה הכנה", time_en: "1 hour in the lab + 30 min preparation",
    tags: ["sdr", "fm", "spectrum"],
    goals: [
      "להבין את מבנה מקלט ה-SDR ואת הפרמטרים שלו: תדר מרכזי, קצב דגימה, גודל FFT והגבר.",
      "לראות בעיניים את המגבלות: רוחב התמונה, רזולוציה, רצפת רעש, רוויה של ה-ADC, ה-DC spike וה-image.",
      "לסרוק את רצועת ה-FM, למדוד רוחב סרט של תחנה ולהאזין לה – כולל הפירוק של אות ה-MPX.",
      "להשוות צורת ספקטרום של אותות אנלוגיים (FM, AM) ודיגיטליים (LTE, Wi-Fi, ADS-B) ולמדוד את רוחב הסרט שלהם.",
    ],
    goals_en: [
      "Understand the structure of an SDR receiver and its parameters: center frequency, sample rate, FFT size and gain.",
      "See the limits with your own eyes: span, resolution, noise floor, ADC saturation, the DC spike and the image.",
      "Scan the FM band, measure the bandwidth of a station and listen to it – including the parts of the MPX signal.",
      "Compare the spectrum shapes of analog (FM, AM) and digital (LTE, Wi-Fi, ADS-B) signals and measure their bandwidth.",
    ],
    equipment: ["ADALM-Pluto עם 2 אנטנות", "כבל micro-USB לנתונים", "מחשב עם MATLAB R2021a ומעלה, Communications Toolbox וחבילת התמיכה ל-ADALM-Pluto", "קבצי המעבדה (ZIP למטה)"],
    equipment_en: ["ADALM-Pluto with 2 antennas", "micro-USB data cable", "Computer with MATLAB R2021a or newer, Communications Toolbox and the ADALM-Pluto support package", "The lab files (ZIP below)"],
    prepNote: "את כל התוכנות אפשר להריץ בבית <b>בלי רדיו</b>: הורידו את ה-ZIP, פתחו ב-MATLAB והריצו <code dir='ltr'>sdr_spectrum_explorer</code>. הסימולטור מייצר את אותם אותות ואת אותן מגבלות (רעש, רוויה, DC spike) כמו הרדיו האמיתי.",
    prepNote_en: "You can run all the software at home <b>without a radio</b>: download the ZIP, open MATLAB and run <code>sdr_spectrum_explorer</code>. The simulator produces the same signals and the same limits (noise, saturation, DC spike) as the real radio.",

    theory: [
      {
        h: "מה זה SDR, ומה קורה בתוך ה-Pluto", h_en: "What an SDR is, and what happens inside the Pluto",
        fig: "pluto_rx.svg",
        body: String.raw`<p>ב-<b>Software Defined Radio</b> רק החלק הראשון של המקלט הוא חומרה: מגבר (LNA), מערבל שמוריד את האות לסביבת ⁦0 Hz⁩, מסנן ו-ADC. כל השאר – סינון, גילוי, פענוח – נעשה בתוכנה, ולכן אותו רדיו יכול לקלוט FM, LTE או מכ״ם.</p>
<p>ה-Pluto הוא <b>מקלט המרה ישירה</b> (zero-IF): המתנד המקומי (LO) מכוון לתדר המרכזי \(f_c\), ושני מערבלים – עם \(\cos\) ועם \(\sin\) – נותנים שני ערוצים, I ו-Q. יחד הם אות מרוכב אחד:</p>
$$x[n] = I[n] + jQ[n],\qquad s_{RF}(t) = \mathrm{Re}\{x(t)\,e^{j2\pi f_c t}\}$$
<p>כלומר הספקטרום של \(x\) הוא הספקטרום של האוויר, מוזז ב-\(f_c\): קו בתדר \(f_{RF}\) מופיע ב-\(f_{bb} = f_{RF} - f_c\). בגלל שהאות מרוכב, יש לו תדרים חיוביים <b>ושליליים</b> שונים זה מזה – ולכן רואים את כל הרצועה \(f_c \pm f_s/2\), ברוחב \(f_s\) שלם (ולא \(f_s/2\) כמו בדגימה ממשית).</p>
<p>בתרשים מסומנים בכתום ארבעת הפרמטרים שנותנים ל-<code dir="ltr">comm.SDRRxPluto</code>, ליד החלק במקלט שהם קובעים.</p>`,
        body_en: String.raw`<p>In a <b>Software Defined Radio</b> only the first part of the receiver is hardware: an amplifier (LNA), a mixer that brings the signal down to around 0 Hz, a filter and an ADC. Everything else – filtering, detection, decoding – is software, so the same radio can receive FM, LTE or radar.</p>
<p>The Pluto is a <b>direct-conversion</b> (zero-IF) receiver: the local oscillator (LO) is tuned to the center frequency \(f_c\), and two mixers – with \(\cos\) and with \(\sin\) – give two channels, I and Q. Together they form one complex signal:</p>
$$x[n] = I[n] + jQ[n],\qquad s_{RF}(t) = \mathrm{Re}\{x(t)\,e^{j2\pi f_c t}\}$$
<p>So the spectrum of \(x\) is the spectrum of the air shifted by \(f_c\): a line at \(f_{RF}\) appears at \(f_{bb} = f_{RF} - f_c\). Because the signal is complex, its positive and <b>negative</b> frequencies are different – so you see the whole band \(f_c \pm f_s/2\), a full \(f_s\) wide (not \(f_s/2\) as with real sampling).</p>
<p>The diagram marks in orange the four parameters you give <code>comm.SDRRxPluto</code>, next to the part of the receiver they control.</p>`,
      },
      {
        h: "ארבעת הפרמטרים, ומה כל אחד קובע", h_en: "The four parameters, and what each one sets",
        fig: "band_map.png",
        body: String.raw`<ol>
<li><b>CenterFrequency</b> \(f_c\) – אמצע התמונה. במצב המקורי (AD9363) הטווח ⁦325 MHz–3.8 GHz⁩; במצב AD9364 – ⁦70 MHz–6 GHz⁩, וזה מה שצריך בשביל רצועת ה-FM.</li>
<li><b>BasebandSampleRate</b> \(f_s\) – רוחב התמונה. ה-Pluto דוגם עד ⁦61.44 MSPS⁩, אבל דרך USB 2.0 עובר ברצף רק בערך ⁦4 MSPS⁩. מעל זה הלכידות עדיין טובות לספקטרום, אבל יש "חורים" בין מסגרות (overflow) – אסור לרצף אודיו.</li>
<li><b>SamplesPerFrame</b> \(N\) = גודל ה-FFT – הרזולוציה. כל bin רוחבו \(f_s/N\), וזמן הלכידה \(N/f_s\). רזולוציה טובה בתדר = לכידה ארוכה בזמן.</li>
<li><b>Gain</b> (⁦0–71 dB⁩) – כמה מגבירים לפני ה-ADC. מעט מדי: האותות החלשים נבלעים ברעש של ה-ADC. יותר מדי: ה-ADC נכנס לרוויה, ומופיעים אותות שלא קיימים.</li>
</ol>
$$\text{span} = f_s,\qquad \Delta f_{bin} = \frac{f_s}{N},\qquad RBW_{Hann} \approx 1.5\,\frac{f_s}{N},\qquad T = \frac{N}{f_s}$$
<p>ל-ADC של 12 ביט יש תחום דינמי של בערך \(6.02\cdot 12 + 1.76 \approx 74\) dB. כדי לנצל אותו, מכוונים את ההגבר כך שהאות החזק ביותר יגיע ל-⁦10–20 dB⁩ מתחת ל-full scale (⁦0 dBFS⁩).</p>
<p class="note">רצפת הרעש ב-dBFS לכל bin תלויה ב-\(N\): הרעש מתפזר על כל ה-bins, ולכן כשמכפילים את \(N\) הרעש בכל bin יורד ב-⁦3 dB⁩ – וקו צר (טון) נשאר באותה רמה. לכן משווים רמות רק באותן הגדרות.</p>`,
        body_en: String.raw`<ol>
<li><b>CenterFrequency</b> \(f_c\) – the middle of the picture. In the original mode (AD9363) the range is 325 MHz–3.8 GHz; in AD9364 mode it is 70 MHz–6 GHz, which you need for the FM band.</li>
<li><b>BasebandSampleRate</b> \(f_s\) – the width of the picture. The Pluto samples up to 61.44 MSPS, but USB 2.0 carries only about 4 MSPS continuously. Above that, captures are still fine for spectra, but there are gaps between frames (overflow) – no continuous audio.</li>
<li><b>SamplesPerFrame</b> \(N\) = the FFT size – the resolution. Each bin is \(f_s/N\) wide and the capture lasts \(N/f_s\). Fine frequency resolution = a long capture in time.</li>
<li><b>Gain</b> (0–71 dB) – how much you amplify before the ADC. Too little: weak signals drown in the ADC noise. Too much: the ADC saturates and signals that do not exist appear.</li>
</ol>
$$\text{span} = f_s,\qquad \Delta f_{bin} = \frac{f_s}{N},\qquad RBW_{Hann} \approx 1.5\,\frac{f_s}{N},\qquad T = \frac{N}{f_s}$$
<p>A 12-bit ADC has a dynamic range of about \(6.02\cdot 12 + 1.76 \approx 74\) dB. To use it, set the gain so the strongest signal sits 10–20 dB below full scale (0 dBFS).</p>
<p class="note">The noise floor in dBFS per bin depends on \(N\): the noise spreads over all bins, so doubling \(N\) lowers the noise in each bin by 3 dB – while a narrow line (a tone) stays at the same level. So compare levels only with the same settings.</p>`,
      },
      {
        h: "מגבלות ותופעות שתראו על המסך", h_en: "Limits and effects you will see on the screen",
        fig: "theory_gain.png", fig2: "theory_dc.png",
        body: String.raw`<ul>
<li><b>DC spike</b> – קו קבוע בדיוק באמצע התמונה: דליפה של ה-LO לכניסה. זה לא אות! הפתרון: <b>offset tuning</b> – מכוונים קצת לצד של האות ומזיזים אותו בחזרה בתוכנה.</li>
<li><b>Image</b> – העתק חלש של אות חזק, בצד השני של המרכז (\(f_c - \Delta\) במקום \(f_c + \Delta\)), כי ערוצי I ו-Q לא מאוזנים בדיוק. בערך ⁦40 dB⁩ מתחת לאות.</li>
<li><b>שוליים</b> – המסננים מנחיתים את ה-10% החיצוניים בכל צד, ואותות קצת מחוץ לתחום יכולים "להתקפל" פנימה (aliasing). סומכים רק על 80% האמצעיים – כך גם עובדת הסריקה (Sweep) בממשק.</li>
<li><b>רוויה (clipping)</b> – כשהאות מגיע ל-⁦0 dBFS⁩, הרצפה עולה ומופיעים קווים מזויפים (מוצרי אי-לינאריות). הממשק מתריע באדום.</li>
<li><b>דיוק תדר</b> – המתנד של ה-Pluto מדויק לבערך ⁦±25 ppm⁩: ב-⁦100 MHz⁩ זה עד ⁦±2.5 kHz⁩, וב-⁦2.4 GHz⁩ עד ⁦±60 kHz⁩. לכן תחנה יכולה להופיע קצת זזה.</li>
</ul>
<p>שני האיורים נוצרו בסימולטור עם <code dir="ltr">sdr_lab2_parameters</code>: למעלה – רמות ו-SNR כפונקציה של ההגבר; למטה – ה-DC spike, וה-image של התחנה (ב-⁦98.2 MHz⁩) כשמכוונים ⁦400 kHz⁩ מתחתיה.</p>`,
        body_en: String.raw`<ul>
<li><b>DC spike</b> – a constant line exactly in the middle: LO leakage into the input. It is not a signal! The fix: <b>offset tuning</b> – tune a little to the side of the signal and shift it back in software.</li>
<li><b>Image</b> – a weak copy of a strong signal on the other side of the center (\(f_c - \Delta\) instead of \(f_c + \Delta\)), because the I and Q channels are not perfectly balanced. About 40 dB below the signal.</li>
<li><b>Edges</b> – the filters attenuate the outer 10% on each side, and signals just outside the span can fold in (aliasing). Trust only the middle 80% – this is also how the Sweep in the GUI works.</li>
<li><b>Saturation (clipping)</b> – when the signal reaches 0 dBFS, the floor rises and false lines (nonlinear products) appear. The GUI warns in red.</li>
<li><b>Frequency accuracy</b> – the Pluto's oscillator is accurate to about ±25 ppm: at 100 MHz that is up to ±2.5 kHz, at 2.4 GHz up to ±60 kHz. So a station may appear slightly shifted.</li>
</ul>
<p>Both figures were made in the simulator with <code>sdr_lab2_parameters</code>: top – levels and SNR versus gain; bottom – the DC spike, and the station's image (at 98.2 MHz) when tuned 400 kHz below it.</p>`,
      },
      {
        h: "רוחב סרט: איך מודדים, ולמה אנלוגי ודיגיטלי נראים שונה", h_en: "Bandwidth: how to measure it, and why analog and digital look different",
        fig: "shapes.png",
        body: String.raw`<p>יש שתי הגדרות מקובלות. <b>רוחב x dB</b> – המרחק בין שתי הנקודות שבהן הספקטרום יורד x dB מתחת לשיא (‎-3, ‎-⁦26 dB⁩). <b>רוחב סרט תפוס (99%)</b> – הרוחב שמכיל 99% מההספק, כש-0.5% נשארים בחוץ בכל צד (ההגדרה של ITU). לאותות עם קו נושא חזק (AM, ADS-B) רוחב x dB מטעה – הוא מודד את הקו ולא את האות – ולכן ה-99% הוא המדד האמין.</p>
<p><b>אנלוגי:</b> הצורה תלויה בתוכן ומשתנה כל הזמן. ל-AM: \(B = 2W\) (קול ⁦3 kHz⁩ ← ⁦6 kHz⁩). ל-FM כלל קרסון:</p>
$$B_{FM} \approx 2(\Delta f + W)$$
<p>שידור FM מסחרי: \(\Delta f = 75\) kHz. במונו \(W = 15\) kHz ← ⁦180 kHz⁩; בסטריאו אות ה-MPX מגיע ל-⁦53 kHz⁩ ← עד ⁦256 kHz⁩. בפועל רוב הזמן התחנה תופסת ⁦150–200 kHz⁩. PMR446: \(\Delta f = 2.5\), \(W = 3\) kHz ← ⁦11 kHz⁩.</p>
<p><b>דיגיטלי:</b> הצורה קבועה ונקבעת בתקן, לא בתוכן – "קוביה" שטוחה עם קצוות חדים (OFDM), או צורת פולס. ב-OFDM:</p>
$$B \approx N_{sc}\cdot\Delta f_{sc}$$
<p>LTE ⁦20 MHz⁩: \(1200 \times 15\) kHz = ⁦18 MHz⁩. Wi-Fi ⁦20 MHz⁩: \(52 \times 312.5\) kHz = ⁦16.25 MHz⁩. ADS-B: פולסים של ⁦0.5 µs⁩ ← אונה ראשית ברוחב \(2/T\) = ⁦4 MHz⁩.</p>`,
        body_en: String.raw`<p>There are two common definitions. <b>x dB bandwidth</b> – the distance between the two points where the spectrum drops x dB below its peak (-3, -26 dB). <b>Occupied (99%) bandwidth</b> – the width that holds 99% of the power, with 0.5% left outside on each side (the ITU definition). For signals with a strong carrier line (AM, ADS-B) the x dB width is misleading – it measures the line, not the signal – so the 99% width is the reliable number.</p>
<p><b>Analog:</b> the shape depends on the content and changes all the time. AM: \(B = 2W\) (3 kHz voice → 6 kHz). FM, Carson's rule:</p>
$$B_{FM} \approx 2(\Delta f + W)$$
<p>Commercial FM broadcast: \(\Delta f = 75\) kHz. Mono \(W = 15\) kHz → 180 kHz; stereo MPX reaches 53 kHz → up to 256 kHz. In practice a station occupies 150–200 kHz most of the time. PMR446: \(\Delta f = 2.5\), \(W = 3\) kHz → 11 kHz.</p>
<p><b>Digital:</b> the shape is fixed by the standard, not by the content – a flat "block" with sharp edges (OFDM), or a pulse shape. For OFDM:</p>
$$B \approx N_{sc}\cdot\Delta f_{sc}$$
<p>LTE 20 MHz: \(1200 \times 15\) kHz = 18 MHz. Wi-Fi 20 MHz: \(52 \times 312.5\) kHz = 16.25 MHz. ADS-B: 0.5 µs pulses → main lobe \(2/T\) = 4 MHz wide.</p>`,
      },
      {
        h: "בתוך שידור FM: מה המקלט עושה", h_en: "Inside an FM broadcast: what the receiver does",
        fig: "fm_listen.png",
        body: String.raw`<p>הפונקציה <code dir="ltr">sdr_fm_listen</code> עושה את כל המקלט בכמה שורות: מכוונת ⁦200 kHz⁩ מתחת לתחנה (offset tuning), מזיזה את התחנה ל-⁦0 Hz⁩, מסננת ⁦±120 kHz⁩, ואז מגלה FM – התדר הרגעי הוא שינוי הפאזה בין דגימות:</p>
$$f_{inst}[n] = \frac{f_s}{2\pi}\,\arg\!\big(x[n]\,x^*[n-1]\big)$$
<p>התוצאה היא אות ה-<b>MPX</b>, ובו רואים את המבנה של שידור סטריאו: L+R (מונו) ב-⁦0–15 kHz⁩, <b>פיילוט</b> ב-⁦19 kHz⁩, L−R ב-DSB-SC סביב ⁦38 kHz⁩ (⁦23–53 kHz⁩) ונתוני <b>RDS</b> ב-⁦57 kHz⁩. בשביל אודיו מונו מסננים ⁦15 kHz⁩, יורדים ל-⁦48 kHz⁩ ומפעילים de-emphasis של ⁦50 µs⁩ (התקן באירופה ובישראל).</p>
<p class="note">זה בדיוק ה-DSB-SC ממעבדה 3: ה-L−R משודר בלי נושא, והפיילוט ב-⁦19 kHz⁩ הוא מה שמאפשר למקלט לשחזר את הנושא ב-⁦38 kHz⁩ (פי 2).</p>`,
        body_en: String.raw`<p>The function <code>sdr_fm_listen</code> is the whole receiver in a few lines: it tunes 200 kHz below the station (offset tuning), shifts the station to 0 Hz, filters ±120 kHz, then demodulates FM – the instantaneous frequency is the phase change between samples:</p>
$$f_{inst}[n] = \frac{f_s}{2\pi}\,\arg\!\big(x[n]\,x^*[n-1]\big)$$
<p>The result is the <b>MPX</b> signal, which shows the structure of a stereo broadcast: L+R (mono) at 0–15 kHz, the <b>pilot</b> at 19 kHz, L−R as DSB-SC around 38 kHz (23–53 kHz) and <b>RDS</b> data at 57 kHz. For mono audio: filter at 15 kHz, go down to 48 kHz and apply 50 µs de-emphasis (the European and Israeli standard).</p>
<p class="note">This is exactly the DSB-SC from Lab 3: L−R is sent without a carrier, and the 19 kHz pilot is what lets the receiver rebuild the 38 kHz carrier (×2).</p>`,
      },
    ],

    components: [
      { name: "ADALM-Pluto", name_en: "ADALM-Pluto", model: "Analog Devices · AD9363/AD9364 · 12 bit", parts: "1–4",
        role: "מקלט ומשדר SDR קטן: מקלט המרה ישירה עם ADC של 12 ביט, שמחובר למחשב ב-USB. במעבדה הזאת משתמשים רק במקלט (RX).",
        role_en: "A small SDR transceiver: a direct-conversion receiver with a 12-bit ADC, connected to the computer over USB. This lab uses the receiver (RX) only.",
        ports: [["RX", "כניסת אנטנה (SMA) – כאן מחברים את האנטנה", "antenna input (SMA) – connect the antenna here"], ["TX", "מוצא שידור – לא בשימוש. לא משדרים!", "transmit output – not used. Do not transmit!"], ["USB", "נתונים ומתח (השקע עם סמל ה-USB)", "data and power (the port with the USB symbol)"]],
        tip: "מחברים ומנתקים אנטנות רק כשהרדיו כבוי מ-USB, וסוגרים את MATLAB או קוראים release(rx) לפני שמנתקים את הכבל.",
        tip_en: "Connect and disconnect antennas only with the radio unplugged, and close MATLAB or call release(rx) before unplugging the cable." },
      { name: "אנטנות", name_en: "Antennas", model: "SMA whip", parts: "1–4",
        role: "האנטנות הקטנות שמגיעות עם ה-Pluto מותאמות לתדרים הסלולריים (⁦~800–900 MHz⁩ ו-⁦1.8–2.1 GHz⁩). ב-FM (⁦100 MHz⁩) הן קצרות מדי, אבל התחנות חזקות מספיק.",
        role_en: "The small antennas that come with the Pluto are tuned to cellular frequencies (~800–900 MHz and 1.8–2.1 GHz). At FM (100 MHz) they are too short, but the stations are strong enough.",
        ports: [], tip: "אנטנה טובה ל-FM היא חוט באורך רבע גל: \\(\\lambda/4 = c/(4f) \\approx 75\\) ס״מ. ליד החלון הקליטה טובה יותר.",
        tip_en: "A good FM antenna is a quarter-wave wire: \\(\\lambda/4 = c/(4f) \\approx 75\\) cm. Reception is better near the window." },
      { name: "המחשב והתוכנה", name_en: "Computer and software", model: "MATLAB R2021a+", parts: "1–4",
        role: "MATLAB עם Communications Toolbox וחבילת התמיכה ל-ADALM-Pluto. כל קבצי המעבדה באותה תיקייה. הסקריפט sdr_setup_check בודק הכול.",
        role_en: "MATLAB with Communications Toolbox and the ADALM-Pluto support package. All lab files in one folder. The script sdr_setup_check checks everything.",
        ports: [], tip: "רק תוכנה אחת יכולה להשתמש ברדיו בכל רגע. לפני שפותחים את הממשק, שחררו את הרדיו בסקריפט (release).",
        tip_en: "Only one program can use the radio at a time. Before you open the GUI, release the radio in your script (release)." },
    ],

    instruments: [
      { h: "לפני שמתחילים", h_en: "Before you start",
        body: "במעבדה הזאת רק קולטים – לא משדרים. קליטה מותרת בכל תדר; שידור מחייב רישיון. אל תחברו את ה-TX לאנטנה. לפני שמחליפים סקריפט, הריצו release(rx) או סגרו את הממשק – אחרת תקבלו שגיאה שהרדיו תפוס.",
        body_en: "In this lab you only receive – never transmit. Receiving is allowed on any frequency; transmitting needs a license. Do not connect TX to an antenna. Before switching scripts, run release(rx) or close the GUI – otherwise you get an error that the radio is busy." },
      { h: "הממשק sdr_spectrum_explorer", h_en: "The GUI sdr_spectrum_explorer",
        body: "בצד שמאל: מקור (סימולטור או Pluto), Preset לכל רצועה, הפרמטרים של המקלט, תצוגה ופעולות. Run מציג ספקטרום ו-waterfall חיים; Sweep מחבר כמה לכידות לרצועה רחבה; לחיצה על אות מודדת את רוחב הסרט (‎-3/-6/-20/-⁦26 dB⁩ ו-99%). בשורת הסטטוס: Span, RBW, זמן לכידה, שיא ה-ADC ואזהרות. Save PNG שומר את כל החלון לדוח.",
        body_en: "On the left: source (simulator or Pluto), a Preset for each band, the receiver parameters, display and actions. Run shows a live spectrum and waterfall; Sweep joins several captures into a wide band; clicking a signal measures its bandwidth (-3/-6/-20/-26 dB and 99%). The status line shows span, RBW, capture time, ADC peak and warnings. Save PNG saves the whole window for the report." },
      { h: "הרצת סקריפט לפי סעיפים", h_en: "Running a script section by section",
        body: "הסקריפטים מחולקים לסעיפים שמתחילים ב-%%. עומדים בתוך סעיף ולוחצים Ctrl+Enter (ב-Mac: Cmd+Enter) – רק הסעיף הזה רץ. כך אפשר לשנות פרמטר ולהריץ שוב בלי להתחיל מהתחלה.",
        body_en: "The scripts are split into sections that start with %%. Put the cursor inside a section and press Ctrl+Enter (Mac: Cmd+Enter) – only that section runs. This way you can change a parameter and run again without starting over." },
      { h: "למדריך המעבדה: מצב AD9364", h_en: "For the instructor: AD9364 mode",
        body: "Pluto חדש מגיע במצב AD9363 (⁦325 MHz–3.8 GHz⁩) ולא קולט FM. פעם אחת לכל רדיו: ב-MATLAB הריצו configurePlutoRadio('AD9364'), או דרך SSH: fw_setenv attr_name compatible; fw_setenv attr_val ad9364; reboot. אחרי זה הטווח ⁦70 MHz–6 GHz⁩. sdr_setup_check מראה באיזה מצב כל רדיו.",
        body_en: "A new Pluto ships in AD9363 mode (325 MHz–3.8 GHz) and cannot receive FM. Once per radio: in MATLAB run configurePlutoRadio('AD9364'), or over SSH: fw_setenv attr_name compatible; fw_setenv attr_val ad9364; reboot. After that the range is 70 MHz–6 GHz. sdr_setup_check shows which mode each radio is in." },
    ],

    prep: [
      { q: "ה-Pluto מכוון ל-\\(f_c\\) = ⁦100 MHz⁩ עם \\(f_s\\) = ⁦4 MSPS⁩ ו-\\(N\\) = 4096. מצאו:", q_en: "The Pluto is tuned to \\(f_c\\) = 100 MHz with \\(f_s\\) = 4 MSPS and \\(N\\) = 4096. Find:",
        items: ["את תחום התדרים שרואים על המסך.", "את רוחב ה-bin ואת ה-RBW (חלון Hann).", "כמה זמן נמשכת לכידה של FFT אחד.", "כמה Mbit/s עוברים ב-USB (דגימות של 16 ביט ל-I ול-Q)."],
        items_en: ["The frequency range you see on the screen.", "The bin width and the RBW (Hann window).", "How long one FFT capture lasts.", "How many Mbit/s go over USB (16-bit samples for I and for Q)."] },
      { q: "רוצים לראות את כל רצועת ה-FM, ⁦87.5–108 MHz⁩, עם \\(f_s\\) = ⁦4 MSPS⁩, ומשתמשים רק ב-80% האמצעיים של כל לכידה. כמה לכידות צריך? ומה היתרון של \\(f_s\\) = ⁦20 MSPS⁩? מה המחיר?",
        q_en: "You want to see the whole FM band, 87.5–108 MHz, with \\(f_s\\) = 4 MSPS, using only the middle 80% of each capture. How many captures do you need? What is the advantage of \\(f_s\\) = 20 MSPS? What does it cost?", items: [], items_en: [] },
      { q: "לפי כלל קרסון, חשבו את רוחב הסרט של:", q_en: "Using Carson's rule, compute the bandwidth of:",
        items: ["שידור FM במונו (\\(\\Delta f\\) = ⁦75 kHz⁩, \\(W\\) = ⁦15 kHz⁩).", "שידור FM בסטריאו (\\(W\\) = ⁦53 kHz⁩).", "מכשיר קשר PMR446 (\\(\\Delta f\\) = ⁦2.5 kHz⁩, \\(W\\) = ⁦3 kHz⁩)."],
        items_en: ["Mono FM broadcast (\\(\\Delta f\\) = 75 kHz, \\(W\\) = 15 kHz).", "Stereo FM broadcast (\\(W\\) = 53 kHz).", "A PMR446 radio (\\(\\Delta f\\) = 2.5 kHz, \\(W\\) = 3 kHz)."] },
      { q: "ערוץ LTE של ⁦20 MHz⁩ משתמש ב-1200 תת-נושאים ברווח ⁦15 kHz⁩. מה רוחב הסרט התפוס? איזה \\(f_s\\) מינימלי צריך כדי לראות אותו שלם בלכידה אחת (80% שימושיים)?",
        q_en: "A 20 MHz LTE channel uses 1200 subcarriers spaced 15 kHz. What is the occupied bandwidth? What minimum \\(f_s\\) do you need to see it whole in one capture (80% usable)?", items: [], items_en: [] },
      { q: "למה רצפת הרעש ב-dBFS לכל bin יורדת ב-⁦3 dB⁩ כשמכפילים את \\(N\\), אבל רמה של טון נשארת? מה זה אומר כשמשווים שני צילומי מסך?",
        q_en: "Why does the noise floor in dBFS per bin drop by 3 dB when \\(N\\) doubles, while a tone stays at the same level? What does this mean when you compare two screenshots?", items: [], items_en: [] },
      { q: "בבית, בלי רדיו: הריצו sdr_spectrum_explorer, בחרו Preset של FM broadcast, לחצו על תחנה וצרפו צילום מסך עם המדידה.",
        q_en: "At home, without a radio: run sdr_spectrum_explorer, choose the FM broadcast preset, click a station and attach a screenshot with the measurement.", items: [], items_en: [] },
    ],

    parts: [
      {
        title: "חלק 1 – חיבור ולכידה ראשונה (10 דק׳)", title_en: "Part 1 – Connect and first capture (10 min)",
        goal: "מחברים את ה-Pluto, בודקים שהכול עובד ולוכדים מסגרת ראשונה – ומבינים מה יצא.", goal_en: "Connect the Pluto, check that everything works and capture a first frame – and understand what came out.",
        steps: [
          { do: "חברו את האנטנה ל-RX ואת הכבל לשקע ה-USB של ה-Pluto. חכו כ-20 שניות עד ש-LED1 מהבהב. בתיקיית קבצי המעבדה הריצו:", do_en: "Connect the antenna to RX and the cable to the Pluto's USB port. Wait about 20 s until LED1 blinks. In the lab files folder run:",
            set: [["MATLAB", "sdr_setup_check", "sdr_setup_check"]],
            q: ["באיזה מצב הרדיו – AD9363 או AD9364? מה טווח התדרים שלו?"], q_en: ["Which mode is the radio in – AD9363 or AD9364? What is its frequency range?"] },
          { do: "פתחו את sdr_lab1_first_steps והריצו את סעיפים 1–4 אחד אחד. קראו את ההערות ליד כל פרמטר.", do_en: "Open sdr_lab1_first_steps and run sections 1–4 one at a time. Read the comment next to each parameter.",
            set: [["fc", "99.0 MHz  (AD9363: 433.92 MHz)", "99.0 MHz (in AD9363: 433.92 MHz)"], ["fs · N · gain", "1.92 MSPS · 8192 · 30 dB", "1.92 MSPS · 8192 · 30 dB"]],
            q: ["מה מדפיס disp(rx)? אילו פרמטרים נוספים יש לאובייקט?", "האם היה overflow?"], q_en: ["What does disp(rx) print? Which other parameters does the object have?", "Was there an overflow?"] },
          { do: "הריצו את סעיף 5: I ו-Q בזמן, והיסטוגרמה של ערכי I.", do_en: "Run section 5: I and Q in time, and a histogram of the I values.",
            q: ["מה שיא האות ב-dBFS? איזה חלק מהתחום של ה-ADC מנוצל?", "למה I ו-Q נראים כמו רעש ולא כמו גל סינוס?"], q_en: ["What is the signal peak in dBFS? How much of the ADC range is used?", "Why do I and Q look like noise rather than a sine wave?"] },
          { do: "הריצו את סעיפים 6–8: ספקטרום \"ביד\" עם FFT, והמספרים שמתארים את הלכידה. בסוף הרדיו משתחרר.", do_en: "Run sections 6–8: a spectrum \"by hand\" with an FFT, and the numbers that describe the capture. At the end the radio is released.",
            fig: [1], q: ["השוו את Span, ה-bin, ה-RBW וזמן הלכידה לחישוב בשאלת הכנה 1."], q_en: ["Compare the span, bin, RBW and capture time with your answer to preparation question 1."] },
        ],
      },
      {
        title: "חלק 2 – הפרמטרים והמגבלות (15 דק׳)", title_en: "Part 2 – The parameters and the limits (15 min)",
        goal: "משנים פרמטר אחד בכל פעם ורואים מה הוא עושה: רוחב, רזולוציה, הגבר ו-DC spike.", goal_en: "Change one parameter at a time and see what it does: width, resolution, gain and the DC spike.",
        diagram: "gui_station.png",
        steps: [
          { do: "פתחו את sdr_lab2_parameters. בסעיף Settings קבעו את fStation לתחנה החזקה מחלק 1, והריצו את סעיף A (קצב דגימה).", do_en: "Open sdr_lab2_parameters. In the Settings section set fStation to the strong station from Part 1, and run section A (sample rate).",
            fig: [2], q: ["מה רוחב התמונה בכל אחד משלושת המקרים?", "מה קורה לאותות ליד הקצוות (מעבר לקו 0.4 fs)?"], q_en: ["How wide is the picture in each of the three cases?", "What happens to signals near the edges (beyond the 0.4 fs line)?"] },
          { do: "הריצו את סעיף B (גודל FFT): אותן דגימות, שלושה ערכים של N.", do_en: "Run section B (FFT size): the same samples, three values of N.",
            fig: [3], q: ["רשמו את ה-RBW ואת רצפת הרעש בכל N. בכמה dB ירדה הרצפה? השוו ל-\\(10\\log_{10}(N_2/N_1)\\).", "האם גובה התחנה השתנה באותה מידה? למה?"], q_en: ["Write down the RBW and the noise floor for each N. By how many dB did the floor drop? Compare with \\(10\\log_{10}(N_2/N_1)\\).", "Did the station's level change by the same amount? Why?"] },
          { do: "הריצו את סעיף C (הגבר): סריקה של ההגבר מ-0 עד ⁦70 dB⁩.", do_en: "Run section C (gain): a sweep of the gain from 0 to 70 dB.",
            fig: [4], q: ["מה ההגבר הטוב ביותר? באיזה הגבר ה-ADC נכנס לרוויה?", "מה קורה לרצפת הרעש ול-SNR מעל נקודת הרוויה? הסבירו."], q_en: ["What is the best gain? At which gain does the ADC saturate?", "What happens to the noise floor and the SNR above the saturation point? Explain."] },
          { do: "הריצו את סעיף D (DC spike ו-offset tuning).", do_en: "Run section D (DC spike and offset tuning).",
            fig: [5], q: ["איפה ה-DC spike בכל אחד מהמקרים? למה הוא לא אות אמיתי?", "חפשו העתק חלש של התחנה בצד השני של המרכז. מה זה, וכמה dB הוא מתחת לתחנה?"], q_en: ["Where is the DC spike in each case? Why is it not a real signal?", "Look for a weak copy of the station on the other side of the center. What is it, and how many dB below the station is it?"] },
          { do: "פתחו את הממשק עם הרדיו ולחצו Run. הגדילו בהדרגה את קצב הדגימה והסתכלו על שורת הסטטוס.", do_en: "Open the GUI with the radio and press Run. Raise the sample rate step by step and watch the status line.",
            set: [["MATLAB", "sdr_spectrum_explorer('Source','pluto')", "sdr_spectrum_explorer('Source','pluto')"]],
            q: ["מאיזה קצב דגימה מופיעים overflows? מה המגבלה כאן – הרדיו או ה-USB?"], q_en: ["From which sample rate do overflows appear? What is the limit here – the radio or the USB?"] },
        ],
      },
      {
        title: "חלק 3 – רצועת ה-FM: לראות, למדוד ולהאזין (15 דק׳)", title_en: "Part 3 – The FM band: see, measure and listen (15 min)",
        goal: "סורקים את כל רצועת ה-FM, מודדים רוחב סרט של תחנות, מאזינים לאחת ורואים מה יש בתוך אות ה-MPX.", goal_en: "Scan the whole FM band, measure the bandwidth of stations, listen to one and see what is inside the MPX signal.",
        diagram: "gui_band.png",
        steps: [
          { do: "בממשק בחרו Preset \"FM broadcast ⁦87.5-108 MHz⁩ (sweep)\". סמנו Max hold ולחצו Sweep once שלוש פעמים.", do_en: "In the GUI choose the preset \"FM broadcast 87.5-108 MHz (sweep)\". Tick Max hold and press Sweep once three times.",
            set: [["Sweep", "87.5–108 MHz · fs 4 MSPS · N 4096 · gain 30 dB", "87.5–108 MHz · fs 4 MSPS · N 4096 · gain 30 dB"]],
            fig: [6], q: ["כמה תחנות רואים? מה המרווח הקטן ביותר בין שתי תחנות שכנות?", "כמה לכידות עשתה הסריקה? (שורת הסטטוס) השוו לשאלת הכנה 2."], q_en: ["How many stations do you see? What is the smallest spacing between two neighbouring stations?", "How many captures did the sweep take? (status line) Compare with preparation question 2."] },
          { do: "לחצו על שלוש תחנות – חזקה, בינונית וחלשה – ורשמו בטבלה את הרוחב ב-‎-⁦26 dB⁩ וב-99%.", do_en: "Click three stations – strong, medium and weak – and write the -26 dB and 99% bandwidth in the table.",
            table: true, q: ["השוו לכלל קרסון (שאלת הכנה 3). האם התחנות במונו או בסטריאו?", "למה התחנה החלשה נראית צרה יותר? (רמז: מה קורה לשוליים מתחת לרעש?)"], q_en: ["Compare with Carson's rule (preparation question 3). Are the stations mono or stereo?", "Why does the weak station look narrower? (Hint: what happens to the skirts below the noise?)"] },
          { do: "לחצו על התחנה החזקה ואז על Listen FM at marker. אפשר גם מהשורה:", do_en: "Click the strong station, then Listen FM at marker. You can also use the command line:",
            set: [["MATLAB", "sdr_fm_listen(99.0e6, 'Source', 'pluto')", "sdr_fm_listen(99.0e6, 'Source', 'pluto')"]],
            fig: [7], q: ["מצאו באות ה-MPX את הפיילוט (⁦19 kHz⁩), את L−R (⁦23–53 kHz⁩) ואת ה-RDS (⁦57 kHz⁩). האם יש בכולם?", "מה קורה לאודיו כשמנסים תחנה חלשה מאוד?"], q_en: ["Find in the MPX signal the pilot (19 kHz), L−R (23–53 kHz) and RDS (57 kHz). Are they all there?", "What happens to the audio when you try a very weak station?"] },
          { do: "חזרו ל-Preset \"FM - one station\", לחצו Run והסתכלו על ה-waterfall כ-30 שניות.", do_en: "Go back to the preset \"FM - one station\", press Run and watch the waterfall for about 30 seconds.",
            q: ["האם רוחב התחנה קבוע? מה משנה אותו? (מוזיקה, דיבור, שקט)"], q_en: ["Is the station's width constant? What changes it? (music, speech, silence)"] },
        ],
      },
      {
        title: "חלק 4 – אנלוגי מול דיגיטלי (15 דק׳)", title_en: "Part 4 – Analog versus digital (15 min)",
        goal: "מסתכלים על אותות דיגיטליים אמיתיים – סלולר, Wi-Fi ומטוסים – ומשווים את צורת הספקטרום שלהם לאותות האנלוגיים.", goal_en: "Look at real digital signals – cellular, Wi-Fi and aircraft – and compare their spectrum shape with the analog signals.",
        diagram: "gui_adsb.png",
        steps: [
          { do: "בחרו Preset \"LTE band 3 downlink (sweep)\". לחצו על כל \"קוביה\" ומדדו את רוחב ה-99%.", do_en: "Choose the preset \"LTE band 3 downlink (sweep)\". Click each \"block\" and measure its 99% bandwidth.",
            set: [["Sweep", "1800–1885 MHz · fs 20 MSPS · N 2048 · gain 55 dB", "1800–1885 MHz · fs 20 MSPS · N 2048 · gain 55 dB"]],
            fig: [8], table: true, q: ["כמה ערוצים יש, ומה הרוחב של כל אחד? לאיזה רוחב תקני (5/10/15/⁦20 MHz⁩) הוא מתאים?", "השוו לשאלת הכנה 4. למה הצורה שטוחה והקצוות חדים?"], q_en: ["How many channels are there, and how wide is each? Which standard width (5/10/15/20 MHz) does it match?", "Compare with preparation question 4. Why is the shape flat with sharp edges?"] },
          { do: "בחרו Preset \"Wi-Fi ⁦2.4 GHz⁩ (sweep)\", העבירו את Run mode ל-Repeated sweep ולחצו Run. חכו שה-waterfall יתמלא.", do_en: "Choose the preset \"Wi-Fi 2.4 GHz (sweep)\", set Run mode to Repeated sweep and press Run. Wait for the waterfall to fill.",
            fig: [9], q: ["באילו ערוצים יש פעילות? מה רוחב ערוץ Wi-Fi?", "מה ההבדל בזמן בין Wi-Fi ל-LTE? (רמז: מי משדר רק כשיש מה לשלוח?)"], q_en: ["Which channels are active? How wide is a Wi-Fi channel?", "What is the difference in time between Wi-Fi and LTE? (Hint: who transmits only when there is something to send?)"] },
          { do: "בחרו Preset \"ADS-B aircraft ⁦1090 MHz⁩\" ו-Lower plot = Time: envelope |x|. לחצו Single capture כמה פעמים עד שרואים פולסים. (אם אין מטוסים בסביבה – נסו ISM ⁦433.92 MHz⁩ ולחצו על שלט של שער/רכב.)", do_en: "Choose the preset \"ADS-B aircraft 1090 MHz\" and Lower plot = Time: envelope |x|. Press Single capture a few times until you see pulses. (If no aircraft are around – try ISM 433.92 MHz and press a gate/car remote.)",
            fig: [10], q: ["מה משך הודעה אחת? מה רוחב הפולס? הגדילו (zoom) על הודעה אחת.", "איך נראה הספקטרום של פולסים קצרים, ולמה יש קו חזק באמצע?"], q_en: ["How long is one message? How wide is a pulse? Zoom in on one message.", "What does the spectrum of short pulses look like, and why is there a strong line in the middle?"] },
          { do: "סכמו: מלאו בדוח טבלה שמשווה אנלוגי לדיגיטלי. בסוף סגרו את הממשק (הרדיו משתחרר) ונתקו.", do_en: "Summarize: fill in a table in the report that compares analog and digital. Then close the GUI (the radio is released) and unplug.",
            q: ["לכל סוג אות: צורת הספקטרום, האם הרוחב תלוי בתוכן, האם יש קו נושא, האם הוא רציף או בפרצים, ואיזה מדד רוחב סרט מתאים לו."], q_en: ["For each type of signal: the spectrum shape, whether the width depends on the content, whether there is a carrier line, whether it is continuous or bursty, and which bandwidth measure suits it."] },
        ],
      },
    ],

    figRules: [
      "כל איור ממוספר ועם כיתוב: מה רואים ובאילו הגדרות (fc, fs, N, הגבר).",
      "צילומי מסך מהממשק נשמרים עם Save PNG; גרפים מהסקריפטים נשמרים אוטומטית כ-PNG.",
      "כשמשווים כמה מצבים – אותו ציר Y (Y range בממשק).",
      "סמנו על האיור את המדידה: הסמן, קווי הרוחב והערכים.",
      "ליד כל איור: משפט אחד שמשווה לתאוריה, עם מספרים.",
    ],
    figRules_en: [
      "Every figure is numbered and has a caption: what it shows and the settings (fc, fs, N, gain).",
      "GUI screenshots are saved with Save PNG; script plots are saved automatically as PNG.",
      "When comparing several cases – use the same Y axis (Y range in the GUI).",
      "Show the measurement on the figure: the marker, the width lines and the values.",
      "Next to every figure: one sentence that compares it with theory, with numbers.",
    ],
    figures: [
      { n: 1, part: 1, kind: "graph", t: "הספקטרום הראשון \"ביד\"", t_en: "The first spectrum \"by hand\"",
        set: "sdr_lab1_first_steps · section 6", show: "ציר תדר ב-MHz, ציר Y ב-dBFS, הקו של fc מסומן.", show_en: "Frequency axis in MHz, Y axis in dBFS, the fc line marked.",
        check: "Span = \\(f_s\\), bin = \\(f_s/N\\). איפה ה-DC spike?", check_en: "Span = \\(f_s\\), bin = \\(f_s/N\\). Where is the DC spike?" },
      { n: 2, part: 2, kind: "graph", t: "קצב דגימה = רוחב התמונה", t_en: "Sample rate = width of the picture",
        set: "fig2_span.png", show: "שלושה ספקטרומים: 0.96, 4 ו-⁦20 MSPS⁩, עם קווי 0.4 fs.", show_en: "Three spectra: 0.96, 4 and 20 MSPS, with the 0.4 fs lines.",
        check: "ה-Span שווה ל-\\(f_s\\). מה קורה מעבר ל-0.4 fs?", check_en: "The span equals \\(f_s\\). What happens beyond 0.4 fs?" },
      { n: 3, part: 2, kind: "graph", t: "גודל FFT = רזולוציה", t_en: "FFT size = resolution",
        set: "fig3_rbw.png", show: "שלושה ערכי N על אותו ציר, עם RBW ורצפה במקרא.", show_en: "Three values of N on one axis, with RBW and floor in the legend.",
        check: "הרצפה יורדת \\(10\\log_{10}(N_2/N_1)\\) dB, ופסגת התחנה כמעט לא.", check_en: "The floor drops \\(10\\log_{10}(N_2/N_1)\\) dB, the station's peak hardly at all." },
      { n: 4, part: 2, kind: "graph", t: "רמות ו-SNR כפונקציה של ההגבר", t_en: "Levels and SNR versus gain",
        set: "fig4_gain.png", show: "שיא התחנה, רצפת הרעש ושיא ה-ADC, ו-SNR, עם ההגבר הטוב ביותר מסומן.", show_en: "Station peak, noise floor and ADC peak, and the SNR, with the best gain marked.",
        check: "באיזה הגבר הרצפה מתחילה לעלות? מה הקשר לנקודה שבה שיא ה-ADC מגיע ל-⁦0 dBFS⁩?", check_en: "At which gain does the floor start to rise? How does it relate to where the ADC peak reaches 0 dBFS?" },
      { n: 5, part: 2, kind: "graph", t: "DC spike ו-offset tuning", t_en: "DC spike and offset tuning",
        set: "fig5_dc.png", show: "מכוון על התחנה מול מכוון ⁦400 kHz⁩ מתחת. סמנו את ה-spike ואת ה-image.", show_en: "Tuned on the station versus tuned 400 kHz below. Mark the spike and the image.",
        check: "ה-image נמצא ב-\\(2f_c - f_{station}\\). כמה dBc?", check_en: "The image sits at \\(2f_c - f_{station}\\). How many dBc?" },
      { n: 6, part: 3, kind: "gui", t: "כל רצועת ה-FM (Sweep + Max hold)", t_en: "The whole FM band (Sweep + Max hold)",
        set: "87.5–108 MHz · 4 MSPS · N 4096", show: "כל התחנות, ומדידה על תחנה אחת.", show_en: "All the stations, and a measurement on one station.",
        check: "מספר התחנות והמרווח המינימלי ביניהן.", check_en: "The number of stations and the minimum spacing between them." },
      { n: 7, part: 3, kind: "graph", t: "מקלט FM: RF, MPX ואודיו", t_en: "FM receiver: RF, MPX and audio",
        set: "sdr_fm_listen", show: "ארבעת החלונות. סמנו את הפיילוט, L−R ו-RDS.", show_en: "All four panels. Mark the pilot, L−R and RDS.",
        check: "רוחב ה-99% של התחנה מול קרסון; תדרי הרכיבים מול 19/38/⁦57 kHz⁩.", check_en: "The station's 99% width versus Carson; the component frequencies versus 19/38/57 kHz." },
      { n: 8, part: 4, kind: "gui", t: "ערוצי LTE ברצועה 3", t_en: "LTE channels in band 3",
        set: "1800–1885 MHz · 20 MSPS · N 2048", show: "מדידת 99% על ערוץ אחד לפחות.", show_en: "A 99% measurement on at least one channel.",
        check: "הרוחב מול \\(N_{sc}\\cdot 15\\) kHz של הרוחב התקני הקרוב.", check_en: "The width versus \\(N_{sc}\\cdot 15\\) kHz of the nearest standard width." },
      { n: 9, part: 4, kind: "gui", t: "Wi-Fi ⁦2.4 GHz⁩ – waterfall של סריקות", t_en: "Wi-Fi 2.4 GHz – waterfall of sweeps",
        set: "2400–2484 MHz · Repeated sweep", show: "ה-waterfall מלא, עם מדידת 99% על ערוץ פעיל.", show_en: "A full waterfall, with a 99% measurement on an active channel.",
        check: "רוחב ערוץ מול ⁦16.25 MHz⁩, ופרצים בזמן לעומת LTE.", check_en: "Channel width versus 16.25 MHz, and bursts in time compared with LTE." },
      { n: 10, part: 4, kind: "gui", t: "ADS-B (או שלט ⁦433 MHz⁩) בזמן", t_en: "ADS-B (or a 433 MHz remote) in time",
        set: "1089 MHz · 4 MSPS · Time: envelope |x|", show: "הודעות בזמן, ו-zoom על הודעה אחת.", show_en: "Messages in time, and a zoom on one message.",
        check: "משך הודעה (⁦~120 µs⁩) ורוחב פולס (⁦0.5 µs⁩) מול הספקטרום.", check_en: "Message length (~120 µs) and pulse width (0.5 µs) versus the spectrum." },
    ],

    tables: [
      { id: "bw", title: "טבלה 1 – רוחב הסרט שמדדתם", title_en: "Table 1 – the bandwidth you measured",
        lead: "מלאו מתוך המדידה בממשק. בעמודת 'צפוי' – לפי קרסון או לפי התקן. נשמר בדפדפן; אפשר להוריד כ-CSV.",
        lead_en: "Fill in from the GUI measurement. In the 'expected' column – from Carson or from the standard. Saved in your browser; download as CSV.",
        rowHead: ["אות", "Signal"],
        cols: [["תדר [MHz]", "Freq [MHz]", "num"], ["-26 dB [kHz]", "-26 dB [kHz]", "num"], ["99% [kHz]", "99% [kHz]", "num"], ["צפוי [kHz]", "Expected [kHz]", "num"], ["הערות", "Notes", "text"]],
        rows: [["FM – תחנה חזקה", "FM – strong station"], ["FM – תחנה בינונית", "FM – medium station"], ["FM – תחנה חלשה", "FM – weak station"],
               ["LTE – ערוץ 1", "LTE – channel 1"], ["LTE – ערוץ 2", "LTE – channel 2"], ["LTE – ערוץ 3", "LTE – channel 3"],
               ["Wi-Fi – ערוץ פעיל", "Wi-Fi – active channel"], ["ADS-B / 433 MHz", "ADS-B / 433 MHz"]] },
    ],

    report: {
      lead: "הדוח הוא דוח מעבדה אקדמי: מי שלא היה במעבדה צריך להבין ממנו מה נבדק, איך נמדד, מה יצא ומה זה אומר. כותבים במילים שלכם, בעברית או באנגלית, ומגישים קובץ PDF אחד במודל של הקורס.",
      lead_en: "The report is an academic lab report: someone who was not in the lab must be able to understand what was tested, how it was measured, what came out and what it means. Write in your own words, in Hebrew or English, and submit a single PDF file on the course Moodle.",
      sections: [
        ["עמוד שער", "שם המוסד והמחלקה, שם הקורס ומספרו, שם המעבדה, שמות המגישים ומספרי ת״ז, מספר קבוצה, תאריך הביצוע ותאריך ההגשה, ושם המרצה.",
         "Title page", "Institution and department, course name and number, lab title, names and ID numbers of the authors, group number, date of the lab and of submission, and the lecturer's name."],
        ["תקציר", "5–8 שורות: מה נבדק, באיזה ציוד, התוצאות העיקריות במספרים (למשל: רוחב 99% של תחנת FM נמדד ⁦160 kHz⁩ מול ⁦180 kHz⁩ לפי קרסון), ומסקנה אחת. כותבים אותו אחרון.",
         "Abstract", "5–8 lines: what was tested, with which equipment, the main results with numbers (for example: the 99% width of an FM station was 160 kHz versus 180 kHz from Carson), and one conclusion. Write it last."],
        ["מבוא ורקע תאורטי", "מטרות המעבדה, ורקע קצר במילים שלכם: מקלט SDR והאות המרוכב, ארבעת הפרמטרים והקשר ביניהם, הגדרות רוחב סרט, קרסון ו-OFDM. משוואות ממוספרות ומוזכרות בטקסט.",
         "Introduction and background", "The goals, and a short background in your own words: the SDR receiver and the complex signal, the four parameters and how they relate, bandwidth definitions, Carson and OFDM. Equations numbered and referred to in the text."],
        ["מערך הניסוי ושיטת המדידה", "הרדיו (דגם ומצב AD9363/AD9364), האנטנה, התוכנה, וההגדרות של כל מדידה (fc, fs, N, הגבר, ממוצעים). איך מדדתם רוחב סרט.",
         "Setup and method", "The radio (model and AD9363/AD9364 mode), the antenna, the software, and the settings of every measurement (fc, fs, N, gain, averages). How you measured bandwidth."],
        ["תוצאות", "לפי חלקים 1–4: איורים 1–10 עם כיתוב, טבלה 1, והתשובות לשאלות שמסומנות 'לדוח' ליד האיור המתאים.",
         "Results", "Part by part: Figures 1–10 with captions, Table 1, and the answers to the questions marked 'for the report' next to the relevant figure."],
        ["דיון", "השוואה למספרים התאורטיים (RBW, רצפה, קרסון, רוחב תקני) עם שגיאה באחוזים. מה הגביל אתכם: רעש, רוויה, DC spike, image, USB, דיוק תדר. טבלת השוואה אנלוגי מול דיגיטלי.",
         "Discussion", "Compare with the theoretical numbers (RBW, floor, Carson, standard widths) with percent errors. What limited you: noise, saturation, DC spike, image, USB, frequency accuracy. A comparison table of analog versus digital."],
        ["מסקנות", "4–6 נקודות קצרות: איך לבחור פרמטרים ל-SDR, ומה מבדיל ספקטרום של אות אנלוגי מדיגיטלי.",
         "Conclusions", "4–6 short points: how to choose SDR parameters, and what tells an analog spectrum from a digital one."],
        ["מקורות", "רשימה ממוספרת בסגנון IEEE. למשל: [1] Analog Devices, \"ADALM-PLUTO SDR Active Learning Module\", wiki.analog.com. ‏[2] MathWorks, \"Communications Toolbox Support Package for ADALM-Pluto Radio\". ‏[3] S. Haykin and M. Moher, <i>Introduction to Analog and Digital Communications</i>, 2nd ed. Wiley, 2007.",
         "References", "A numbered list in IEEE style. For example: [1] Analog Devices, \"ADALM-PLUTO SDR Active Learning Module\", wiki.analog.com. [2] MathWorks, \"Communications Toolbox Support Package for ADALM-Pluto Radio\". [3] S. Haykin and M. Moher, <i>Introduction to Analog and Digital Communications</i>, 2nd ed. Wiley, 2007."],
        ["נספחים", "קוד MATLAB שכתבתם או שיניתם, וקבצי הנתונים (CSV, I/Q). לא חלק ממגבלת העמודים.",
         "Appendices", "MATLAB code you wrote or changed, and the data files (CSV, I/Q). Not counted in the page limit."],
      ],
      style: [
        "עד 12 עמודים בלי הנספחים. גופן 12, ריווח 1.5, שוליים 2.5 ס״מ, מספרי עמודים.",
        "איור – כיתוב מתחת לאיור. טבלה – כותרת מעל הטבלה.",
        "כל מספר עם יחידות (MHz, kHz, dBFS, dB) ובדיוק סביר.",
        "משוואות בעורך משוואות (Word או LaTeX), לא צילום של כתב יד.",
        "כותבים בזמן עבר על מה שנעשה, ובזמן הווה על התאוריה.",
        "כל מה שלקוח ממקור – עם הפניה. דוחות של קבוצות אחרות אינם מקור.",
      ],
      style_en: [
        "Up to 12 pages without the appendices. 12 pt font, 1.5 line spacing, 2.5 cm margins, page numbers.",
        "Figures – caption below the figure. Tables – title above the table.",
        "Every number with units (MHz, kHz, dBFS, dB) and sensible precision.",
        "Equations with an equation editor (Word or LaTeX), not a photo of handwriting.",
        "Use the past tense for what you did and the present tense for theory.",
        "Anything taken from a source needs a citation. Other groups' reports are not a source.",
      ],
      submit: [
        ["ייצאו את הדוח ל-PDF: ב-Word – File → Save As → PDF; ב-Overleaf – Download PDF. לא מגישים docx או תמונות.", "Export the report to PDF: in Word – File → Save As → PDF; in Overleaf – Download PDF. Do not submit docx or images."],
        ["תנו לקובץ שם לפי התבנית:", "Name the file using this pattern:", "Lab_SDR_<ID1>_<ID2>.pdf"],
        ["פתחו את ה-PDF ובדקו: האיורים קריאים, העברית והנוסחאות תקינות, וכל העמודים שם.", "Open the PDF and check: the figures are readable, the text and equations render correctly, and every page is there."],
        ["במודל של הקורס היכנסו למטלה \"דוח מעבדת SDR\", לחצו \"הוספת הגשה\", גררו את הקובץ ולחצו \"שמירת שינויים\". אם מופיע כפתור \"הגשה לבדיקה\" – לחצו גם עליו.", "On the course Moodle open the assignment \"SDR lab report\", click \"Add submission\", drag in the file and click \"Save changes\". If there is a \"Submit assignment\" button, click it too."],
        ["ודאו שהסטטוס הוא \"הוגש לציון\". מגישים עד המועד שמופיע במטלה במודל.", "Make sure the status reads \"Submitted for grading\". Submit by the deadline shown in the Moodle assignment."],
      ],
      check: [
        ["עמוד שער מלא, כולל ת״ז ומספר קבוצה", "Complete title page, including IDs and group number"],
        ["תקציר עם התוצאות העיקריות במספרים", "Abstract with the main results in numbers"],
        ["ההגדרות (fc, fs, N, הגבר) של כל מדידה", "The settings (fc, fs, N, gain) of every measurement"],
        ["כל 10 האיורים, עם כיתוב, ומוזכרים בטקסט", "All 10 figures, with captions, referred to in the text"],
        ["טבלה 1 מלאה, עם הערך הצפוי", "Table 1 complete, with the expected values"],
        ["תשובות לכל השאלות שמסומנות 'לדוח'", "Answers to every question marked 'for the report'"],
        ["טבלת השוואה אנלוגי מול דיגיטלי", "A comparison table of analog versus digital"],
        ["דיון במגבלות ה-SDR ובשגיאות", "Discussion of the SDR limits and the errors"],
        ["מסקנות ורשימת מקורות", "Conclusions and a reference list"],
        ["קובץ PDF אחד בשם הנכון, הועלה למודל", "One PDF with the right name, uploaded to Moodle"],
      ],
    },

    files: [
      { file: "sdr_spectrum_lab.zip", d: "כל קבצי המעבדה בקובץ אחד – פרסו לתיקייה אחת ופתחו אותה ב-MATLAB.", d_en: "All the lab files in one archive – unzip into one folder and open it in MATLAB." },
      { file: "sdr_setup_check.m", d: "לפני הכול: בודק את MATLAB, את חבילת התמיכה, את הרדיו ואת מצב ה-AD9363/AD9364.", d_en: "First of all: checks MATLAB, the support package, the radio and the AD9363/AD9364 mode." },
      { file: "sdr_lab1_first_steps.m", d: "חלק 1: יצירת המקלט, לכידה ראשונה, I/Q בזמן וספקטרום \"ביד\".", d_en: "Part 1: creating the receiver, a first capture, I/Q in time and a spectrum \"by hand\"." },
      { file: "sdr_lab2_parameters.m", d: "חלק 2: ארבעה ניסויים – קצב דגימה, גודל FFT, הגבר ו-DC spike. שומר את איורים 2–5.", d_en: "Part 2: four experiments – sample rate, FFT size, gain and DC spike. Saves Figures 2–5." },
      { file: "sdr_spectrum_explorer.m", d: "הממשק: ספקטרום, waterfall, סריקה, Presets לכל רצועה, מדידת רוחב סרט, האזנה ל-FM ושמירה.", d_en: "The GUI: spectrum, waterfall, sweep, presets for each band, bandwidth measurement, FM listening and saving." },
      { file: "sdr_fm_listen.m", d: "מקלט FM שלם: offset tuning, מסנן ערוץ, גלאי FM, אות MPX, de-emphasis ואודיו.", d_en: "A complete FM receiver: offset tuning, channel filter, FM discriminator, MPX, de-emphasis and audio." },
      { file: "sdr_measure_bw.m", d: "מדידת רוחב סרט: ‎-3/-6/-20/-⁦26 dB⁩ ו-99% (ההגדרה של ITU).", d_en: "Bandwidth measurement: -3/-6/-20/-26 dB and 99% (the ITU definition)." },
      { file: "sdr_psd.m", d: "ספקטרום ממוצע ב-dBFS לכל bin, עם חלון Hann, בלי Toolbox.", d_en: "Averaged spectrum in dBFS per bin, Hann window, no toolbox needed." },
      { file: "sdr_source.m", d: "ממשק אחד לרדיו האמיתי ולסימולטור – אותה פקודה בשניהם.", d_en: "One interface for the real radio and the simulator – the same command for both." },
      { file: "sdr_sim_band.m", d: "הסימולטור: FM, AM, PMR, ⁦433 MHz⁩, ADS-B, LTE, Wi-Fi ו-5G, עם רעש, ADC של 12 ביט, DC spike ו-image.", d_en: "The simulator: FM, AM, PMR, 433 MHz, ADS-B, LTE, Wi-Fi and 5G, with noise, a 12-bit ADC, DC spike and image." },
    ],
  },
];
