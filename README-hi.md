# dsh-safety-ledger-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[中文](README.md) | [English](README-en.md) | [Español](README-es.md) | [Português](README-pt.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · ऑफ़लाइन केवल-पठन स्थानीय प्लगइन
<!-- automd:compat -->

<!-- automd:npm-downloads -->
> npm कुल डाउनलोड: **4,773** (2026-10-23 से 2026-12-21, [आधिकारिक API](https://api.npmjs.org/downloads/point/2026-10-23:2026-12-21/dsh-safety-ledger-check); npm आधिकारिक गणना, CI/मिरर/बॉट सहित)
<!-- /automd:npm-downloads -->

## अवलोकन

`dsh-safety-ledger-check` निर्माण सुरक्षा अधिकारियों, दस्तावेज़ नियंत्रकों और पर्यवेक्षकों के लिए कर्मचारी सुरक्षा प्रशिक्षण और योग्यता रजिस्टरों का ऑडिट करने वाला DeepSeek Harness प्लगइन है। यह JSON या YAML रजिस्टर पढ़ता है, 10 संस्करणित नियम लागू करता है (पूर्व-कार्य प्रशिक्षण घंटे, त्रि-स्तरीय सुरक्षा शिक्षा, प्रशिक्षण रिकॉर्ड तत्व, विशेष-संचालन प्रमाणपत्र संख्या और वैधता अवधि, तथा छह-माह की परिवीक्षा अवधि), और सटीक पंक्ति, फ़ील्ड व खंड उद्धरणों के साथ Markdown रिपोर्ट तथा संरचित JSON लौटाता है।

![dsh-safety-ledger-check tool result card](docs/assets/dsh-safety-ledger-check-tool-card-2026-12-13.png)

> **नियामक प्रभावी-तिथि और सीमा सूचना**: यह प्लगइन **रजिस्टर** का ऑडिट करता है, कार्यस्थल का नहीं; खाली सेल अनुपस्थित घटना के बजाय गायब रिकॉर्ड दर्शाते हैं। बंडल नियम SAWS आदेश सं. 3 और MOHURD आदेश सं. 60 (2025-12-17 को जारी, **2026-06-01 से प्रभावी**, दस्तावेज़ सं. 75 [2008] को निरस्त करते हुए) का संदर्भ देते हैं। यह प्रमाणपत्र की प्रामाणिकता की राष्ट्रीय रजिस्ट्रियों से जांच नहीं करता, आधिकारिक विशेष-संचालन ट्रेड कैटलॉग शामिल नहीं करता और 10 में से केवल 1 सुरक्षा रजिस्टर को कवर करता है। `SL-009` को खतरनाक फ़ॉल्स नेगेटिव से बचने के लिए जानबूझकर `notImplemented` चिह्नित किया गया है।

## त्वरित शुरुआत

1. प्लगइन इंस्टॉल करें:

   ```sh
   dsh plugin --profile <name> add dsh-safety-ledger-check
   ```

2. इसे अपनी प्रोफ़ाइल में सक्षम करें (डिफ़ॉल्ट रूप से `rules/safety-ledger-check.yaml`):

   ```yaml
   - insert:
       - id: dsh-safety-ledger-check
         name: dsh-safety-ledger-check
   ```

3. इंस्टॉलेशन सत्यापित करें और बंडल नमूना चलाएं:

   ```sh
   dsh --profile <name> --dump-config | grep 'dsh-safety-ledger-check'
   pnpm install && pnpm run build
   node samples/quickstart/run.mjs
   ```

   नमूना (`samples/quickstart/input/SL-001-unsafe.yaml`, न्यूनतम 24 घंटे के मुकाबले 16 घंटे) चलाने पर `safety_ledger_check: 1 issue(s) — error 1, warn 0, info 0` और `skipped: 0` मिलता है।

![dsh-safety-ledger-check quickstart output](docs/assets/quickstart.png)

अनइंस्टॉल करने के लिए: `dsh plugin --profile <name> remove dsh-safety-ledger-check`।

## मुख्य क्षमताएं

- **10 बंडल संस्करणित नियम**: `rules/safety-ledger-check.yaml` (संस्करण `2026.1`) 24 घंटे पूर्व-कार्य प्रशिक्षण, 32 घंटे प्रबंधन प्रशिक्षण, त्रि-स्तरीय शिक्षा, चार प्रशिक्षण अभिलेख तत्व, विशेष-संचालन प्रमाणपत्र संख्या, वैधता (`dateGap >= 1 day`), छह-माह की परिवीक्षा और टेम्पलेट प्लेसहोल्डर जांचता है।
- **साक्ष्य-बद्ध गंभीरता सीमाएं**: `direct` वैधानिक नियम `error` दे सकते हैं; `derived-from-principle` नियम `warn` (`SL-005`) तक और `institutional-configuration` नियम `info` (`SL-011`) तक सीमित हैं।
- **स्पष्ट सुरक्षा छूट (`SL-009`)**: उच्च दंड वाली आवश्यकता पर फ़ज़ी ट्रेड मिलान से फ़ॉल्स नेगेटिव रोकने के लिए `notImplemented` में सूचीबद्ध।
- **शाब्दिक उद्धरण गेट**: खंड `rules/evidence/clauses.md` में सत्यापित होते हैं और `pnpm run check:citations` द्वारा लागू किए जाते हैं।
- **स्पष्ट स्किप रिपोर्टिंग**: गायब कॉलम, अक्षम या अचयनित नियम स्पष्ट कारणों के साथ `skipped` में सूचीबद्ध होते हैं।

## यह कैसे काम करता है

![dsh-safety-ledger-check flow diagram](docs/assets/dsh-safety-ledger-check-flow-v5-light.svg)

`safety_ledger_check` मेमोरी में JSON या YAML रजिस्टर का विश्लेषण करता है, `src/model.ts` से कॉलम उपनाम सामान्य करता है, `rules/safety-ledger-check.yaml` का मूल्यांकन करता है और स्रोत फ़ाइल बदले बिना Markdown रिपोर्ट और संरचित `reportJson` लौटाता है।

## कमांड, टूल और UI

यह प्लगइन 1 केवल-पठन टूल पंजीकृत करता है और कोई स्लैश कमांड, CLI उपकमांड या वेब रूट नहीं जोड़ता:

| टूल | पैरामीटर | विवरण |
|---|---|---|
| `safety_ledger_check` | `file` / `material` (एक अनिवार्य), `rulesFile` (वैकल्पिक), `only` (वैकल्पिक) | सुरक्षा प्रशिक्षण और योग्यता रजिस्टर का ऑडिट करता है और निष्कर्ष, स्किप्ड नियम व संरचित JSON लौटाता है |

## कॉन्फ़िगरेशन

`cordis.yml` में 5 वैकल्पिक कुंजियों (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`) के साथ सीधे काम करता है:

```yaml
- insert:
    - id: dsh-safety-ledger-check
      name: dsh-safety-ledger-check
      config:
        disabledRules: [SL-011]
        skipNotes: Using 2026 internal archiving policy
        timeoutMs: 180000
```

सभी कॉन्फ़िगरेशन कुंजियों, कॉलमों और नियम विवरणों के लिए [docs/configuration.md](docs/configuration.md) देखें।

## सुरक्षा सीमाएं, अनुमतियां और ज्ञात सीमाएं

- **ऑफ़लाइन और केवल-पठन**: `network: false`, `writes: []`, `external: []` घोषित करता है; कभी नेटवर्क कॉल नहीं करता या स्रोत रजिस्टर नहीं बदलता ([PRIVACY.md](PRIVACY.md) और [SECURITY.md](SECURITY.md) देखें)।
- **केवल-रजिस्टर दायरा**: राष्ट्रीय प्लेटफ़ॉर्म पर प्रमाणपत्र की प्रामाणिकता या पाठ्यक्रम की गुणवत्ता सत्यापित नहीं करता।
- **एकल-रजिस्टर कवरेज**: केवल प्रशिक्षण और योग्यता रजिस्टर को कवर करता है; अन्य 9 रजिस्टर `ledger.notCovered` में सूचीबद्ध हैं।
- **प्रभावी-तिथि सीमा**: आदेश सं. 60 2026-06-01 से प्रभावी होता है; पुराने रजिस्टरों के लिए `rulesFile` बदलें।

## संगतता

| मद | आवश्यकता |
|---|---|
| DeepSeek Harness | `>=0.4.0-alpha.1 <0.5.0-0` |
| Node.js | `>=24.9.0 <25` |
| पैकेज मैनेजर | `pnpm@11.7.0` |
| रनटाइम | क्रॉस-प्लेटफ़ॉर्म शुद्ध ESM, शून्य नेटिव बाइंडिंग |

## एक्सटेंशन और उन्नत उपयोग

- **विरासत या स्थानीय नीतियों के लिए नियमसेट बदलें**: TypeScript कोड बदले बिना कॉन्फ़िगरेशन या टूल कॉल में `rulesFile` को कस्टम YAML नियमसेट पर इंगित करें।
- **लक्षित पुनर्जांच**: रजिस्टर अपडेट करने के बाद विशिष्ट नियमों को फिर से चलाने के लिए `only: ["SL-001"]` पास करें।

## अक्सर पूछे जाने वाले प्रश्न

**क्या खाली समस्या सूची का मतलब रजिस्टर अनुपालन में है?**  
नहीं। गायब कॉलम या कॉन्फ़िगरेशन के कारण नहीं चल सके नियमों के लिए `skipped` जांचें।

**ट्रेड मिलान (`SL-009`) जानबूझकर क्यों लागू नहीं है?**  
आदेश सं. 60 अनुच्छेद 20 प्रमाणित ट्रेड के बाहर काम को बिना लाइसेंस कार्य मानता है। सटीक समानता के बिना फ़ज़ी मिलान से खतरनाक फ़ॉल्स नेगेटिव हो सकते हैं।

**`SL-005` (त्रि-स्तरीय शिक्षा) `warn` तक क्यों सीमित है?**  
SAWS आदेश सं. 3 अनुच्छेद 12 स्पष्ट रूप से प्रसंस्करण और विनिर्माण उद्यमों का नाम लेता है; निर्माण क्षेत्र के नियम उद्योग/स्थानीय प्रावधानों से आते हैं, इसलिए यह `warn` तक सीमित है।

## पारिस्थितिकी तंत्र और अंतर-संचालन

`dsh-safety-ledger-check` केवल `tools` इंजेक्ट करता है, एकल टूल (`safety_ledger_check`) पंजीकृत करता है और कोई सेवा कुंजी, UI स्लॉट या इवेंट लिसनर नहीं जोड़ता। संपूर्ण PerryLink प्लगइन कैटलॉग के लिए [docs/family.md](docs/family.md) देखें।

## विकास और लाइसेंस

```sh
pnpm install
pnpm run check   # typecheck + test + check:citations + check:readmes + verify:self-contained + check:lockfile
pnpm run build
```

[Apache License 2.0](LICENSE) के तहत लाइसेंस प्राप्त।

<!-- automd:footer -->
