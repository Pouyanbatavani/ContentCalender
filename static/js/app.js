String.prototype.getBaseConversionNumber = getBaseConversionNumber;
String.prototype.CvnFromTo = CvnFromTo;
String.prototype.convertDigits = convertDigits;

var today = Date.now();
const todayFa = {
  "day": getDateFormat(today, { "day": "2-digit" }),
  "month": getDateFormat(today, { "month": "numeric" }),
  "monthTitle": getDateFormat(today, { "month": "long" }),
  "year": getDateFormat(today, { "year": "numeric" }),
  "dayWeek": getDateFormat(today, { "weekday": "long" }),
};

const monthLabel = [
  "فروردین", "اردیبهشت", "خرداد",
  "تیر", "مرداد", "شهریور",
  "مهر", "آبان", "آذر",
  "دی", "بهمن", "اسفند"
];

const headDOM = document.head;
const parentDateDOM = document.querySelector('.num-dates');
const parentMetaYearDOM = document.querySelector('.year-wrapper');
const parentEventsDOM = document.querySelector('.calendar-left');
const todayDateDOM = document.querySelector(".num-date");
const todayDayDOM = document.querySelector(".day");

todayDateDOM.textContent = todayFa['day'].convertDigits("fa");
todayDayDOM.textContent = todayFa['dayWeek'].convertDigits("fa");

// ماه‌ها
const monthLetter = document.getElementsByClassName("month-letter");
for (const element of monthLetter) {
  element.onclick = function (e) {
    const thisElement = e.target;
    if (thisElement.classList.contains("active-season-cr")) return;

    const monthDataNumber = thisElement.getAttribute("data-num");

    activeMonthElement('dynamic-element', `dynamic-element-${monthDataNumber}`, 'active-element');
    activeMonthElement('month-letter', `month-letter-${monthDataNumber}`, 'active-season-cr');

	showMonthContent(monthDataNumber);
  }
  
}

let season = getSeasonByMonNum(todayFa.month);
let cssSeason = getCssBySeason(season);
let styleCustom = document.getElementById("style-cln");

if (!styleCustom)
  headDOM.innerHTML += `<style id="style-cln">${cssSeason}</style>`;
else
  styleCustom.innerHTML = cssSeason;

let monthCounter = 1;

for (const month of calendarObject) {
  const dateList = [];
  let liCounter = 0;
  let UlCounter = 1;
  let oneStarted = false;
  let tmpMetaYear = metaYear.metaYear[monthCounter - 1];
  tmpMetaYear = tmpMetaYear.split(" | ");

  parentMetaYearDOM.innerHTML += generateTemplateHTML("metaYear", {
    index: monthCounter,
    year: metaYear.year,
    arabic: tmpMetaYear[1],
    miladi: tmpMetaYear[0],
  });

  for (const day of month) {
    const currentMonth = monthLabel[monthCounter - 1];
    if (day[5]) {
      oneStarted = false;
    } else {
      oneStarted = true;
      dateList.push(day[0]);
    }

    let ulCurrentClass = `wk-${monthCounter}-${UlCounter}`;
    if (liCounter == 7) {
      document.getElementsByClassName(ulCurrentClass)[0].innerHTML += "<div class=\"clearfix\"></div>";
      liCounter = 0;
      UlCounter++;
    }

    ulCurrentClass = `wk-${monthCounter}-${UlCounter}`;
    let ulCurrent = document.getElementsByClassName(ulCurrentClass)[0];

    if (!ulCurrent) {
      parentDateDOM.innerHTML += `<ul class="week ${ulCurrentClass} month-${monthCounter} dynamic-element dynamic-element-${monthCounter}"></ul>`;
      ulCurrent = document.getElementsByClassName(ulCurrentClass)[0];
    }

    let liClass = "day-element ";
    if (!oneStarted)
      liClass += "disable-one ";
    else
      liClass += `date-${monthCounter}-${day[0].convertDigits("en")} `;

    if (day[3] === true)
      liClass += "holiday ";

    ulCurrent.innerHTML += generateTemplateHTML('date', {
      class: liClass,
      jalali: day[0].toString().convertDigits("fa"),
      miladi: day[1],
      ghamari: day[2].toString().convertDigits("ar"),
    });

    const eventClass = `event-list-${monthCounter}`;
    let eventDOM = document.getElementsByClassName(eventClass)[0];

    if (!eventDOM) {
      parentEventsDOM.innerHTML += `<ul class="events-list ${eventClass} dynamic-element dynamic-element-${monthCounter}"></ul>`;
      eventDOM = document.getElementsByClassName(eventClass)[0];
    }

    for (const dayElement of day[4]) {
      const indexBracket = dayElement.indexOf("[");
      const eventdate = indexBracket >= 0 ? dayElement.substring(indexBracket) : "";
      const eventTitle = dayElement.replace(eventdate, "");
      const startedDate = dateList[dateList.length - 1];

      if (oneStarted) {
        eventDOM.innerHTML += generateTemplateHTML('events', {
          day: `${startedDate} ${currentMonth}`.convertDigits("fa"),
          eventTitle: eventTitle,
          date: eventdate,
        });
      }
    }

    liCounter++;
  }

  monthCounter++;
}

