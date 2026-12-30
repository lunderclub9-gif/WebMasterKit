import type { LocaleCode } from '../database/types';

export interface UiDictionary {
  brand: string;
  nav: {
    tools: string;
    seo: string;
    developer: string;
    workflows: string;
    guides: string;
    browseTools: string;
    home: string;
    converters: string;
    text: string;
    about: string;
    contact: string;
    data: string;
  };
  hero: {
    title: string;
    subtitle: string;
    primaryCta: string;
    secondaryCta: string;
    trustLine: string;
  };
  sections: {
    popular: string;
    recent: string;
    favorites: string;
    categories: string;
    workflowsTitle: string;
    workflowsSubtitle: string;
    guidesTitle: string;
    allTools: string;
    relatedTools: string;
    emptySearch: string;
    clearSearch: string;
  };
  search: {
    placeholder: string;
    label: string;
  };
  actions: {
    copy: string;
    copied: string;
    download: string;
    clear: string;
    example: string;
    format: string;
    minify: string;
    validate: string;
    encode: string;
    decode: string;
    convert: string;
    favoriteAdd: string;
    favoriteRemove: string;
    sendTo: string;
    themeLight: string;
    themeDark: string;
  };
  toolMeta: {
    whatItDoes: string;
    howToUse: string;
    practicalExample: string;
    commonMistakes: string;
    limitations: string;
    faq: string;
    privacyNote: string;
  };
  categories: {
    all: string;
    seo: string;
    developer: string;
    converters: string;
    text: string;
  };
  footer: {
    tagline: string;
    privacy: string;
    cookies: string;
    terms: string;
    about: string;
    contact: string;
    dataSync: string;
    copyright: string;
    noAccountNotice: string;
  };
  arabicFallbackNote: string;
}

