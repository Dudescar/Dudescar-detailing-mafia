"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import type { ServiceFeature, ServiceItem } from "@/types/cms";

export type ServiceLanguage = "en" | "ml";

const STORAGE_KEY = "dcdm_service_lang";

interface ServiceTranslation {
  tag: string;
  title: string;
  description: string;
  full_description: string;
  benefits: Record<string, string>;
  features: Record<string, { title: string; description: string }>;
}

const SERVICE_TRANSLATIONS_BY_SLUG: Record<string, ServiceTranslation> = {
  "paint-protection-film": {
    tag: "അദൃശ്യ കവചം",
    title: "പെയിന്റ് പ്രൊട്ടക്ഷൻ ഫിലിം",
    description:
      "കല്ലുകൾ തട്ടിയുണ്ടാകുന്ന പാടുകൾ, പോറലുകൾ, റോഡിലെ മാലിന്യങ്ങൾ എന്നിവയിൽ നിന്ന് പെയിന്റിനെ സംരക്ഷിക്കുന്ന സുതാര്യവും സ്വയം പൂർവ്വസ്ഥിതിയിലാകുന്നതുമായ കവചം.",
    full_description:
      "റോഡിലെ കല്ലുകളുടെ ആഘാതം താങ്ങാനും ചൂടിൽ നേരിയ പോറലുകൾ സ്വയം മായ്ക്കാനും ശേഷിയുള്ള, കൃത്യതയോടെ കട്ട് ചെയ്ത ടി.പി.യു പെയിന്റ് പ്രൊട്ടക്ഷൻ ഫിലിം.",
    benefits: {
      "Self-healing top coat": "സ്വയം ഭേദമാകുന്ന ടോപ്പ് കോട്ട്",
      "UV & yellowing resistance": "യു.വി രശ്മികളെയും മഞ്ഞനിറത്തെയും പ്രതിരോധിക്കുന്നു",
      "10-year manufacturer warranty": "10 വർഷത്തെ നിർമ്മാതാവിന്റെ വാറന്റി",
    },
    features: {
      "Computer-Cut Precision": {
        title: "കമ്പ്യൂട്ടർ-കട്ട് കൃത്യത",
        description:
          "ഫാക്ടറി പെയിന്റിൽ ബ്ലേഡ് തട്ടാതെ, അരികുകൾ കൃത്യമായി ഒതുങ്ങുന്ന പ്ലോട്ടർ-കട്ട് ടെംപ്ലേറ്റുകൾ.",
      },
      "Heat-Activated Self-Healing": {
        title: "ചൂടിൽ സ്വയം ഭേദമാകുന്ന സാങ്കേതികവിദ്യ",
        description:
          "സൂര്യപ്രകാശമോ ചെറുചൂടുവെള്ളമോ തട്ടുമ്പോൾ ചെറിയ സ്വിർൾ പാടുകൾ പൂർണ്ണമായും അപ്രത്യക്ഷമാകുന്നു.",
      },
    },
  },
  "ceramic-coating": {
    tag: "ആഴമേറിയ തിളക്കം",
    title: "സെറാമിക് കോട്ടിംഗ്",
    description:
      "കണ്ണാടി പോലെയുള്ള ഷോറൂം തിളക്കവും വെള്ളവും അഴുക്കും തങ്ങിനിൽക്കാത്ത ദീർഘകാല സംരക്ഷണവും നൽകുന്നു.",
    full_description:
      "ആസിഡ് മഴ, പക്ഷിക്കാഷ്ഠം, യു.വി ഓക്സിഡേഷൻ എന്നിവയിൽ നിന്ന് ക്ലിയർ കോട്ടിനെ സംരക്ഷിക്കുന്ന, തന്മാത്രാ തലത്തിൽ ബന്ധിക്കപ്പെടുന്ന മൾട്ടി-ലെയർ SiO2 സെറാമിക് കവചം.",
    benefits: {
      "Extreme hydrophobic beading": "വെള്ളത്തെയും ചെളിയെയും അകറ്റുന്ന ഹൈഡ്രോഫോബിക് സംരക്ഷണം",
      "Deep mirror gloss": "കണ്ണാടി പോലെയുള്ള ആഴമേറിയ തിളക്കം",
      "Easier maintenance washes": "വാഹനം കഴുകാനും പരിപാലിക്കാനും എളുപ്പം",
    },
    features: {
      "9H Molecular Bond": {
        title: "9H തന്മാത്രാ സംരക്ഷണ പാളി",
        description:
          "പോളിഷ് ചെയ്ത ക്ലിയർ കോട്ടിന് മുകളിൽ സ്ഥിരതയുള്ള ഒരു ഗ്ലാസ് കവചം തീർക്കുന്നു.",
      },
      "Hydrophobic Water Beading": {
        title: "വെള്ളം തങ്ങിനിൽക്കാത്ത പ്രതലം",
        description:
          "ചെളിയും മഴവെള്ളവും റോഡിലെ പൊടിയും തങ്ങിനിൽക്കാതെ എളുപ്പത്തിൽ കഴുകി കളയാം.",
      },
    },
  },
  "nano-diamond-ceramic": {
    tag: "ഉയർന്ന കാഠിന്യം",
    title: "നാനോ ഡയമണ്ട് സെറാമിക്",
    description:
      "അസാധാരണമായ വ്യക്തതയും ഈടും ഉറപ്പാക്കുന്ന നൂതന നാനോ-ഡയമണ്ട് സാങ്കേതികവിദ്യയിലുള്ള സംരക്ഷണം.",
    full_description:
      "സമാനതകളില്ലാത്ത മിനുസവും രാസവസ്തുക്കളോടുള്ള പ്രതിരോധവും നൽകുന്ന ഉയർന്ന സാന്ദ്രതയുള്ള നാനോ-ഡയമണ്ട് കോട്ടിംഗ്.",
    benefits: {
      "High scratch resistance": "ഉയർന്ന പോറൽ പ്രതിരോധം",
      "Ultra-slick surface": "അതിമൃദുവായ പ്രതലം",
      "Long-term gloss retention": "ദീർഘകാലം നിലനിൽക്കുന്ന തിളക്കം",
    },
    features: {
      "Multi-Layer Clarity": {
        title: "മൾട്ടി-ലെയർ തെളിച്ചം",
        description:
          "മെറ്റാലിക് ഫ്ലേക്കുകൾക്കും കടും നിറങ്ങൾക്കും ആഴമേറിയ തിളക്കവും വ്യക്തതയും നൽകുന്നു.",
      },
    },
  },
  "graphene-coating": {
    tag: "നൂതന സംരക്ഷണം",
    title: "ഗ്രാഫീൻ കോട്ടിംഗ്",
    description:
      "ചൂട് കുറയ്ക്കുകയും വെള്ളപ്പാടുകൾ തടയുകയും ചെയ്യുന്ന, പെയിന്റിന് ആഴത്തിലുള്ള തിളക്കം നൽകുന്ന മികച്ച കോട്ടിംഗ്.",
    full_description:
      "കേരളത്തിലെ കടുത്ത ചൂടിനും മഴക്കാല സാഹചര്യങ്ങൾക്കും അനുയോജ്യമായി രൂപകൽപ്പന ചെയ്ത കാർബൺ-ഗ്രാഫീൻ സെറാമിക് കോട്ടിംഗ്.",
    benefits: {
      "Lower water spotting": "വെള്ളപ്പാടുകൾ കുറയ്ക്കുന്നു",
      "High thermal dissipation": "ഉയർന്ന ചൂട് പ്രതിരോധ ശേഷി",
      "Deep wet look": "എപ്പോഴും നനഞ്ഞതുപോലെയുള്ള തിളക്കം",
    },
    features: {
      "Thermal & Spot Resistance": {
        title: "ചൂടിനെയും പാടുകളെയും പ്രതിരോധിക്കുന്നു",
        description:
          "ബോഡിയിൽ ചൂട് തങ്ങിനിൽക്കുന്നത് കുറയ്ക്കുകയും ഹാർഡ്-വാട്ടർ പാടുകൾ വരുന്നത് തടയുകയും ചെയ്യുന്നു.",
      },
    },
  },
  "borophene-coating": {
    tag: "അതിശക്തമായ പ്രകടനം",
    title: "ബോറോഫീൻ കോട്ടിംഗ്",
    description:
      "അതികഠിനമായ സാഹചര്യങ്ങളിലും ദീർഘകാല ഈട് നൽകുന്നതിനായി രൂപകൽപ്പന ചെയ്ത ആധുനിക തന്മാത്രാ സംരക്ഷണ പാളി.",
    full_description:
      "ഈ രംഗത്തെ ഏറ്റവും മികച്ച കാഠിന്യവും വ്യക്തതയും നൽകുന്ന പുതുതലമുറ ബോറോഫീൻ സംരക്ഷണം.",
    benefits: {
      "Extreme chemical resistance": "രാസവസ്തുക്കളിൽ നിന്ന് കടുത്ത സംരക്ഷണം",
      "Glass-like optical depth": "ഗ്ലാസ് പോലെയുള്ള ആഴമേറിയ തെളിച്ചം",
      "Extended durability": "ദീർഘകാലം നിലനിൽക്കുന്ന ഈട്",
    },
    features: {
      "Extreme Chemical Shield": {
        title: "കരുത്തുറ്റ കെമിക്കൽ കവചം",
        description:
          "കഠിനമായ കാലാവസ്ഥയിലും ഉരസലുകളെയും ആസിഡ് ഘടകങ്ങളെയും ചെറുത്തുനിൽക്കാൻ ശേഷിയുള്ളത്.",
      },
    },
  },
  "sunfilm-tinting": {
    tag: "തണുത്ത ക്യാബിൻ",
    title: "സൺഫിലിം ടിന്റിംഗ്",
    description:
      "കാഴ്ചയ്ക്ക് യാതൊരു തടസ്സവുമില്ലാതെ കഠിനമായ ചൂടിനെയും അൾട്രാവയലറ്റ് രശ്മികളെയും പ്രതിരോധിക്കുന്ന പ്രീമിയം സൺഫിലിം.",
    full_description:
      "വാഹനത്തിനുള്ളിലെ താപനില കുറയ്ക്കുകയും ലെതർ സീറ്റുകളെയും ഇന്റീരിയർ ഭാഗങ്ങളെയും സംരക്ഷിക്കുകയും ചെയ്യുന്ന ഇൻഫ്രാറെഡ് പ്രതിരോധ ഫിലിമുകൾ.",
    benefits: {
      "99% UV rejection": "99% യു.വി രശ്മി പ്രതിരോധം",
      "High infrared heat rejection": "ഉയർന്ന ഇൻഫ്രാറെഡ് ചൂട് തടയൽ",
      "Zero signal interference": "മൊബൈൽ/ജി.പി.എസ് സിഗ്നലുകൾക്ക് തടസ്സമില്ല",
    },
    features: {
      "Infrared Heat Rejection": {
        title: "ഇൻഫ്രാറെഡ് ചൂട് നിയന്ത്രണം",
        description:
          "കേരളത്തിലെ കഠിനമായ വേനൽക്കാലത്ത് ക്യാബിനിനുള്ളിലെ ചൂട് ഗണ്യമായി കുറയ്ക്കുന്നു.",
      },
    },
  },
  "premium-accessories": {
    tag: "തിരഞ്ഞെടുത്ത അപ്‌ഗ്രേഡുകൾ",
    title: "പ്രീമിയം ആക്‌സസറികൾ",
    description:
      "വിശ്വസ്തരായ ആഗോള നിർമ്മാതാക്കളിൽ നിന്നുള്ള മികച്ച സൗകര്യവും ഭംഗിയും ഉപയോഗക്ഷമതയും നൽകുന്ന ആക്‌സസറികൾ.",
    full_description:
      "വിദഗ്ദ്ധരായ സ്റ്റുഡിയോ ടെക്നീഷ്യൻമാർ വൃത്തിയായി ഫിറ്റ് ചെയ്തു നൽകുന്ന മികച്ച ഇന്റീരിയർ, ലൈറ്റിംഗ്, സുരക്ഷാ അപ്‌ഗ്രേഡുകൾ.",
    benefits: {
      "OEM-grade fitment": "ഒ.ഇ.എം നിലവാരത്തിലുള്ള കൃത്യമായ ഫിറ്റ്മെന്റ്",
      "Trusted global brands": "വിശ്വസ്തരായ ആഗോള ബ്രാൻഡുകൾ",
      "Clean wiring & installation": "വൃത്തിയുള്ള വയറിംഗും ഇൻസ്റ്റാളേഷനും",
    },
    features: {
      "OEM Fit & Finish": {
        title: "ഒറിജിനൽ ഫിറ്റിംഗും ഫിനിഷും",
        description:
          "വാഹനത്തിന്റെ വാറന്റിയെ ബാധിക്കാത്ത ഫാക്ടറി നിലവാരത്തിലുള്ള സുരക്ഷിത ഇൻസ്റ്റാളേഷൻ.",
      },
    },
  },
  "custom-paint-jobs": {
    tag: "വേറിട്ട ശൈലി",
    title: "കസ്റ്റം പെയിന്റ് വർക്കുകൾ",
    description:
      "വിദഗ്ദ്ധരായ പെയിന്റ് ടെക്നീഷ്യൻമാർ ഒരുക്കുന്ന പ്രത്യേക നിറങ്ങളും കുറ്റമറ്റ ഫിനിഷിംഗും.",
    full_description:
      "ഷോറൂം നിറങ്ങളോട് കൃത്യമായി യോജിക്കുന്ന, പൊടിരഹിത ബൂത്തിൽ തയ്യാറാക്കിയ കസ്റ്റം പെയിന്റ് വർക്കുകളും കാലിപ്പർ ഫിനിഷുകളും.",
    benefits: {
      "Dust-controlled paint booth": "പൊടി നിയന്ത്രിത പെയിന്റ് ബൂത്ത്",
      "OEM & custom color matching": "ഒ.ഇ.എം & കസ്റ്റം കളർ മാച്ചിംഗ്",
      "Multi-stage wet sanding & polish": "മൾട്ടി-സ്റ്റേജ് വെറ്റ് സാൻഡിംഗും പോളിഷിംഗും",
    },
    features: {
      "Booth-Cured Finish": {
        title: "ബൂത്ത്-ക്യൂർഡ് ഫിനിഷ്",
        description:
          "കണ്ണാടി പോലെയുള്ള പ്രതിഫലനത്തിനായി മൾട്ടി-സ്റ്റേജ് സാൻഡിംഗും പ്രൊഫഷണൽ പോളിഷിംഗും.",
      },
    },
  },
  "underbody-protection": {
    tag: "ഏത് റോഡിലും സുരക്ഷ",
    title: "അണ്ടർബോഡി പ്രൊട്ടക്ഷൻ",
    description:
      "കേരളത്തിലെ മഴയ്ക്കും റോഡ് സാഹചര്യങ്ങൾക്കും അനുയോജ്യമായ, തുരുമ്പിൽ നിന്നും ആഘാതങ്ങളിൽ നിന്നും കരുത്തുറ്റ സംരക്ഷണം.",
    full_description:
      "ശക്തമായ മഴയെയും തീരദേശത്തെ ഈർപ്പത്തെയും പ്രതിരോധിക്കുന്ന റബ്ബറൈസ്ഡ് ആന്റി-റസ്റ്റ്, സൗണ്ട്-ഡെഡനിംഗ് അണ്ടർബോഡി കോട്ടിംഗുകൾ.",
    benefits: {
      "Rust & corrosion shield": "തുരുമ്പിൽ നിന്നും ദ്രവിക്കലിൽ നിന്നും സംരക്ഷണം",
      "Stone chip dampening": "കല്ലുകൾ തട്ടിയുണ്ടാകുന്ന ആഘാതം കുറയ്ക്കുന്നു",
      "Reduced road noise": "റോഡിൽ നിന്നുള്ള ശബ്ദം കുറയ്ക്കുന്നു",
    },
    features: {
      "Monsoon & Coastal Defence": {
        title: "മൺസൂൺ & തീരദേശ സുരക്ഷ",
        description:
          "ഷാസി റെയിലുകൾ, വീൽ വെല്ലുകൾ, സസ്പെൻഷൻ ഭാഗങ്ങൾ എന്നിവയെ തുരുമ്പിൽ നിന്ന് സംരക്ഷിക്കുന്നു.",
      },
    },
  },
};

