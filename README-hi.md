# dsh-safety-ledger-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` डिफ़ॉल्ट PTC मोड के लिए अनुकूलित) · Node `^24.22.3 || >=26.13.1` · ऑफ़लाइन रीड-ओनली लोकल प्लगइन
<!-- /automd:compat -->

## परिचय

`dsh-safety-ledger-check` निर्माण सुरक्षा अधिकारियों, दस्तावेज़ नियंत्रकों और पर्यवेक्षकों के लिए एक ऑफ़लाइन रीड-ओनली DeepSeek Harness प्लगइन है। यह JSON या YAML सुरक्षा प्रशिक्षण और योग्यता लेजर पढ़ता है, 10 संस्करणित नियमों (`2026.1`) से 24/32 घंटे प्रशिक्षण, त्रि-स्तरीय शिक्षा, चार रिकॉर्ड तत्व, विशेष-कार्य प्रमाणपत्र संख्या व वैधता और छह माह की परिवीक्षा की पंक्ति-दर-पंक्ति जांच करता है और सटीक अनुच्छेद उद्धरण के साथ Markdown तथा JSON रिपोर्ट देता है।

![dsh-safety-ledger-check टूल परिणाम कार्ड](docs/assets/dsh-safety-ledger-check-tool-card-2026-12-13.png)

> **प्रभावी तिथि एवं सीमा सूचना**: यह प्लगइन केवल **लेजर** की जांच करता है, कार्यस्थल की नहीं। नियम-सेट SAWS डिक्री सं. 3 और MOHURD डिक्री सं. 60 (2025-12-17 को जारी, **2026-06-01 से प्रभावी**) को उद्धृत करता है। यह राष्ट्रीय पोर्टल पर प्रमाणपत्र की सत्यता नहीं जांचता, 10 में से केवल 1 सुरक्षा लेजर कवर करता है और `SL-009` (ट्रेड मिलान) को फ़ज़ी मिलान से होने वाले जोखिम के कारण जानबूझकर `notImplemented` रखा गया है।

## त्वरित शुरुआत

1. प्लगइन इंस्टॉल करें:

   ```sh
   dsh plugin --profile <name> add dsh-safety-ledger-check
   ```

2. अपने profile में सक्षम करें:

   ```yaml
   - insert:
       - id: dsh-safety-ledger-check
         name: dsh-safety-ledger-check
   ```

3. इंस्टॉलेशन सत्यापित करें और बंडल सैंपल चलाएं:

   ```sh
   # macOS / Linux
   dsh --profile <name> --dump-config | grep 'dsh-safety-ledger-check'
   # Windows PowerShell
   dsh --profile <name> --dump-config | Select-String 'dsh-safety-ledger-check'
   pnpm install && pnpm run build
   node samples/quickstart/run.mjs
   ```

   बंडल सैंपल (`samples/quickstart/input/SL-001-unsafe.yaml`) का परिणाम: `safety_ledger_check: 1 issue(s) — error 1, warn 0, info 0`, `skipped: 0`।

![dsh-safety-ledger-check क्विकस्टार्ट आउटपुट](docs/assets/quickstart.png)

अनइंस्टॉल: `dsh plugin --profile <name> remove dsh-safety-ledger-check`।

## मुख्य क्षमताएं

- **10 संस्करणित नियम (`2026.1`)**: 24/32 घंटे प्रशिक्षण, त्रि-स्तरीय शिक्षा, चार प्रशिक्षण तत्व, प्रमाणपत्र संख्या, वैधता अवधि, 6 माह परिवीक्षा और टेम्पलेट प्लेसहोल्डर की जांच।
- **साक्ष्य-आधारित गंभीरता सीमा**: `direct` नियम `error` तक, `derived-from-principle` (`SL-005`) `warn` तक, `institutional-configuration` (`SL-011`) `info` तक सीमित।
- **स्पष्ट सुरक्षा अपवाद (`SL-009`)**: फ़ज़ी ट्रेड मिलान से बचने के लिए `notImplemented`।
- **शब्दशः उद्धरण गेट**: `rules/evidence/clauses.md` को `pnpm run check:citations` से सत्यापित किया जाता है।
- **स्पष्ट स्किप रिपोर्टिंग**: अनुपस्थित कॉलम या निष्क्रिय नियम `skipped` में दिखते हैं।