activeMonthElement('dynamic-element', `dynamic-element-${todayFa.month}`, 'active-element');
activeMonthElement('month-letter', `month-letter-${todayFa.month}`, 'active-season-cr');
activeMonthElement('day-element', `date-${todayFa.month}-${parseInt(todayFa.day)}`, 'active-season');

function getSeasonByMonNum(numMonth) {
  if (numMonth <= 3) return "spring";
  else if (numMonth <= 6) return "summer";
  else if (numMonth <= 9) return "fall";
  else return "winter";
}

function getCssBySeason(season) {
  const cssObjects = cssProperty[season];
  return cssObjects.map(cssObject => {
    const rules = cssObject.property.join("\n");
    return `${cssObject.selector}{\n${rules}\n}`;
  }).join("\n\n");
}

function getDateFormat(uDate, option) {
  return new Intl.DateTimeFormat('fa-IR', option).format(uDate).convertDigits("en");
}

function activeMonthElement(allCls, whichCls, activeCls) {
  const dynamicElement = document.getElementsByClassName(allCls);
  for (const element of dynamicElement) {
    element.classList.remove(activeCls);
    if (element.classList.contains(whichCls)) {
      element.classList.add(activeCls);
    }
  }
}

function generateTemplateHTML(type, data) {
  if (type == "date")
    return `<li class="${data.class}"><span id="jalali">${data.jalali}</span><small id="miladi">${data.miladi}</small><small id="ghamari">${data.ghamari}</small></li>`;
  else if (type == "metaYear")
    return `<div class="year yr-${data.index} dynamic-element dynamic-element-${data.index}">${data.year}</div> <div class="year-meta myr-${data.index} dynamic-element dynamic-element-${data.index}">${data.arabic}<br>${data.miladi}</div>`;
  else if (type == "events")
    return `<li><span class="event-day">${data.day} </span><div class="event-title">${data.eventTitle}</div><span class="event-date-type"> ${data.date}</span></li>`;
  return "";
}

function convertDigits(to) {
  let str = this;
  const toCvn = this.getBaseConversionNumber(to)[to];
  const allDigits = this.getBaseConversionNumber("all");
  delete allDigits[to];
  Object.keys(allDigits).forEach(key => {
    str = this.CvnFromTo(allDigits[key], toCvn, str);
  });
  return str;
}

function CvnFromTo(fromDigits, toDigits, str) {
  for (let i = 0; i < toDigits.length; i++) {
    const regex = new RegExp(fromDigits[i], 'g');
    str = str.replace(regex, toDigits[i]);
  }
  return str;
}

function getBaseConversionNumber(label) {
  const faDigits = ['۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹', '۰'];
  const enDigits = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'];
  const arDigits = ['١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩', '٠'];

  if (label === 'all') return { fa: faDigits, en: enDigits, ar: arDigits };
  return { [label]: label === 'fa' ? faDigits : label === 'ar' ? arDigits : enDigits };
}

