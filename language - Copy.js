// Bu funksiya səhifə yüklənəndə çağırılacaq
function initializeLanguage() {
  const savedLang = localStorage.getItem('selectedLanguage') || navigator.language.split('-')[0];
  const supportedLangs = ['az', 'en', 'ru'];
  const defaultLang = supportedLangs.includes(savedLang) ? savedLang : 'az';
  
  changeLanguage(defaultLang, true); // Səhifə yüklənərkən tərcümə et

  // Dil düymələrinə click hadisəsi əlavə et
  document.querySelectorAll('[data-language-switch]').forEach(button => {
    button.addEventListener('click', function() {
      const lang = this.getAttribute('data-language-switch');
      changeLanguage(lang);
    });
  });
}

// Bu funksiya dili dəyişir və tərcümələri tətbiq edir
function changeLanguage(lang, isInitial = false) {
  // Yalnız yeni bir dil seçiləndə yaddaşa yaz (səhifə ilk dəfə yüklənəndə yox)
  if (!isInitial) {
    localStorage.setItem('selectedLanguage', lang);
  }
  
  // `translations` obyekti hər səhifədə fərqli olacaq, ona görə də qlobal `window` obyektindən götürülür
  const currentTranslations = window.pageTranslations || {};

  // HTML lang atributunu yenilə
  document.documentElement.lang = lang;
  
  // Tərcümə ediləcək elementləri yenilə
  document.querySelectorAll('[data-translate]').forEach(element => {
    const key = element.getAttribute('data-translate');
    if (currentTranslations[lang] && currentTranslations[lang][key]) {
      element.textContent = currentTranslations[lang][key];
    }
  });

  // Dil düymələrinin "active" vəziyyətini yenilə
  document.querySelectorAll('.language-btn').forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-language-switch') === lang);
  });
}

// Səhifə tam yükləndikdən sonra dil funksiyasını işə sal
document.addEventListener('DOMContentLoaded', initializeLanguage);