## कार्यप्रणाली

![dsh-safety-ledger-check फ़्लो आरेख](docs/assets/dsh-safety-ledger-check-flow-v5-light.svg)

`safety_ledger_check` मेमोरी में JSON/YAML लेजर पढ़कर `src/model.ts` से कॉलम सामान्यीकृत करता है, `rules/safety-ledger-check.yaml` लागू करता है और मूल फ़ाइल बदले बिना Markdown व `reportJson` लौटाता है।

## कमांड, टूल और UI

1 रीड-ओनली टूल पंजीकृत करता है; कोई स्लैश कमांड या वेब रूट नहीं:

| टूल | पैरामीटर | विवरण |
|---|---|---|
| `safety_ledger_check` | `file` / `material` (एक अनिवार्य), `rulesFile` (वैकल्पिक), `only` (वैकल्पिक) | सुरक्षा प्रशिक्षण व योग्यता लेजर जांचता है और निष्कर्ष व JSON लौटाता है |

## कॉन्फ़िगरेशन

बिना कॉन्फ़िगरेशन के चलता है; `cordis.yml` में 5 वैकल्पिक कुंजियां (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`) सेट की जा सकती हैं:

```yaml
- insert:
    - id: dsh-safety-ledger-check
      name: dsh-safety-ledger-check
      config:
        disabledRules: [SL-011]
        skipNotes: 2026 की आंतरिक अभिलेख नीति के अनुसार
        timeoutMs: 180000
```

विवरण [docs/configuration.md](docs/configuration.md) में देखें।

## सुरक्षा सीमाएं, अनुमतियां और ज्ञात सीमाएं

- **ऑफ़लाइन व रीड-ओनली**: `network: false`, `writes: []`, `external: []` ([PRIVACY.md](PRIVACY.md), [SECURITY.md](SECURITY.md) देखें)।
- **केवल लेजर सीमा**: प्रमाणपत्र की ऑनलाइन सत्यता या प्रशिक्षण गुणवत्ता का मूल्यांकन नहीं करता।
- **एकल लेजर कवरेज**: 10 में से केवल सुरक्षा शिक्षा व योग्यता लेजर।
- **प्रभावी तिथि सीमा**: डिक्री सं. 60, 2026-06-01 से प्रभावी; पुराने लेजर के लिए `rulesFile` बदलें।

## संगतता

| आइटम | आवश्यकता |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` डिफ़ॉल्ट PTC मोड के लिए अनुकूलित) |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| पैकेज मैनेजर | `pnpm@11.28.5` |
| रनटाइम | क्रॉस-प्लेटफ़ॉर्म शुद्ध ESM |

## विस्तार और उन्नत उपयोग

- **कस्टम नियम-सेट**: `rulesFile` के माध्यम से पुरानी या स्थानीय नीति लागू करें।
- **लक्षित पुनः जांच**: `only: ["SL-001"]` पास करें।

## FAQ

**क्या शून्य समस्या का अर्थ पूर्ण अनुपालन है?**
नहीं। `skipped` सूची जांचें और याद रखें कि खाली सेल केवल लेजर में अनुपस्थिति दर्शाते हैं।

**`SL-009` (ट्रेड मिलान) लागू क्यों नहीं है?**
फ़ज़ी मिलान भिन्न क्रेन भूमिकाओं को एक मान सकता है, जिससे गंभीर जोखिम पैदा होता है; इसलिए यह `notImplemented` है।

**`SL-005` अधिकतम `warn` तक क्यों सीमित है?**
SAWS डिक्री 3 अनुच्छेद 12 मुख्यतः विनिर्माण उद्योग को नामित करता है, इसलिए निर्माण क्षेत्र हेतु यह `derived-from-principle` (`warn`) है।

## इकोसिस्टम और अंतर-संचालन

केवल `safety_ledger_check` टूल पंजीकृत करता है और `dsh-safety-brief-check` के साथ काम करता है। पूरी सूची [docs/family.md](docs/family.md) में देखें।

## विकास और लाइसेंस

```sh
pnpm install
pnpm run check   # typecheck + test + check:citations + check:readmes + verify:self-contained + check:lockfile
pnpm run build
```

[Apache License 2.0](LICENSE) लाइसेंस के अंतर्गत।