export const TRANSLATIONS: Record<LocaleCode, UiDictionary> = {
  en: {
    brand: 'WebMasterKit',
    nav: {
      tools: 'Tools',
      seo: 'SEO',
      developer: 'Developer',
      workflows: 'Workflows',
      guides: 'Guides',
      browseTools: 'Browse Tools',
      home: 'Home',
      converters: 'Data Converters',
      text: 'Text Tools',
      about: 'About',
      contact: 'Contact',
      data: 'Data & Sync',
    },
    hero: {
      title: 'Free Online Tools for Developers, Website Owners, and Creators.',
      subtitle:
        'Format JSON, convert YAML and CSV, test regular expressions, and build clean SEO metadata directly in your browser. Nothing is uploaded and no account is required.',
      primaryCta: 'Explore All 15 Tools',
      secondaryCta: 'View Connected Workflows',
      trustLine: '100% free · Browser-side processing · No registration · EN / FR ready',
    },
    sections: {
      popular: 'Popular Utilities',
      recent: 'Recently Used',
      favorites: 'Saved Favorites',
      categories: 'Browse by Category',
      workflowsTitle: 'Connected Workflows',
      workflowsSubtitle:
        'Move directly between related utilities. Output is transferred only when you click a handoff button.',
      guidesTitle: 'Practical Guides',
      allTools: 'All Tools',
      relatedTools: 'Related Tools',
      emptySearch: 'No tools match your search query.',
      clearSearch: 'Reset search and filters',
    },
    search: {
      placeholder: 'Search JSON, CSV, regex, SEO...',
      label: 'Search tools',
    },
    actions: {
      copy: 'Copy',
      copied: 'Copied',
      download: 'Download',
      clear: 'Clear',
      example: 'Load Example',
      format: 'Format',
      minify: 'Minify',
      validate: 'Validate',
      encode: 'Encode',
      decode: 'Decode',
      convert: 'Convert',
      favoriteAdd: 'Save to favorites',
      favoriteRemove: 'Remove from favorites',
      sendTo: 'Send to',
      themeLight: 'Light mode',
      themeDark: 'Dark mode',
    },
    toolMeta: {
      whatItDoes: 'What this tool does',
      howToUse: 'How to use it',
      practicalExample: 'Practical example',
      commonMistakes: 'Common mistakes',
      limitations: 'Limitations',
      faq: 'Frequently asked questions',
      privacyNote: 'Privacy: Processing runs locally inside your browser. Inputs are not sent to a server.',
    },
    categories: {
      all: 'All Categories',
      seo: 'SEO Tools',
      developer: 'Developer Tools',
      converters: 'Data Converters',
      text: 'Text Tools',
    },
    footer: {
      tagline: 'Fast, privacy-first browser utilities. Every core tool stays completely free.',
      privacy: 'Privacy Policy',
      cookies: 'Cookie Policy',
      terms: 'Terms of Use',
      about: 'About',
      contact: 'Contact',
      dataSync: 'Data & Sync',
      copyright: '© 2026 WebMasterKit. All core tools are free to use.',
      noAccountNotice: 'No advertisements are currently active. Optional ad-free support is disabled.',
    },
    arabicFallbackNote: '',
  },
  fr: {
    brand: 'WebMasterKit',
    nav: {
      tools: 'Outils',
      seo: 'SEO',
      developer: 'Développeur',
      workflows: 'Parcours',
      guides: 'Guides',
      browseTools: 'Voir les outils',
      home: 'Accueil',
      converters: 'Convertisseurs',
      text: 'Texte',
      about: 'À propos',
      contact: 'Contact',
      data: 'Données & Sync',
    },
    hero: {
      title: 'Outils en ligne gratuits pour développeurs, propriétaires de sites et créateurs.',
      subtitle:
        'Formatez du JSON, convertissez YAML et CSV, testez des expressions régulières et générez vos balises SEO directement dans votre navigateur. Aucun envoi serveur, aucun compte requis.',
      primaryCta: 'Explorer les 15 outils',
      secondaryCta: 'Voir les parcours reliés',
      trustLine: '100 % gratuit · Traitement local · Sans inscription · EN / FR',
    },
    sections: {
      popular: 'Outils populaires',
      recent: 'Récemment utilisés',
      favorites: 'Favoris enregistrés',
      categories: 'Parcourir par catégorie',
      workflowsTitle: 'Parcours connectés',
      workflowsSubtitle:
        'Passez directement d’un outil à l’autre. Les données ne sont transférées que sur votre action explicite.',
      guidesTitle: 'Guides pratiques',
      allTools: 'Tous les outils',
      relatedTools: 'Outils associés',
      emptySearch: 'Aucun outil ne correspond à votre recherche.',
      clearSearch: 'Réinitialiser la recherche',
    },
    search: {
      placeholder: 'Rechercher JSON, CSV, regex, SEO...',
      label: 'Rechercher un outil',
    },
    actions: {
      copy: 'Copier',
      copied: 'Copié',
      download: 'Télécharger',
      clear: 'Effacer',
      example: 'Charger un exemple',
      format: 'Formater',
      minify: 'Minifier',
      validate: 'Valider',
      encode: 'Encoder',
      decode: 'Décoder',
      convert: 'Convertir',
      favoriteAdd: 'Ajouter aux favoris',
      favoriteRemove: 'Retirer des favoris',
      sendTo: 'Envoyer vers',
      themeLight: 'Mode clair',
      themeDark: 'Mode sombre',
    },
    toolMeta: {
      whatItDoes: 'Ce que fait cet outil',
      howToUse: 'Comment l’utiliser',
      practicalExample: 'Exemple pratique',
      commonMistakes: 'Erreurs courantes',
      limitations: 'Limites connues',
      faq: 'Questions fréquentes',
      privacyNote: 'Confidentialité : le traitement s’exécute localement dans votre navigateur. Aucune donnée n’est envoyée à un serveur.',
    },
    categories: {
      all: 'Toutes les catégories',
      seo: 'Outils SEO',
      developer: 'Outils développeur',
      converters: 'Convertisseurs de données',
      text: 'Outils texte',
    },
    footer: {
      tagline: 'Utilitaires rapides et respectueux de la vie privée. Tous les outils restent gratuits.',
      privacy: 'Confidentialité',
      cookies: 'Politique de cookies',
      terms: 'Conditions d’utilisation',
      about: 'À propos',
      contact: 'Contact',
      dataSync: 'Données & Sync',
      copyright: '© 2026 WebMasterKit. Tous les outils principaux sont gratuits.',
      noAccountNotice: 'Aucune publicité n’est active actuellement. L’option sans publicité est désactivée.',
    },
    arabicFallbackNote: '',
  },
  ar: {
    brand: 'WebMasterKit',
    nav: {
      tools: 'الأدوات',
      seo: 'SEO',
      developer: 'للمطورين',
      workflows: 'سير العمل',
      guides: 'الأدلة',
      browseTools: 'تصفح الأدوات',
      home: 'الرئيسية',
      converters: 'محولات البيانات',
      text: 'أدوات النص',
      about: 'حول الموقع',
      contact: 'اتصل بنا',
      data: 'البيانات والمزامنة',
    },
    hero: {
      title: 'أدوات ويب مجانية للمطورين وأصحاب المواقع وصناع المحتوى.',
      subtitle:
        'نسّق JSON وحوّل YAML وCSV واختبر التعبيرات النمطية وأنشئ وسوم SEO مباشرة داخل المتصفح دون رفع ملفاتك أو إنشاء حساب.',
      primaryCta: 'استكشف الأدوات الـ 15',
      secondaryCta: 'استعراض مسارات العمل',
      trustLine: 'مجاني 100% · معالجة محلية في المتصفح · بدون تسجيل',
    },
    sections: {
      popular: 'الأدوات الأكثر استخداماً',
      recent: 'استُخدمت مؤخراً',
      favorites: 'المفضلة',
      categories: 'التصفح حسب الفئة',
      workflowsTitle: 'مسارات عمل متصلة',
      workflowsSubtitle: 'انتقل بين الأدوات المترابطة مباشرة، ولا تُنقل البيانات إلا عند الضغط على زر الإرسال.',
      guidesTitle: 'أدلة عملية',
      allTools: 'جميع الأدوات',
      relatedTools: 'أدوات ذات صلة',
      emptySearch: 'لا توجد أدوات تطابق بحثك.',
      clearSearch: 'إعادة تعيين البحث',
    },
    search: {
      placeholder: 'ابحث عن JSON أو CSV أو regex أو SEO...',
      label: 'ابحث عن أداة',
    },
    actions: {
      copy: 'نسخ',
      copied: 'تم النسخ',
      download: 'تنزيل',
      clear: 'مسح',
      example: 'تحميل مثال',
      format: 'تنسيق',
      minify: 'تصغير',
      validate: 'تحقق',
      encode: 'ترميز',
      decode: 'فك الترميز',
      convert: 'تحويل',
      favoriteAdd: 'إضافة إلى المفضلة',
      favoriteRemove: 'إزالة من المفضلة',
      sendTo: 'إرسال إلى',
      themeLight: 'الوضع الفاتح',
      themeDark: 'الوضع الداكن',
    },
    toolMeta: {
      whatItDoes: 'ماذا تفعل هذه الأداة',
      howToUse: 'طريقة الاستخدام',
      practicalExample: 'مثال عملي',
      commonMistakes: 'أخطاء شائعة',
      limitations: 'القيود',
      faq: 'الأسئلة الشائعة',
      privacyNote: 'الخصوصية: تتم المعالجة محلياً داخل متصفحك ولا تُرسل مدخلاتك إلى أي خادم.',
    },
    categories: {
      all: 'جميع الفئات',
      seo: 'أدوات SEO',
      developer: 'أدوات المطورين',
      converters: 'محولات البيانات',
      text: 'أدوات النص',
    },
    footer: {
      tagline: 'أدوات سريعة تحترم الخصوصية وتبقى مجانية بالكامل.',
      privacy: 'سياسة الخصوصية',
      cookies: 'سياسة ملفات تعريف الارتباط',
      terms: 'شروط الاستخدام',
      about: 'حول الموقع',
      contact: 'اتصل بنا',
      dataSync: 'البيانات والمزامنة',
      copyright: '© 2026 WebMasterKit. جميع الأدوات الأساسية مجانية.',
      noAccountNotice: 'الإعلانات غير مفعلة حالياً.',
    },
    arabicFallbackNote:
      'واجهة الموقع جاهزة للغة العربية واتجاه RTL. الشروحات التفصيلية للأدوات متوفرة حالياً باللغة الإنجليزية.',
  },
};