const monthContents = {
	
	 5: `محتوای مرداد:
  1.چهارشنبه 22 مرداد
  موضوع: مقایسه عملکرد محافظ برق تک‌فاز و دو‌فاز
  پلتفرم:
  اینستاگرام: اسلاید بصری
  لینکدین/آپارات: تحلیل فنی + نمودار جریان

 2.سه‌شنبه 28 مرداد
  موضوع: چرا کنتاکتور برای تابلو برق ضروریه؟
  پلتفرم:
  اینستاگرام: معرفی عمومی
  لینکدین/آپارات: ساختار، کاربرد، انتخاب کنتاکتور بر اساس جریان

 3.شنبه 1 شهریور
  موضوع: تفاوت محافظت با کنتاکتور و بدون آن در سناریو واقعی
  پلتفرم:
  اینستاگرام: اسلاید داستانی
  لینکدین/آپارات: مثال واقعی + نمودار خطای احتمالی

  استوری‌ها (۹ استوری / هفته‌ای ۲ تا):
  
  دوشنبه 20 مرداد: آموزش تست سالم بودن محافظ با مولتی‌متر
  جمعه 24 مرداد: نکته طلایی انتخاب محافظ برای واحدهای صنعتی
  شنبه 25 مرداد: معرفی کنتاکتور + شکل ظاهری + کاربرد در تابلو
  چهارشنبه 29 مرداد: تفاوت کنتاکتور با کلیدهای معمولی
  جمعه 31 مرداد: خلاصه تفاوت محافظ تک‌فاز/دو‌فاز به زبان ساده


  ویدیوی آپارات (1 عدد – انتهای ماه)
  عنوان: «چرا انتخاب محافظ برق مناسب می‌تونه کسب‌وکار شما رو نجات بده؟»
  فرمت: 1 دقیقه اول جذاب + نمودار مقایسه عملکرد محافظ و کنتاکتور
  انتشار: بین 30 مرداد تا 2 شهریور
  `,
	  6: `محتوای شهریور:
1. شنبه 1 شهریور
موضوع: تفاوت محافظت با کنتاکتور و بدون آن در سناریو واقعی
اینستاگرام: اسلاید داستانی
لینکدین/آپارات: مثال واقعی + نمودار خطای احتمالی

2. چهارشنبه 12 شهریور
موضوع: معرفی لیمیت سوییچ‌ها و کاربردهایشان
اینستاگرام: ویدیو کوتاه آموزشی
لینکدین/آپارات: بررسی تکنیکی + مثال‌های صنعتی

3. دوشنبه 24 شهریور
موضوع: چراغ سیگنال و نقش آن در تابلو برق‌ها
اینستاگرام: معرفی کاربردی
لینکدین/آپارات: کاربردهای تخصصی + نکات انتخاب

استوری‌ها (۸ استوری / ۲ استوری در هفته – چهارشنبه و پنجشنبه):
چهارشنبه 2 شهریور: معرفی محافظت با کنتاکتور در عمل
پنجشنبه 3 شهریور: ترفند افزایش طول عمر کنتاکتور
چهارشنبه 5 شهریور: کاربرد لیمیت سوییچ‌ها در صنعت
پنجشنبه 6 شهریور: نقش چراغ سیگنال در تابلو برق
پنجشنبه 13 شهریور: نکات انتخاب میکرو سوییچ
چهارشنبه 19 شهریور: روش‌های تست و نگهداری تجهیزات
پنجشنبه 20 شهریور: کاربرد میکروکنترلرها در تابلوهای هوشمند
چهارشنبه 26 شهریور: روش‌های تست و نگهداری تجهیزات


ویدیوی آپارات (1 عدد – انتهای ماه)
عنوان: «چگونه تجهیزات حفاظتی برق صنعتی از تابلو شما محافظت می‌کنند؟»
فرمت: ویدیو آموزشی 1 دقیقه‌ای با نمونه‌های عملی
انتشار: بین 28 شهریور تا 1 مهر`,
	 7: `محتوای مهر:
پست‌ها:

1. سه‌شنبه 8 مهر
موضوع: لیمیت‌سوییچ چیست و چه نقشی در اتوماسیون دارد؟
اینستاگرام: معرفی کاربردی و گرافیکی
لینکدین/آپارات: ساختار داخلی و دسته‌بندی‌های رایج لیمیت‌سوییچ

2. دوشنبه 14 مهر
موضوع: چرا انتخاب صحیح لیمیت‌سوییچ برای عملکرد سیستم حیاتی است؟
اینستاگرام: نکات خرید و مزایای استفاده صحیح
لینکدین/آپارات: جدول مقایسه‌ای انواع و نقش IP در انتخاب مناسب

3. شنبه 26 مهر
موضوع: لیمیت‌سوییچ در صنعت آسانسور؛ کاربرد واقعی
اینستاگرام: سناریوی تصویری
لینکدین/آپارات: تحلیل عملکرد لیمیت در توقف اضطراری

استوری‌ها (۶ استوری / چهارشنبه و پنج‌شنبه‌ها هر هفته):
چهارشنبه 2 مهر: معرفی ابتدایی لیمیت‌سوییچ + یک کاربرد صنعتی ساده
پنج‌شنبه 3 مهر: بررسی شکل فیزیکی لیمیت‌سوییچ + اجزای کلیدی آن
چهارشنبه 9 مهر: تفاوت لیمیت‌سوییچ مکانیکی با القایی
چهارشنبه 16 مهر: خطای رایج در نصب لیمیت‌سوییچ + راه حل آن
پنج‌شنبه 17 مهر: مقایسه کاربرد لیمیت‌سوییچ در خطوط تولید با تجهیزات مشابه
پنج‌شنبه 24 مهر: آموزش تصویری تنظیم فاصله عملکرد لیمیت‌سوییچ
ویدیوی آپارات (1 عدد – انتهای ماه)
عنوان: «لیمیت‌سوییچ؛ سنسور مکانیکی کوچک با تأثیر بزرگ»
فرمت: توضیح کاربرد صنعتی + نمودار خطی خطای احتمالی بدون لیمیت
انتشار: بین 27 تا 30 مهر`,
	 8: `محتوای آبان:
پست‌ها :

1. چهارشنبه 7 آبان
موضوع: چراغ سیگنال چیست و چرا در تابلو برق ضروری است؟
اینستاگرام: نمایش رنگ‌ها و معنی آن‌ها به صورت گرافیکی
لینکدین/آپارات: تحلیل وضعیت‌ها (روشن، خاموش، چشمک‌زن) + کاربرد صنعتی

2. شنبه 17 آبان
موضوع: معرفی میکروسوییچ و کاربرد آن در کنترل دقیق تجهیزات
اینستاگرام: معرفی محصول با عکس واقعی و محیط نصب
لینکدین/آپارات: انواع میکروسوییچ‌ها + نمودار دقت پاسخ‌دهی

3. دوشنبه 26 آبان
موضوع: مقایسه بین میکروسوییچ و لیمیت‌سوییچ برای کاربردهای دقیق
اینستاگرام: مقایسه تصویری
لینکدین/آپارات: جدول ویژگی‌ها + سناریو کاربردی صنعتی


استوری‌ها (۶ استوری / چهارشنبه و پنج‌شنبه‌ها هر هفته):
پنج‌شنبه 1 آبان: نحوه تست سالم بودن چراغ سیگنال با مولتی‌متر
چهارشنبه 7 آبان: تفاوت ظاهری چراغ سیگنال LED با لامپی
چهارشنبه 16 آبان: میکروسوییچ چیست؟ معرفی اولیه + کاربرد ساده
پنج‌شنبه 17 آبان: بررسی محل قرارگیری میکروسوییچ در خطوط اتوماسیون
چهارشنبه 21 آبان: چراغ سیگنال سبز یا قرمز؟ معنی رنگ‌ها در صنعت
پنج‌شنبه 29 آبان: نحوه نصب ایمن چراغ سیگنال در تابلو برق

ویدیوی آپارات (1 عدد – انتهای ماه)
عنوان: «نقش چراغ سیگنال و میکروسوییچ در جلوگیری از خطای اپراتور»
فرمت: ویدیوی مقایسه‌ای با مثال واقعی از خطاهای صنعتی
انتشار: بین 28 تا 30 آبان`,
	9: `محتوای آذر:
پست‌ها (۳ پست در ماه):

1. پنج‌شنبه 6 آذر
موضوع: میکروکنترلر در تابلو برق چه نقشی دارد؟
اینستاگرام: معرفی کاربرد با طراحی بصری
لینکدین/آپارات: ساختار داخلی، نحوه برنامه‌ریزی و اتصال به تجهیزات

2. سه‌شنبه 18 آذر
موضوع: آیا تابلو برق شما آماده زمستان است؟
اینستاگرام: اسلاید چک‌لیست
لینکدین/آپارات: بررسی مشکلات رایج در سرما + راهکارهای فنی

3. شنبه 29 آذر
موضوع: جمع‌بندی عملکرد تجهیزات حفاظتی در طول سال
اینستاگرام: ویدیو تایم‌لاین یا سریالی
لینکدین/آپارات: نمودار پیشرفت + مقایسه عملکرد تجهیزها

استوری‌ها (۸ استوری / چهارشنبه‌ و پنج‌شنبه‌ها):

چهارشنبه 5 آذر: آیا محافظ‌ها در سرما درست کار می‌کنند؟
پنج‌شنبه 2 آذر: معرفی سنسور دما و نقش آن در تابلو برق (تنها سری پشت‌سرهم)

چهارشنبه 12 آذر: فرق میکروکنترلر با PLC برای پروژه‌های کوچک
پنج‌شنبه 15 آذر: ترفند ذخیره انرژی با تنظیمات میکروکنترلر

چهارشنبه 19 آذر: خطرات یخ‌زدگی در تابلوهای فضای باز
پنج‌شنبه 20 آذر: ابزارهایی برای مقاوم‌سازی تابلو در زمستان

چهارشنبه 26 آذر: نکته مهم برای انتخاب میکروسوییچ مناسب فصل سرد
پنج‌شنبه 27 آذر: آموزش سریع بررسی اتصالات قبل از شب یلدا
`,
	10:`محتوای دی:
پست‌ها:

1. شنبه 13 دی
موضوع: آموزش انتخاب صحیح میکرو‌سوییچ برای پروژه‌های دقیق
اینستاگرام: اسلاید مقایسه‌ای
لینکدین/آپارات: بررسی تیپ‌ها، مکانیزم عملکرد، جنس قطعات

2. سه‌شنبه 23 دی
موضوع: گام‌هایی برای ارتقاء تابلو برق در سال جدید
اینستاگرام: چک‌لیست و نکات بصری
لینکدین/آپارات: معرفی تکنولوژی‌های جدید + راه‌های اقتصادی برای ارتقاء

استوری‌ها (۸ استوری / چهارشنبه و پنج‌شنبه‌ها ):

چهارشنبه 3 دی: چگونه نوسان برق در زمستان رخ می‌دهد؟
پنج‌شنبه 7 دی: آموزش تست مقاومت حرارتی محافظ‌ها (سری پشت سرهم)

چهارشنبه 10 دی: معرفی اجزای داخلی میکرو‌سوییچ
پنج‌شنبه 11 دی: تفاوت میکرو‌سوییچ صنعتی با خانگی

چهارشنبه 17 دی: چرا در زمستان تابلوها بیشتر آسیب می‌بینند؟
پنج‌شنبه 18 دی: روش عایق‌کاری سریع تابلو در محل نصب

پنج‌شنبه 25 دی: آموزش استفاده از اپ موبایل برای تست تابلو (Smart Paneling)

ویدیوی آپارات (1انتهای ماه)
عنوان: «۵ ارتقاء ساده برای تابلو برق که سال جدید رو متحول می‌کنه»
فرمت: آموزشی کاربردی با حالت قبل و بعد
انتشار: بین 27 تا 30 دی`,
	11: `محتوای بهمن:
پست‌ها:

1. سه‌شنبه 7 بهمن
موضوع: نقش کنتاکتور در کنترل ایمن سیستم‌های گرمایشی
اینستاگرام: نمایش عملکرد با تصویرسازی
لینکدین/آپارات: بررسی نمودار جریان در شرایط سرد

2. شنبه 18 بهمن
موضوع: آشنایی با مفهوم حفاظت مرحله‌ای در تابلو برق
اینستاگرام: محتوای آموزشی ساده
لینکدین/آپارات: تحلیل لایه‌های حفاظتی با سناریوی واقعی

3. چهارشنبه 22 بهمن
موضوع: نقش تجهیزات صنعتی در خودکفایی ملی (به مناسبت دهه فجر)
اینستاگرام: پست انگیزشی
لینکدین/آپارات: معرفی تکنولوژی‌های بومی‌سازی‌شده + مصاحبه کوتاه

استوری‌ها (۸ استوری / چهارشنبه و پنج‌شنبه‌ها، پخش‌شده):

چهارشنبه 8 بهمن: چرا در زمستان کنتاکتورها باید چک شوند؟
پنج‌شنبه 4 بهمن: راه‌کارهای افزایش عمر تجهیزات در هوای سرد (سری پشت سرهم)

چهارشنبه 15 بهمن: نقش محافظ برق در ادارات دولتی
پنج‌شنبه 16 بهمن: معرفی سنسورهای ایمنی در تابلو برق

چهارشنبه 22 بهمن: تاریخچه ساخت تجهیزات صنعتی در ایران
پنج‌شنبه 23 بهمن: معرفی ۲ برند ایرانی موفق در صنعت برق

چهارشنبه 29 بهمن: آموزش چک‌لیست پایان سال برای تابلوها
پنج‌شنبه 30 بهمن: چگونه تجهیزات مستهلک را قبل از سال نو تعویض کنیم؟

ویدیوی آپارات (1 عدد – انتهای ماه)
عنوان: «پروژه‌های برق صنعتی که ایران‌ساز هستند!»
فرمت: محتوای ترکیبی از معرفی تجهیزات بومی + مصاحبه/نریشن ملی
انتشار: بین 25 تا 30 بهمن`,
	12:  `محتوای اسفند:
پست‌ها:

1. دوشنبه 5 اسفند
موضوع: بررسی دلایل خرابی رایج تجهیزات برق در پایان سال
اینستاگرام: اسلاید هشداردهنده
لینکدین/آپارات: جدول مشکلات پرتکرار + راه‌حل پیشنهادی

2. چهارشنبه 20 اسفند
موضوع: محافظ برق ویژه تعطیلات نوروزی – چرا مهمه؟
اینستاگرام: ویدیوی کوتاه سناریویی
لینکدین/آپارات: تحلیل قطع و وصل‌های نوروز + آمار خسارت‌ها

3. دوشنبه 27 اسفند
موضوع: چک‌لیست نگهداری تابلو برق پیش از سال جدید
اینستاگرام: پست چک‌لیستی ساده و قابل ذخیره
لینکدین/آپارات: فایل PDF چک‌لیست + نکات تکمیلی فنی

استوری‌ها (۸ استوری / چهارشنبه و پنج‌شنبه‌ها، پخش‌شده):

چهارشنبه 6 اسفند: هشدار در مورد آسیب تجهیزات در تعطیلات
پنج‌شنبه 7 اسفند: راه‌حل نصب محافظ دائم (سری پشت‌سر‌هم)

چهارشنبه 13 اسفند: معرفی تجهیزات مناسب برای مناطق مرطوب و برفی
چهارشنبه 14 اسفند: نکته طلایی خاموش‌کردن تابلوها در ایام نوروز

پنج‌شنبه 21 اسفند: پیشنهاد ویژه تخفیف آخر سال روی محافظ‌ها
چهارشنبه 20 اسفند: آموزش نحوه ذخیره انرژی در تعطیلات

پنج‌شنبه 27 اسفند: معرفی خدمات پس از فروش برای محصولات برقی
چهارشنبه 28 اسفند: خداحافظی با سال، خوش‌آمدگویی به ایمنی بهتر

ویدیوی آپارات 
نوروز
انتشار: بین 25 تا 29 اسفند`,
};

function showMonthContent(monthNum) {
  const contentBox = document.querySelector(".month-content-box p");
  contentBox.innerText = monthContents[monthNum] || "محتوایی برای این ماه وارد نشده است.";
}

// 🔁 تغییر ماه با کلید چپ و راست
window.onkeyup = function (e) {
  const keyName = e.code;
  if (!["ArrowLeft", "ArrowRight"].includes(keyName)) return;

  const activeMonthDOM = document.querySelector(".month-letter.active-season-cr");
  if (!activeMonthDOM) return;

  let numberMonth = parseInt(activeMonthDOM.getAttribute("data-num"));
  numberMonth = keyName === "ArrowLeft" ? numberMonth - 1 : numberMonth + 1;

  if (numberMonth <= 0) numberMonth = 12;
  else if (numberMonth > 12) numberMonth = 1;

  const newMonthDOM = document.querySelector(`.month-letter[data-num="${numberMonth}"]`);
  if (newMonthDOM) {
    newMonthDOM.dispatchEvent(new Event("click"));
	showMonthContent(todayFa.month);
  }
}