export function getLocalizedServiceBoxText(
  service: ServiceItem,
  lang: ServiceLanguage
): {
  tag: string;
  title: string;
  description: string;
  exploreLabel: string;
  viewBookLabel: string;
  fromLabel: string;
} {
  if (lang === "ml") {
    const translated = SERVICE_TRANSLATIONS_BY_SLUG[service.slug];
    if (translated) {
      return {
        tag: translated.tag,
        title: translated.title,
        description: translated.description,
        exploreLabel: "കൂടുതൽ അറിയുക",
        viewBookLabel: "വിവരങ്ങൾ കാണുക & ബുക്ക് ചെയ്യുക",
        fromLabel: "ആരംഭ വില",
      };
    }

    return {
      tag: service.tag ?? "",
      title: service.title,
      description: service.description,
      exploreLabel: "കൂടുതൽ അറിയുക",
      viewBookLabel: "വിവരങ്ങൾ കാണുക & ബുക്ക് ചെയ്യുക",
      fromLabel: "ആരംഭ വില",
    };
  }

  return {
    tag: service.tag ?? "",
    title: service.title,
    description: service.description,
    exploreLabel: "Explore treatment",
    viewBookLabel: "View details & book",
    fromLabel: "From",
  };
}

export function getLocalizedServiceDetailText(
  service: ServiceItem,
  features: ServiceFeature[],
  lang: ServiceLanguage
) {
  if (lang !== "ml") {
    return {
      tag: service.tag || "Treatment",
      title: service.title,
      fullDescription: service.full_description || service.description,
      startingFromLabel: "Starting from",
      bookLabel: `Book ${service.title}`,
      benefitsHeadingPrefix: "Key Benefits /",
      benefitsHeadingRest: "Why owners choose this",
      benefits: service.benefits ?? [],
      featuresHeadingPrefix: "Specifications /",
      featuresHeadingRest: "Included Features",
      features,
      galleryHeadingPrefix: "Showcase /",
      galleryHeadingRest: `${service.title} Gallery`,
    };
  }

  const translated = SERVICE_TRANSLATIONS_BY_SLUG[service.slug];
  const localizedTitle = translated?.title || service.title;

  return {
    tag: translated?.tag || service.tag || "സേവനം",
    title: localizedTitle,
    fullDescription:
      translated?.full_description ||
      translated?.description ||
      service.full_description ||
      service.description,
    startingFromLabel: "ആരംഭ വില",
    bookLabel: `${localizedTitle} ബുക്ക് ചെയ്യുക`,
    benefitsHeadingPrefix: "പ്രധാന ഗുണങ്ങൾ /",
    benefitsHeadingRest: "എന്തുകൊണ്ട് ഇത് തിരഞ്ഞെടുക്കണം",
    benefits: (service.benefits ?? []).map(
      (b) => translated?.benefits[b] ?? b
    ),
    featuresHeadingPrefix: "പ്രത്യേകതകൾ /",
    featuresHeadingRest: "ഉൾപ്പെടുത്തിയിരിക്കുന്ന സവിശേഷതകൾ",
    features: features.map((feat) => {
      const fTrans = translated?.features[feat.title];
      return fTrans
        ? { ...feat, title: fTrans.title, description: fTrans.description }
        : feat;
    }),
    galleryHeadingPrefix: "ഗാലറി /",
    galleryHeadingRest: `${localizedTitle} ചിത്രങ്ങൾ`,
  };
}

const ServiceLanguageContext = createContext<{
  language: ServiceLanguage;
  setLanguage: (lang: ServiceLanguage) => void;
}>({
  language: "en",
  setLanguage: () => {},
});

export function ServiceLanguageProvider({
  children,
  initialLanguage = "en",
}: {
  children: ReactNode;
  initialLanguage?: ServiceLanguage;
}) {
  const [language, setLanguageState] = useState<ServiceLanguage>(initialLanguage);

  useEffect(() => {
    if (initialLanguage === "ml") return;
    try {
      const saved = window.sessionStorage.getItem(STORAGE_KEY);
      if (saved === "ml" || saved === "en") {
        setLanguageState(saved);
      }
    } catch {
      // Ignore storage access errors
    }
  }, [initialLanguage]);

  function setLanguage(next: ServiceLanguage) {
    setLanguageState(next);
    try {
      window.sessionStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage access errors
    }
  }

  return (
    <ServiceLanguageContext.Provider value={{ language, setLanguage }}>
      {children}
    </ServiceLanguageContext.Provider>
  );
}

export function useServiceLanguage() {
  return useContext(ServiceLanguageContext);
}
