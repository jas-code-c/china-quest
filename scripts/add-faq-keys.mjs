// scripts/add-faq-keys.mjs
// FAQ 页 16 个 key × 17 语种。幂等：重复运行只覆盖值。
// 用法：node scripts/add-faq-keys.mjs

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const L = {};

// ────────────────────────────── EN ──────────────────────────────
L.en = {
  faq_nav: 'FAQ',
  faq_h1: 'China Travel FAQ',
  faq_meta_title: 'China Travel FAQ: Visa, Payment, Internet & Transport Tips',
  faq_meta_desc:
    'Essential answers for foreign tourists visiting China: 30-day visa-free policy, Alipay/WeChat Pay setup, eSIM internet, and high-speed rail booking.',
  faq_summary:
    'China is easier to visit than most travellers expect: visa-free entry for many passports, mobile payment that accepts international cards, fast trains between cities, and English signage at major sights.',
  faq_q1: 'Do I need a visa to visit China?',
  faq_a1:
    'Travellers from many countries — including most of Europe, Australia, New Zealand, Japan, South Korea and Malaysia — can currently enter China visa-free for up to 30 days for tourism. Your passport must be valid for at least six months. Carry your hotel booking and a return ticket, as immigration may ask for them. Citizens of 54 countries can also use the 240-hour (10-day) visa-free transit when passing through a major hub. Rules change often, so confirm your nationality on the National Immigration Administration website before booking.',
  faq_q2: 'Can I pay with my foreign credit card?',
  faq_a2:
    'China is almost cashless, but international cards work once linked. Install Alipay or WeChat Pay before you fly and add your Visa or Mastercard. Transactions under ¥200 carry no fee; above ¥200 a service fee of about 3% applies. You show a QR code that the cashier scans — the same way locals pay. Cash is still legal tender and useful in small shops and temples, but many stalls no longer keep change. Carry a little cash and one working payment app as backup.',
  faq_q3: 'How do I get online, and will my apps work?',
  faq_a3:
    'Buy a travel eSIM before departure, or a local SIM at the airport (China Mobile, Unicom or Telecom; passport required). A local SIM gives the fastest and cheapest data but follows mainland network rules, so Google, WhatsApp, Instagram and X may not load. International roaming plans and many travel eSIMs route data outside the mainland and usually keep those apps working. Hotel Wi-Fi is common but often asks for a passport or room number. Download offline maps and a translation app before you arrive.',
  faq_q4: 'Is it easy to travel between cities and get around town?',
  faq_a4:
    'High-speed rail is the best way between cities. The official 12306 website and app have an English interface: register with your passport and buy tickets directly. At the station, scan your passport at the gate — no paper ticket needed. Arrive 30–40 minutes early for security. In cities, Didi has an English version and accepts international cards; the same service is built into Alipay. Metros are cheap, signposted in English, and usually the fastest way across a big city.',
  faq_q5: 'Will language be a barrier?',
  faq_a5:
    'Less than you might fear. Airports, train stations and major attractions have English signage, and metro announcements in big cities are bilingual. Restaurant menus increasingly use QR codes with pictures. Translation apps handle the rest — camera translation for menus and signs, voice mode for taxis. AI assistants such as DeepSeek are useful for drafting a question to show a driver or shop assistant. Learning a few words (nǐ hǎo, xiè xie) goes a long way.',
  faq_note:
    'Visa rules, card fees and app availability change frequently. Always confirm with official sources before you travel.'
};

// ────────────────────────────── ZH ──────────────────────────────
L.zh = {
  faq_nav: '常见问题',
  faq_h1: '中国旅行常见问题',
  faq_meta_title: '中国旅行常见问题：签证、支付、上网与交通指南',
  faq_meta_desc:
    '外国游客来华必读：30 天免签政策、支付宝/微信绑定国际卡、eSIM 上网、高铁与打车实用解答。',
  faq_summary:
    '中国比多数游客想象中好走：多国免签入境、移动支付可绑国际卡、城际高铁密集、主要景区有英文标识。本页回答外国游客最常问的五个问题。',
  faq_q1: '来中国需要办签证吗？',
  faq_a1:
    '目前多数国家（含大部分欧洲国家、澳大利亚、新西兰、日本、韩国、马来西亚等）公民可免签入境中国，停留不超过 30 天用于旅游。护照有效期需在 6 个月以上。建议随身携带酒店订单与返程机票，边检可能查验。54 国公民还可经主要口岸享受 240 小时（10 天）过境免签。政策调整频繁，出发前请以国家移民管理局官网为准。',
  faq_q2: '外国信用卡能付款吗？',
  faq_a2:
    '中国几乎无现金，但国际卡绑上就能用。出发前安装支付宝或微信支付，绑定 Visa / Mastercard。单笔 200 元以下免手续费，超过 200 元约收 3% 服务费。付款时出示二维码由商家扫码，与本地人相同。现金仍是法定货币，小店和寺庙用得上，但很多摊位已不备零钱，建议留少量现金加一个可用的支付 App 兜底。',
  faq_q3: '上网怎么办，我的 App 能用吗？',
  faq_a3:
    '出发前买旅行 eSIM，或落地后在机场买本地卡（移动/联通/电信，需护照）。本地卡最快最便宜，但受境内网络规则约束，Google、WhatsApp、Instagram、X 可能打不开。国际漫游与部分旅行 eSIM 的数据绕行境外，通常可继续使用这些 App。酒店 Wi-Fi 普遍，登录多需护照号或房号。建议提前下载离线地图和翻译 App。',
  faq_q4: '城际和市内交通方便吗？',
  faq_a4:
    '城际首选高铁。铁路 12306 官网与 App 有英文界面，可用护照注册并直接购票，进站刷护照即可，无需纸质票，建议提前 30–40 分钟到站安检。市内用滴滴，有英文版并支持国际卡，支付宝内也有同样服务。地铁便宜、有英文标识，通常是大城市里最快的交通方式。',
  faq_q5: '语言会是障碍吗？',
  faq_a5:
    '没想象中严重。机场、火车站与主要景区都有英文标识，大城市地铁双语报站，餐厅越来越多用带图二维码点单。翻译 App 能补上其余场景——拍照翻译菜单与路牌，语音模式与司机沟通。DeepSeek 这类 AI 助手也适合把问题写清楚给司机或店员看。学两句「你好」「谢谢」很有用。',
  faq_note: '签证政策、手续费率与 App 支持情况会变动，出行前请以官方渠道最新信息为准。'
};

// ────────────────────────────── JA ──────────────────────────────
L.ja = {
  faq_nav: 'よくある質問',
  faq_h1: '中国旅行FAQ',
  faq_meta_title: '中国旅行FAQ：ビザ・決済・インターネット・交通',
  faq_meta_desc:
    '中国を訪れる外国人旅行者向けの実用回答。30日間のビザ免除、Alipay/WeChat Payの設定、eSIM、高速鉄道の予約方法をまとめました。',
  faq_summary:
    '中国は思うよりずっと旅しやすい。多くの国がビザ免除、モバイル決済は国際カード対応、都市間は高速鉄道、主要観光地には英語表示がある。',
  faq_q1: '中国にビザは必要ですか？',
  faq_a1:
    '現在、多くの国（欧州の大半、オーストラリア、ニュージーランド、日本、韓国、マレーシアなど）の方は観光目的で最大30日間のビザ免除入境が可能です。パスポートの残存有効期間は6か月以上必要です。ホテルの予約確認と帰国便の予約を携帯してください。入境審査で提示を求められることがあります。54か国は主要口岸で240時間（10日）のトランジットビザ免除も利用できます。制度は頻繁に変わるため、出発前に国家移民管理局の公式サイトで確認してください。',
  faq_q2: '海外のクレジットカードは使えますか？',
  faq_a2:
    '中国はほぼキャッシュレスですが、国際カードを紐付ければ使えます。出発前にAlipayまたはWeChat Payを導入し、Visa/Mastercardを登録してください。1回200元以下は手数料無料、200元超は約3%かかります。QRコードを店員が読み取る方式で、現地の人と同じです。現金も法定通貨で小店や寺院では便利ですが、釣り銭を用意しない店も増えています。少額の現金と決済アプリを一つ用意しておくと安心です。',
  faq_q3: 'インターネットはどうすれば？アプリは使えますか？',
  faq_a3:
    '出発前に旅行用eSIMを購入するか、空港で現地SIM（中国移動・聯通・電信／パスポート必要）を買えます。現地SIMは最速で安価ですが中国本土のネット規則に従うため、Google、WhatsApp、Instagram、Xは読み込めない場合があります。国際ローミングや一部の旅行eSIMは通信が海外経由になるため、これらのアプリが使えることが多いです。ホテルのWi-Fiは一般的ですが、ログインにパスポート番号や部屋番号が必要です。オフライン地図と翻訳アプリを事前に用意しましょう。',
  faq_q4: '都市間・市内の移動は便利ですか？',
  faq_a4:
    '都市間は高速鉄道が最適です。12306の公式サイトとアプリは英語表示に対応し、パスポートで登録して直接購入できます。改札はパスポートをかざすだけで、紙の切符は不要です。保安検査のため30〜40分早めに到着を。市内はDidiに英語版があり国際カードも使えます。Alipay内でも同じサービスが利用可能です。地下鉄は安価で英語表示もあり、大都市ではたいてい最速の移動手段です。',
  faq_q5: '言葉の壁は大きいですか？',
  faq_a5:
    '心配するほどではありません。空港、駅、主要観光地には英語表示があり、大都市の地下鉄は二言語アナウンスです。レストランでは写真付きQRメニューも増えました。残りは翻訳アプリで対応できます。メニューや看板はカメラ翻訳、運転手とのやり取りは音声モードが便利です。DeepSeekなどのAIアシスタントで質問文を作って見せるのも有効です。「こんにちは」「ありがとう」の一言も役立ちます。',
  faq_note: 'ビザ制度・手数料・アプリの対応状況は変わります。出発前に公式情報をご確認ください。'
};

// ────────────────────────────── KO ──────────────────────────────
L.ko = {
  faq_nav: '자주 묻는 질문',
  faq_h1: '중국 여행 FAQ',
  faq_meta_title: '중국 여행 FAQ: 비자·결제·인터넷·교통',
  faq_meta_desc:
    '중국을 찾는 외국인 여행자를 위한 핵심 안내. 30일 무비자, 알리페이/위챗페이 카드 등록, eSIM 인터넷, 고속철도 예매 방법.',
  faq_summary:
    '중국은 생각보다 훨씬 여행하기 쉽습니다. 많은 국가가 무비자 입국이고, 모바일 결제는 해외 카드를 지원하며, 도시 간 고속철도가 촘촘합니다.',
  faq_q1: '중국 입국에 비자가 필요한가요?',
  faq_a1:
    '현재 많은 국가(유럽 대부분, 호주, 뉴질랜드, 일본, 한국, 말레이시아 등) 국민은 관광 목적으로 최대 30일 무비자 입국이 가능합니다. 여권 잔여 유효기간은 6개월 이상이어야 합니다. 호텔 예약 확인서와 귀국 항공권을 소지하세요. 입국 심사에서 요구할 수 있습니다. 54개국 국민은 주요 항구에서 240시간(10일) 경유 무비자도 이용할 수 있습니다. 제도가 자주 바뀌니 출발 전 국가이민관리국 공식 사이트에서 확인하세요.',
  faq_q2: '해외 신용카드로 결제할 수 있나요?',
  faq_a2:
    '중국은 거의 현금 없는 사회지만 해외 카드를 연동하면 됩니다. 출발 전 Alipay나 WeChat Pay를 설치하고 Visa/Mastercard를 등록하세요. 1회 200위안 이하는 수수료가 없고, 200위안 초과 시 약 3%가 붙습니다. 점원이 QR코드를 스캔하는 방식으로 현지인과 같습니다. 현금도 법정 통화여서 소규모 상점과 사찰에서 유용하지만 잔돈을 두지 않는 가판대가 늘었습니다. 소액 현금과 결제 앱 하나를 준비하세요.',
  faq_q3: '인터넷은 어떻게 쓰고, 앱은 작동하나요?',
  faq_a3:
    '출발 전 여행용 eSIM을 사거나 공항에서 현지 SIM(차이나모바일·유니콤·텔레콤, 여권 필요)을 구입하세요. 현지 SIM은 가장 빠르고 저렴하지만 중국 본토 통신 규정을 따르므로 Google, WhatsApp, Instagram, X가 열리지 않을 수 있습니다. 국제 로밍과 일부 여행 eSIM은 데이터가 해외를 경유해 이런 앱이 보통 작동합니다. 호텔 Wi-Fi는 흔하지만 로그인에 여권번호나 객실번호가 필요합니다. 오프라인 지도와 번역 앱을 미리 받아두세요.',
  faq_q4: '도시 간 이동과 시내 교통은 편리한가요?',
  faq_a4:
    '도시 간에는 고속철도가 최선입니다. 12306 공식 사이트와 앱은 영어를 지원하며 여권으로 가입해 바로 예매할 수 있습니다. 개찰구에서 여권만 대면 되고 종이 승차권은 필요 없습니다. 보안 검색을 위해 30~40분 일찍 도착하세요. 시내에서는 Didi 영어 버전이 있고 해외 카드도 됩니다. Alipay 안에서도 같은 서비스를 쓸 수 있습니다. 지하철은 저렴하고 영어 안내가 있으며 대도시에서 대개 가장 빠릅니다.',
  faq_q5: '언어 장벽이 큰가요?',
  faq_a5:
    '생각보다 크지 않습니다. 공항, 기차역, 주요 관광지에 영어 안내가 있고 대도시 지하철은 이중 언어 방송을 합니다. 식당은 사진이 있는 QR 메뉴가 늘었습니다. 나머지는 번역 앱으로 해결됩니다. 메뉴와 표지판은 카메라 번역, 기사와 대화는 음성 모드를 쓰세요. DeepSeek 같은 AI 도우미로 질문을 정리해 보여주는 것도 유용합니다. "니하오", "셰셰" 몇 마디가 큰 도움이 됩니다.',
  faq_note: '비자 제도, 수수료, 앱 지원 여부는 수시로 바뀝니다. 출발 전 공식 정보를 확인하세요.'
};

// ────────────────────────────── FR ──────────────────────────────
L.fr = {
  faq_nav: 'FAQ',
  faq_h1: 'FAQ voyage en Chine',
  faq_meta_title: 'FAQ Chine : visa, paiement, internet et transports',
  faq_meta_desc:
    'Réponses essentielles pour les touristes étrangers en Chine : exemption de visa 30 jours, configuration Alipay/WeChat Pay, eSIM et réservation de train à grande vitesse.',
  faq_summary:
    "La Chine est plus facile à visiter qu'on ne le croit : entrée sans visa pour de nombreux passeports, paiement mobile acceptant les cartes étrangères, trains rapides et signalisation en anglais.",
  faq_q1: 'Faut-il un visa pour visiter la Chine ?',
  faq_a1:
    "Les ressortissants de nombreux pays (la plupart des pays européens, Australie, Nouvelle-Zélande, Japon, Corée du Sud, Malaisie…) peuvent entrer sans visa jusqu'à 30 jours pour le tourisme. Le passeport doit être valable au moins six mois. Emportez la confirmation d'hôtel et un billet de retour : l'immigration peut les demander. Les ressortissants de 54 pays peuvent aussi utiliser le transit sans visa de 240 heures (10 jours). Les règles changent souvent : vérifiez sur le site de l'Administration nationale de l'immigration avant de réserver.",
  faq_q2: 'Puis-je payer avec ma carte étrangère ?',
  faq_a2:
    "La Chine est presque sans espèces, mais les cartes internationales fonctionnent une fois liées. Installez Alipay ou WeChat Pay avant le départ et ajoutez votre Visa ou Mastercard. Les paiements inférieurs à 200 ¥ sont sans frais ; au-delà, comptez environ 3 %. Vous présentez un QR code que le commerçant scanne, comme les habitants. Les espèces restent légales et utiles dans les petites boutiques et les temples, mais beaucoup d'étals ne rendent plus la monnaie. Gardez un peu de liquide et une application fonctionnelle.",
  faq_q3: 'Comment me connecter et mes applis fonctionneront-elles ?',
  faq_a3:
    "Achetez un eSIM de voyage avant le départ ou une SIM locale à l'aéroport (China Mobile, Unicom ou Telecom ; passeport requis). La SIM locale est la plus rapide et la moins chère, mais soumise aux règles du réseau continental : Google, WhatsApp, Instagram et X peuvent ne pas s'ouvrir. L'itinérance internationale et beaucoup d'eSIM de voyage font transiter les données hors du continent et conservent souvent ces applis. Le Wi-Fi des hôtels est courant mais demande un numéro de passeport ou de chambre. Téléchargez cartes hors ligne et application de traduction avant d'arriver.",
  faq_q4: 'Est-il facile de circuler entre les villes et en ville ?',
  faq_a4:
    "Le train à grande vitesse est la meilleure option entre villes. Le site et l'application officiels 12306 ont une interface anglaise : inscrivez-vous avec votre passeport et achetez directement. À la gare, scannez votre passeport au portique, sans billet papier. Arrivez 30 à 40 minutes avant pour les contrôles. En ville, Didi propose une version anglaise et accepte les cartes étrangères ; le même service existe dans Alipay. Le métro est bon marché, signalé en anglais et souvent le plus rapide.",
  faq_q5: 'La langue est-elle un obstacle ?',
  faq_a5:
    "Moins qu'on ne le craint. Les aéroports, gares et grands sites ont une signalisation anglaise, et le métro des grandes villes est bilingue. Les restaurants utilisent de plus en plus des menus QR avec photos. Les applis de traduction couvrent le reste : traduction par caméra pour les menus et panneaux, mode vocal pour les taxis. Les assistants IA comme DeepSeek aident à formuler une question à montrer au chauffeur. Quelques mots (« nǐ hǎo », « xiè xie ») changent beaucoup.",
  faq_note:
    "Les règles de visa, les frais de carte et la disponibilité des applis changent souvent. Vérifiez les sources officielles avant de partir."
};

// ────────────────────────────── DE ──────────────────────────────
L.de = {
  faq_nav: 'FAQ',
  faq_h1: 'China-Reise-FAQ',
  faq_meta_title: 'China-Reise-FAQ: Visum, Bezahlung, Internet & Verkehr',
  faq_meta_desc:
    'Die wichtigsten Antworten für ausländische China-Reisende: 30 Tage visumfrei, Alipay/WeChat Pay einrichten, eSIM-Internet und Hochgeschwindigkeitszüge buchen.',
  faq_summary:
    'China ist einfacher zu bereisen als viele denken: visumfreie Einreise für zahlreiche Pässe, mobiles Bezahlen mit internationalen Karten, schnelle Züge und englische Beschilderung.',
  faq_q1: 'Brauche ich ein Visum für China?',
  faq_a1:
    'Staatsangehörige vieler Länder (die meisten europäischen Länder, Australien, Neuseeland, Japan, Südkorea, Malaysia u. a.) können derzeit bis zu 30 Tage visumfrei zu touristischen Zwecken einreisen. Der Reisepass muss mindestens sechs Monate gültig sein. Nehmen Sie Hotelbestätigung und Rückflugticket mit – die Einreisekontrolle kann danach fragen. Für 54 Länder gilt zudem der 240-Stunden-Transit (10 Tage) ohne Visum. Die Regeln ändern sich häufig; prüfen Sie vor der Buchung die Website der nationalen Einwanderungsbehörde.',
  faq_q2: 'Kann ich mit meiner ausländischen Kreditkarte zahlen?',
  faq_a2:
    'China ist fast bargeldlos, internationale Karten funktionieren aber nach dem Verknüpfen. Installieren Sie Alipay oder WeChat Pay vor der Abreise und hinterlegen Sie Visa oder Mastercard. Zahlungen unter 200 ¥ sind gebührenfrei, darüber fallen rund 3 % an. Sie zeigen einen QR-Code, den die Kasse scannt – wie Einheimische. Bargeld bleibt gesetzliches Zahlungsmittel und hilft in kleinen Läden und Tempeln, doch viele Stände geben kein Wechselgeld mehr. Nehmen Sie etwas Bargeld und eine funktionierende App mit.',
  faq_q3: 'Wie komme ich ins Internet, funktionieren meine Apps?',
  faq_a3:
    'Kaufen Sie vor der Abreise eine Reise-eSIM oder am Flughafen eine lokale SIM (China Mobile, Unicom oder Telecom; Pass erforderlich). Eine lokale SIM ist am schnellsten und günstigsten, unterliegt aber den Netzregeln des Festlands – Google, WhatsApp, Instagram und X laden oft nicht. Internationales Roaming und viele Reise-eSIMs leiten Daten außerhalb des Festlands und lassen diese Apps meist funktionieren. Hotel-WLAN ist üblich, verlangt aber oft Pass- oder Zimmernummer. Laden Sie Offline-Karten und eine Übersetzungs-App vorab.',
  faq_q4: 'Sind Reisen zwischen Städten und vor Ort einfach?',
  faq_a4:
    'Zwischen Städten ist der Hochgeschwindigkeitszug die beste Wahl. Die offizielle 12306-Website und -App bieten eine englische Oberfläche; Registrierung und Kauf mit Reisepass funktionieren direkt. Am Bahnhof scannen Sie den Pass am Gate – kein Papierticket nötig. Kommen Sie 30–40 Minuten früher zur Sicherheitskontrolle. In der Stadt hat Didi eine englische Version und akzeptiert internationale Karten; denselben Dienst gibt es in Alipay. U-Bahnen sind günstig, englisch beschriftet und meist am schnellsten.',
  faq_q5: 'Ist die Sprache eine Hürde?',
  faq_a5:
    'Weniger als befürchtet. Flughäfen, Bahnhöfe und große Sehenswürdigkeiten sind englisch beschriftet, die U-Bahn in Großstädten ist zweisprachig. Restaurants nutzen zunehmend QR-Karten mit Fotos. Übersetzungs-Apps decken den Rest ab: Kamera für Menüs und Schilder, Sprachmodus für Taxis. KI-Assistenten wie DeepSeek helfen, eine Frage für den Fahrer zu formulieren. Ein paar Wörter (nǐ hǎo, xiè xie) wirken Wunder.',
  faq_note:
    'Visabestimmungen, Kartengebühren und App-Verfügbarkeit ändern sich häufig. Prüfen Sie vor der Reise offizielle Quellen.'
};

// ────────────────────────────── ES ──────────────────────────────
L.es = {
  faq_nav: 'FAQ',
  faq_h1: 'Preguntas frecuentes para viajar a China',
  faq_meta_title: 'FAQ de viaje a China: visado, pagos, internet y transporte',
  faq_meta_desc:
    'Respuestas esenciales para turistas extranjeros en China: exención de visado de 30 días, configurar Alipay/WeChat Pay, eSIM y reserva de tren de alta velocidad.',
  faq_summary:
    'China es más fácil de lo que parece: entrada sin visado para muchos pasaportes, pago móvil que acepta tarjetas extranjeras, trenes rápidos y señalización en inglés.',
  faq_q1: '¿Necesito visado para viajar a China?',
  faq_a1:
    'Los ciudadanos de muchos países (la mayoría de Europa, Australia, Nueva Zelanda, Japón, Corea del Sur, Malasia…) pueden entrar sin visado hasta 30 días por turismo. El pasaporte debe tener al menos seis meses de validez. Lleve la reserva del hotel y el billete de vuelta: inmigración puede pedirlos. Los ciudadanos de 54 países también pueden usar el tránsito sin visado de 240 horas (10 días). Las normas cambian a menudo; consulte el sitio de la Administración Nacional de Inmigración antes de reservar.',
  faq_q2: '¿Puedo pagar con mi tarjeta extranjera?',
  faq_a2:
    'China es casi sin efectivo, pero las tarjetas internacionales funcionan al vincularlas. Instale Alipay o WeChat Pay antes de viajar y añada su Visa o Mastercard. Los pagos inferiores a 200 ¥ no tienen comisión; por encima se aplica alrededor del 3 %. Muestra un código QR que el comercio escanea, igual que los locales. El efectivo sigue siendo legal y útil en tiendas pequeñas y templos, aunque muchos puestos ya no dan cambio. Lleve algo de efectivo y una app que funcione.',
  faq_q3: '¿Cómo me conecto? ¿Funcionarán mis apps?',
  faq_a3:
    'Compre un eSIM de viaje antes de salir o una SIM local en el aeropuerto (China Mobile, Unicom o Telecom; se requiere pasaporte). La SIM local es la más rápida y barata, pero está sujeta a las normas de la red continental: Google, WhatsApp, Instagram y X pueden no cargar. La itinerancia internacional y muchos eSIM de viaje enrutan los datos fuera del continente y suelen mantener esas apps. El Wi-Fi de los hoteles es habitual pero pide número de pasaporte o de habitación. Descargue mapas sin conexión y una app de traducción.',
  faq_q4: '¿Es fácil moverse entre ciudades y dentro de la ciudad?',
  faq_a4:
    'El tren de alta velocidad es la mejor opción entre ciudades. La web y la app oficiales 12306 tienen interfaz en inglés: regístrese con el pasaporte y compre directamente. En la estación escanee el pasaporte en el torno, sin billete de papel. Llegue 30-40 minutos antes por los controles. En la ciudad, Didi tiene versión en inglés y acepta tarjetas internacionales; el mismo servicio está dentro de Alipay. El metro es barato, está señalizado en inglés y suele ser lo más rápido.',
  faq_q5: '¿El idioma es una barrera?',
  faq_a5:
    'Menos de lo que se teme. Aeropuertos, estaciones y grandes atractivos tienen señalización en inglés, y el metro de las grandes ciudades es bilingüe. Los restaurantes usan cada vez más menús QR con fotos. Las apps de traducción cubren el resto: cámara para menús y carteles, modo voz para taxis. Asistentes de IA como DeepSeek ayudan a redactar una pregunta para el conductor. Unas palabras (nǐ hǎo, xiè xie) ayudan mucho.',
  faq_note:
    'Las normas de visado, las comisiones y la disponibilidad de apps cambian con frecuencia. Confirme en fuentes oficiales antes de viajar.'
};

// ────────────────────────────── RU ──────────────────────────────
L.ru = {
  faq_nav: 'Вопросы',
  faq_h1: 'Вопросы о поездке в Китай',
  faq_meta_title: 'FAQ по Китаю: виза, оплата, интернет и транспорт',
  faq_meta_desc:
    'Главное для иностранных туристов в Китае: безвизовый въезд на 30 дней, настройка Alipay/WeChat Pay, eSIM и покупка билетов на скоростной поезд.',
  faq_summary:
    'В Китае проще, чем кажется: безвизовый въезд для многих паспортов, мобильные платежи с зарубежными картами, скоростные поезда и английские указатели.',
  faq_q1: 'Нужна ли виза для поездки в Китай?',
  faq_a1:
    'Граждане многих стран (большинство стран Европы, Австралия, Новая Зеландия, Япония, Южная Корея, Малайзия и др.) могут въезжать без визы до 30 дней с туристическими целями. Паспорт должен быть действителен не менее шести месяцев. Возьмите бронь отеля и обратный билет — их может запросить паспортный контроль. Для 54 стран также действует безвизовый транзит 240 часов (10 дней). Правила меняются часто: проверяйте сайт Национальной иммиграционной администрации перед бронированием.',
  faq_q2: 'Можно ли платить иностранной картой?',
  faq_a2:
    'Китай почти полностью безналичный, но международные карты работают после привязки. Установите Alipay или WeChat Pay до поездки и добавьте Visa или Mastercard. Платежи до 200 ¥ — без комиссии, свыше — около 3 %. Вы показываете QR-код, кассир его сканирует, как у местных. Наличные остаются законным средством платежа и нужны в мелких лавках и храмах, но многие лотки уже не дают сдачу. Держите немного наличных и рабочее приложение.',
  faq_q3: 'Как подключиться к интернету и будут ли работать мои приложения?',
  faq_a3:
    'Купите туристическую eSIM до вылета или местную SIM в аэропорту (China Mobile, Unicom или Telecom; нужен паспорт). Местная SIM — самая быстрая и дешёвая, но подчиняется правилам материкового интернета: Google, WhatsApp, Instagram и X могут не открываться. Международный роуминг и многие туристические eSIM направляют трафик за пределы материка, и эти приложения обычно работают. Wi-Fi в отелях есть, но для входа нужен номер паспорта или комнаты. Заранее скачайте офлайн-карты и переводчик.',
  faq_q4: 'Удобно ли перемещаться между городами и по городу?',
  faq_a4:
    'Между городами лучший вариант — высокоскоростной поезд. Официальный сайт и приложение 12306 имеют английский интерфейс: регистрируйтесь по паспорту и покупайте билеты напрямую. На вокзале паспорт прикладывается к турникету, бумажный билет не нужен. Приезжайте за 30–40 минут до отправления из-за досмотра. В городе у Didi есть английская версия и поддержка иностранных карт; тот же сервис встроен в Alipay. Метро дешёвое, с английскими указателями и обычно самое быстрое.',
  faq_q5: 'Язык — серьёзная преграда?',
  faq_a5:
    'Меньше, чем кажется. В аэропортах, на вокзалах и в главных достопримечательностях есть английские указатели, метро в крупных городах объявляет на двух языках. В ресторанах всё чаще QR-меню с фото. Остальное решают переводчики: камера для меню и вывесок, голосовой режим для такси. ИИ-помощники вроде DeepSeek помогают сформулировать вопрос для водителя. Несколько слов (nǐ hǎo, xiè xie) очень помогают.',
  faq_note:
    'Визовые правила, комиссии и доступность приложений часто меняются. Перед поездкой проверяйте официальные источники.'
};

// ────────────────────────────── AR ──────────────────────────────
L.ar = {
  faq_nav: 'الأسئلة الشائعة',
  faq_h1: 'الأسئلة الشائعة للسفر إلى الصين',
  faq_meta_title: 'أسئلة شائعة عن السفر إلى الصين: التأشيرة والدفع والإنترنت والنقل',
  faq_meta_desc:
    'إجابات أساسية للسياح الأجانب في الصين: الإعفاء من التأشيرة 30 يومًا، وربط Alipay/WeChat Pay، وإنترنت eSIM، وحجز القطارات السريعة.',
  faq_summary:
    'الصين أسهل مما يتوقع كثيرون: دخول بلا تأشيرة لعدة جوازات، ودفع إلكتروني يقبل البطاقات الأجنبية، وقطارات سريعة بين المدن، ولافتات بالإنجليزية.',
  faq_q1: 'هل أحتاج تأشيرة لزيارة الصين؟',
  faq_a1:
    'يمكن لمواطني دول كثيرة (معظم دول أوروبا وأستراليا ونيوزيلندا واليابان وكوريا الجنوبية وماليزيا وغيرها) الدخول حاليًا دون تأشيرة لمدة تصل إلى 30 يومًا للسياحة. يجب أن يكون جواز السفر صالحًا ستة أشهر على الأقل. احمل حجز الفندق وتذكرة العودة فقد يطلبهما ضابط الجوازات. كما يمكن لمواطني 54 دولة استخدام العبور بدون تأشيرة لمدة 240 ساعة (10 أيام). تتغير القواعد كثيرًا، فتحقق من موقع الهيئة الوطنية للهجرة قبل الحجز.',
  faq_q2: 'هل أستطيع الدفع ببطاقتي الأجنبية؟',
  faq_a2:
    'الصين شبه خالية من النقد، لكن البطاقات الدولية تعمل بعد ربطها. ثبّت Alipay أو WeChat Pay قبل السفر وأضف Visa أو Mastercard. المعاملات أقل من 200 يوان بلا رسوم، وفوق ذلك نحو 3%. تعرض رمز QR ليقرأه الكاشير كما يفعل المحليون. ما زال النقد عملة قانونية ومفيدًا في المتاجر الصغيرة والمعابد، لكن كثيرًا من الأكشاك لم تعد تعطي فكة. احتفظ بقليل من النقد وتطبيق دفع يعمل.',
  faq_q3: 'كيف أتصل بالإنترنت وهل ستعمل تطبيقاتي؟',
  faq_a3:
    'اشترِ eSIM للسفر قبل المغادرة أو شريحة محلية في المطار (China Mobile أو Unicom أو Telecom؛ يلزم جواز السفر). الشريحة المحلية الأسرع والأرخص لكنها تخضع لقواعد الشبكة في البر الرئيسي، لذا قد لا تعمل Google وWhatsApp وInstagram وX. التجوال الدولي وكثير من شرائح eSIM السياحية تمرر البيانات خارج البر الرئيسي فتبقى هذه التطبيقات تعمل غالبًا. واي فاي الفنادق متوفر لكنه يطلب رقم الجواز أو الغرفة. نزّل الخرائط دون اتصال وتطبيق ترجمة مسبقًا.',
  faq_q4: 'هل التنقل بين المدن وداخل المدينة سهل؟',
  faq_a4:
    'القطار فائق السرعة هو الأفضل بين المدن. موقع وتطبيق 12306 الرسميان بواجهة إنجليزية، ويمكن التسجيل بجواز السفر والشراء مباشرة. في المحطة امسح جواز السفر عند البوابة دون تذكرة ورقية. اصل قبل 30–40 دقيقة للتفتيش. داخل المدينة يوفّر Didi نسخة إنجليزية ويقبل البطاقات الدولية، والخدمة نفسها داخل Alipay. المترو رخيص ولافتاته بالإنجليزية وغالبًا الأسرع في المدن الكبيرة.',
  faq_q5: 'هل اللغة عقبة كبيرة؟',
  faq_a5:
    'أقل مما يُخشى. المطارات ومحطات القطار وأهم المواقع فيها لافتات إنجليزية، ومترو المدن الكبرى يعلن بلغتين. المطاعم تستخدم أكثر فأكثر قوائم QR بالصور. تطبيقات الترجمة تغطي الباقي: الكاميرا للقوائم واللافتات، والوضع الصوتي لسيارات الأجرة. مساعدات الذكاء الاصطناعي مثل DeepSeek تساعد في صياغة سؤال للسائق. وتعلم كلمتين (nǐ hǎo، xiè xie) يفيد كثيرًا.',
  faq_note:
    'قواعد التأشيرة والرسوم وتوفر التطبيقات تتغير باستمرار. تحقق من المصادر الرسمية قبل السفر.'
};

// ────────────────────────────── PT ──────────────────────────────
L.pt = {
  faq_nav: 'FAQ',
  faq_h1: 'Perguntas frequentes: viagem à China',
  faq_meta_title: 'FAQ de viagem à China: visto, pagamento, internet e transporte',
  faq_meta_desc:
    'Respostas essenciais para turistas estrangeiros na China: isenção de visto de 30 dias, configurar Alipay/WeChat Pay, eSIM e reserva de trem de alta velocidade.',
  faq_summary:
    'A China é mais fácil do que parece: entrada sem visto para muitos passaportes, pagamento móvel que aceita cartões estrangeiros, trens rápidos e sinalização em inglês.',
  faq_q1: 'Preciso de visto para visitar a China?',
  faq_a1:
    'Cidadãos de muitos países (a maioria da Europa, Austrália, Nova Zelândia, Japão, Coreia do Sul, Malásia…) podem entrar sem visto por até 30 dias a turismo. O passaporte deve ter pelo menos seis meses de validade. Leve a reserva do hotel e a passagem de volta: a imigração pode pedi-las. Cidadãos de 54 países também podem usar o trânsito sem visto de 240 horas (10 dias). As regras mudam com frequência; confirme no site da Administração Nacional de Imigração antes de reservar.',
  faq_q2: 'Posso pagar com meu cartão estrangeiro?',
  faq_a2:
    'A China é quase sem dinheiro, mas cartões internacionais funcionam depois de vinculados. Instale Alipay ou WeChat Pay antes de viajar e adicione seu Visa ou Mastercard. Pagamentos abaixo de ¥200 não têm taxa; acima disso, cerca de 3%. Você mostra um QR code que o caixa lê, como os locais. O dinheiro continua sendo legal e útil em lojas pequenas e templos, mas muitas bancas já não dão troco. Leve um pouco de dinheiro e um app funcionando.',
  faq_q3: 'Como acesso a internet e meus apps vão funcionar?',
  faq_a3:
    'Compre um eSIM de viagem antes de sair ou um chip local no aeroporto (China Mobile, Unicom ou Telecom; passaporte necessário). O chip local é o mais rápido e barato, mas segue as regras da rede continental: Google, WhatsApp, Instagram e X podem não abrir. O roaming internacional e muitos eSIM de viagem roteiam os dados fora do continente e costumam manter esses apps. O Wi-Fi dos hotéis é comum, mas pede número de passaporte ou do quarto. Baixe mapas offline e um tradutor antes de chegar.',
  faq_q4: 'É fácil circular entre cidades e dentro delas?',
  faq_a4:
    'O trem de alta velocidade é a melhor opção entre cidades. O site e o app oficiais 12306 têm interface em inglês: cadastre-se com o passaporte e compre direto. Na estação, leia o passaporte na catraca, sem bilhete de papel. Chegue 30 a 40 minutos antes pela segurança. Na cidade, o Didi tem versão em inglês e aceita cartões internacionais; o mesmo serviço está dentro do Alipay. O metrô é barato, sinalizado em inglês e costuma ser o mais rápido.',
  faq_q5: 'O idioma é uma barreira?',
  faq_a5:
    'Menos do que se teme. Aeroportos, estações e grandes atrações têm sinalização em inglês, e o metrô das grandes cidades é bilíngue. Restaurantes usam cada vez mais menus por QR com fotos. Os apps de tradução cobrem o resto: câmera para menus e placas, modo voz para táxis. Assistentes de IA como o DeepSeek ajudam a formular a pergunta para o motorista. Algumas palavras (nǐ hǎo, xiè xie) ajudam muito.',
  faq_note:
    'Regras de visto, taxas e disponibilidade de apps mudam com frequência. Confirme em fontes oficiais antes de viajar.'
};

// ────────────────────────────── IT ──────────────────────────────
L.it = {
  faq_nav: 'FAQ',
  faq_h1: 'Domande frequenti: viaggio in Cina',
  faq_meta_title: 'FAQ Cina: visto, pagamenti, internet e trasporti',
  faq_meta_desc:
    'Risposte essenziali per i turisti stranieri in Cina: esenzione visto 30 giorni, configurazione Alipay/WeChat Pay, eSIM e prenotazione treni veloci.',
  faq_summary:
    'La Cina è più facile di quanto si pensi: ingresso senza visto per molti passaporti, pagamenti mobili con carte estere, treni veloci e segnaletica in inglese.',
  faq_q1: 'Serve il visto per visitare la Cina?',
  faq_a1:
    "I cittadini di molti paesi (la maggior parte dell'Europa, Australia, Nuova Zelanda, Giappone, Corea del Sud, Malesia…) possono entrare senza visto fino a 30 giorni per turismo. Il passaporto deve avere almeno sei mesi di validità. Porta la conferma dell'hotel e il biglietto di ritorno: l'immigrazione può richiederli. I cittadini di 54 paesi possono usare anche il transito senza visto di 240 ore (10 giorni). Le regole cambiano spesso: verifica sul sito dell'Amministrazione nazionale per l'immigrazione prima di prenotare.",
  faq_q2: 'Posso pagare con la mia carta estera?',
  faq_a2:
    'La Cina è quasi senza contanti, ma le carte internazionali funzionano dopo il collegamento. Installa Alipay o WeChat Pay prima di partire e aggiungi Visa o Mastercard. I pagamenti sotto 200 ¥ sono senza commissione; sopra si applica circa il 3%. Mostri un codice QR che il cassiere scansiona, come i residenti. Il contante resta legale e utile in piccoli negozi e templi, ma molti banchi non danno più resto. Tieni un po\' di contanti e un\'app funzionante.',
  faq_q3: 'Come mi connetto e le mie app funzioneranno?',
  faq_a3:
    "Acquista una eSIM da viaggio prima di partire o una SIM locale in aeroporto (China Mobile, Unicom o Telecom; serve il passaporto). La SIM locale è la più veloce ed economica, ma segue le regole della rete continentale: Google, WhatsApp, Instagram e X potrebbero non caricarsi. Il roaming internazionale e molte eSIM da viaggio instradano i dati fuori dal continente e di solito mantengono queste app. Il Wi-Fi degli hotel è comune ma richiede numero di passaporto o di camera. Scarica mappe offline e un traduttore.",
  faq_q4: 'È facile spostarsi tra città e in città?',
  faq_a4:
    "Tra le città il treno ad alta velocità è la scelta migliore. Il sito e l'app ufficiali 12306 hanno l'interfaccia in inglese: registrati con il passaporto e acquista direttamente. In stazione avvicina il passaporto al tornello, senza biglietto cartaceo. Arriva 30-40 minuti prima per i controlli. In città Didi ha una versione inglese e accetta carte internazionali; lo stesso servizio è dentro Alipay. La metropolitana è economica, segnalata in inglese e spesso la via più rapida.",
  faq_q5: 'La lingua è un ostacolo?',
  faq_a5:
    'Meno di quanto si teme. Aeroporti, stazioni e grandi attrazioni hanno segnaletica in inglese e la metropolitana delle grandi città è bilingue. I ristoranti usano sempre più menu QR con foto. Le app di traduzione coprono il resto: fotocamera per menu e cartelli, modalità vocale per i taxi. Gli assistenti IA come DeepSeek aiutano a formulare la domanda per l\'autista. Qualche parola (nǐ hǎo, xiè xie) aiuta molto.',
  faq_note:
    'Regole sui visti, commissioni e disponibilità delle app cambiano spesso. Verifica le fonti ufficiali prima di partire.'
};

// ────────────────────────────── TH ──────────────────────────────
L.th = {
  faq_nav: 'คำถามที่พบบ่อย',
  faq_h1: 'คำถามที่พบบ่อยในการเที่ยวจีน',
  faq_meta_title: 'คำถามที่พบบ่อยเที่ยวจีน: วีซ่า จ่ายเงิน อินเทอร์เน็ต การเดินทาง',
  faq_meta_desc:
    'คำตอบสำคัญสำหรับนักท่องเที่ยวต่างชาติในจีน: วีซ่าฟรี 30 วัน ตั้งค่า Alipay/WeChat Pay, eSIM และการจองรถไฟความเร็วสูง',
  faq_summary:
    'จีนเที่ยวง่ายกว่าที่คิด หลายประเทศเข้าได้โดยไม่ต้องขอวีซ่า จ่ายเงินผ่านมือถือที่ผูกบัตรต่างประเทศได้ มีรถไฟความเร็วสูงระหว่างเมือง และป้ายภาษาอังกฤษ',
  faq_q1: 'ต้องขอวีซ่าเข้าจีนไหม?',
  faq_a1:
    'ปัจจุบันผู้ถือหนังสือเดินทางหลายประเทศ (ยุโรปส่วนใหญ่ ออสเตรเลีย นิวซีแลนด์ ญี่ปุ่น เกาหลีใต้ มาเลเซีย ฯลฯ) เข้าจีนได้โดยไม่ต้องขอวีซ่าเพื่อท่องเที่ยวไม่เกิน 30 วัน หนังสือเดินทางต้องเหลืออายุอย่างน้อย 6 เดือน ควรพกใบยืนยันการจองโรงแรมและตั๋วเครื่องบินขากลับไว้ เพราะตรวจคนเข้าเมืองอาจขอดู ผู้ถือหนังสือเดินทาง 54 ประเทศยังใช้การเปลี่ยนเครื่องแบบไม่ต้องวีซ่า 240 ชั่วโมง (10 วัน) ได้ กฎเปลี่ยนบ่อย ควรตรวจเว็บไซต์สำนักงานตรวจคนเข้าเมืองแห่งชาติก่อนจอง',
  faq_q2: 'ใช้บัตรเครดิตต่างประเทศจ่ายได้ไหม?',
  faq_a2:
    'จีนแทบไม่ใช้เงินสด แต่บัตรต่างประเทศใช้ได้เมื่อผูกบัญชีแล้ว ติดตั้ง Alipay หรือ WeChat Pay ก่อนเดินทาง แล้วเพิ่มบัตร Visa หรือ Mastercard ยอดต่ำกว่า 200 หยวนไม่มีค่าธรรมเนียม เกินกว่านั้นคิดประมาณ 3% คุณแสดงคิวอาร์โค้ดให้พนักงานสแกนเหมือนคนท้องถิ่น เงินสดยังใช้ได้ตามกฎหมายและมีประโยชน์ในร้านเล็กและวัด แต่แผงลอยหลายแห่งไม่ให้เงินทอน ควรพกเงินสดเล็กน้อยและแอปที่ใช้งานได้',
  faq_q3: 'ต่ออินเทอร์เน็ตอย่างไร แอปของฉันจะใช้ได้ไหม?',
  faq_a3:
    'ซื้อ eSIM สำหรับเดินทางก่อนออกเดินทาง หรือซื้อซิมท้องถิ่นที่สนามบิน (China Mobile, Unicom หรือ Telecom ต้องใช้หนังสือเดินทาง) ซิมท้องถิ่นเร็วและถูกที่สุดแต่ต้องอยู่ภายใต้กฎเครือข่ายจีนแผ่นดินใหญ่ แอป Google, WhatsApp, Instagram และ X อาจโหลดไม่ได้ โรมมิ่งระหว่างประเทศและ eSIM ท่องเที่ยวหลายแบบส่งข้อมูลออกนอกแผ่นดินใหญ่ จึงมักใช้แอปเหล่านี้ได้ Wi-Fi โรงแรมมีทั่วไปแต่ต้องใช้เลขหนังสือเดินทางหรือเลขห้อง ดาวน์โหลดแผนที่ออฟไลน์และแอปแปลภาษาก่อนเดินทาง',
  faq_q4: 'เดินทางระหว่างเมืองและในเมืองสะดวกไหม?',
  faq_a4:
    'ระหว่างเมืองใช้รถไฟความเร็วสูงดีที่สุด เว็บและแอป 12306 อย่างเป็นทางการมีหน้าภาษาอังกฤษ ลงทะเบียนด้วยหนังสือเดินทางและซื้อตั๋วได้เลย ที่สถานีสแกนหนังสือเดินทางที่ประตู ไม่ต้องใช้ตั๋วกระดาษ ควรมาถึงก่อน 30-40 นาทีเพื่อผ่านการตรวจความปลอดภัย ในเมือง Didi มีเวอร์ชันภาษาอังกฤษและรับบัตรต่างประเทศ บริการเดียวกันอยู่ใน Alipay รถไฟใต้ดินราคาถูกมีป้ายอังกฤษและมักเร็วที่สุดในเมืองใหญ่',
  faq_q5: 'ภาษาเป็นอุปสรรคไหม?',
  faq_a5:
    'น้อยกว่าที่คิด สนามบิน สถานีรถไฟ และแหล่งท่องเที่ยวหลักมีป้ายภาษาอังกฤษ รถไฟใต้ดินในเมืองใหญ่ประกาศสองภาษา ร้านอาหารใช้เมนูคิวอาร์โค้ดที่มีรูปมากขึ้น แอปแปลภาษาช่วยส่วนที่เหลือ กล้องแปลเมนูและป้าย โหมดเสียงใช้คุยกับคนขับ AI อย่าง DeepSeek ช่วยร่างคำถามให้คนขับหรือพนักงานดู รู้คำง่ายๆ อย่าง "หนีห่าว" "เซี่ยเซี่ย" ก็ช่วยได้มาก',
  faq_note: 'กฎวีซ่า ค่าธรรมเนียม และการรองรับแอปเปลี่ยนแปลงได้ ควรตรวจสอบข้อมูลทางการก่อนเดินทาง'
};

// ────────────────────────────── VI ──────────────────────────────
L.vi = {
  faq_nav: 'Hỏi đáp',
  faq_h1: 'Câu hỏi thường gặp khi du lịch Trung Quốc',
  faq_meta_title: 'FAQ du lịch Trung Quốc: thị thực, thanh toán, internet, di chuyển',
  faq_meta_desc:
    'Câu trả lời cần thiết cho khách nước ngoài đến Trung Quốc: miễn thị thực 30 ngày, cài Alipay/WeChat Pay, eSIM và đặt tàu cao tốc.',
  faq_summary:
    'Trung Quốc dễ đi hơn nhiều người tưởng: nhiều quốc gia được miễn thị thực, thanh toán di động nhận thẻ quốc tế, tàu cao tốc giữa các thành phố và biển chỉ dẫn tiếng Anh.',
  faq_q1: 'Tôi có cần thị thực để đến Trung Quốc không?',
  faq_a1:
    'Công dân nhiều nước (phần lớn châu Âu, Úc, New Zealand, Nhật, Hàn, Malaysia…) hiện được miễn thị thực tới 30 ngày với mục đích du lịch. Hộ chiếu phải còn hạn ít nhất sáu tháng. Nên mang xác nhận đặt phòng và vé về, hải quan có thể yêu cầu. Công dân 54 nước cũng có thể dùng quá cảnh miễn thị thực 240 giờ (10 ngày). Quy định thay đổi thường xuyên, hãy kiểm tra trang của Cục Quản lý Xuất nhập cảnh Quốc gia trước khi đặt vé.',
  faq_q2: 'Tôi có thể trả bằng thẻ nước ngoài không?',
  faq_a2:
    'Trung Quốc gần như không dùng tiền mặt, nhưng thẻ quốc tế hoạt động sau khi liên kết. Cài Alipay hoặc WeChat Pay trước khi đi và thêm Visa hay Mastercard. Giao dịch dưới 200 tệ miễn phí; trên mức đó khoảng 3%. Bạn đưa mã QR để thu ngân quét, giống người địa phương. Tiền mặt vẫn hợp pháp và hữu ích ở cửa hàng nhỏ, chùa, nhưng nhiều quầy không còn tiền lẻ. Nên giữ ít tiền mặt và một ứng dụng hoạt động được.',
  faq_q3: 'Làm sao có mạng và ứng dụng của tôi có chạy không?',
  faq_a3:
    'Mua eSIM du lịch trước khi đi hoặc SIM địa phương ở sân bay (China Mobile, Unicom hoặc Telecom; cần hộ chiếu). SIM địa phương nhanh và rẻ nhất nhưng theo quy định mạng đại lục: Google, WhatsApp, Instagram và X có thể không tải được. Chuyển vùng quốc tế và nhiều eSIM du lịch định tuyến dữ liệu ra ngoài đại lục nên thường vẫn dùng được các ứng dụng đó. Wi-Fi khách sạn phổ biến nhưng cần số hộ chiếu hoặc số phòng. Hãy tải bản đồ ngoại tuyến và ứng dụng dịch trước.',
  faq_q4: 'Đi lại giữa các thành phố và trong thành phố có dễ không?',
  faq_a4:
    'Tàu cao tốc là lựa chọn tốt nhất giữa các thành phố. Trang và ứng dụng chính thức 12306 có giao diện tiếng Anh: đăng ký bằng hộ chiếu và mua vé trực tiếp. Ở ga, quét hộ chiếu tại cổng, không cần vé giấy. Nên đến sớm 30-40 phút để kiểm tra an ninh. Trong thành phố, Didi có bản tiếng Anh và nhận thẻ quốc tế; dịch vụ tương tự nằm trong Alipay. Tàu điện ngầm rẻ, có biển tiếng Anh và thường nhanh nhất.',
  faq_q5: 'Ngôn ngữ có phải rào cản lớn?',
  faq_a5:
    'Ít hơn lo ngại. Sân bay, ga tàu và điểm tham quan lớn có biển tiếng Anh, tàu điện ngầm ở thành phố lớn thông báo hai thứ tiếng. Nhà hàng ngày càng dùng menu QR có ảnh. Ứng dụng dịch xử lý phần còn lại: camera dịch menu và biển hiệu, chế độ giọng nói khi đi taxi. Trợ lý AI như DeepSeek giúp soạn câu hỏi cho tài xế. Biết vài từ (nǐ hǎo, xiè xie) rất có ích.',
  faq_note: 'Quy định thị thực, phí và khả năng hỗ trợ ứng dụng thay đổi thường xuyên. Hãy kiểm tra nguồn chính thức trước khi đi.'
};

// ────────────────────────────── ID ──────────────────────────────
L.id = {
  faq_nav: 'FAQ',
  faq_h1: 'FAQ Wisata Tiongkok',
  faq_meta_title: 'FAQ Wisata Tiongkok: Visa, Pembayaran, Internet & Transportasi',
  faq_meta_desc:
    'Jawaban penting bagi turis asing di Tiongkok: bebas visa 30 hari, menyiapkan Alipay/WeChat Pay, internet eSIM, dan pemesanan kereta cepat.',
  faq_summary:
    'Tiongkok lebih mudah dikunjungi daripada yang dibayangkan: banyak paspor bebas visa, pembayaran seluler menerima kartu asing, kereta cepat antar kota, dan papan penunjuk bahasa Inggris.',
  faq_q1: 'Apakah saya perlu visa untuk ke Tiongkok?',
  faq_a1:
    'Warga banyak negara (sebagian besar Eropa, Australia, Selandia Baru, Jepang, Korea Selatan, Malaysia, dll.) saat ini dapat masuk tanpa visa hingga 30 hari untuk wisata. Paspor harus berlaku minimal enam bulan. Bawa konfirmasi hotel dan tiket pulang karena imigrasi dapat memintanya. Warga 54 negara juga bisa memakai transit bebas visa 240 jam (10 hari). Aturan sering berubah, jadi periksa situs Administrasi Imigrasi Nasional sebelum memesan.',
  faq_q2: 'Bisakah saya membayar dengan kartu asing?',
  faq_a2:
    'Tiongkok hampir tanpa uang tunai, tetapi kartu internasional berfungsi setelah ditautkan. Pasang Alipay atau WeChat Pay sebelum berangkat dan tambahkan Visa atau Mastercard. Transaksi di bawah ¥200 tanpa biaya; di atasnya sekitar 3%. Anda menunjukkan kode QR yang dipindai kasir, seperti warga lokal. Uang tunai tetap legal dan berguna di toko kecil serta kuil, tetapi banyak lapak tidak lagi memberi kembalian. Bawa uang tunai sedikit dan satu aplikasi yang berfungsi.',
  faq_q3: 'Bagaimana cara terhubung internet, apakah aplikasi saya berfungsi?',
  faq_a3:
    'Beli eSIM perjalanan sebelum berangkat atau SIM lokal di bandara (China Mobile, Unicom, atau Telecom; perlu paspor). SIM lokal paling cepat dan murah tetapi tunduk pada aturan jaringan daratan, sehingga Google, WhatsApp, Instagram, dan X bisa gagal dimuat. Roaming internasional dan banyak eSIM perjalanan mengarahkan data ke luar daratan dan biasanya aplikasi itu tetap berfungsi. Wi-Fi hotel umum tetapi meminta nomor paspor atau kamar. Unduh peta offline dan aplikasi penerjemah sebelum tiba.',
  faq_q4: 'Mudahkah bepergian antar kota dan di dalam kota?',
  faq_a4:
    'Kereta cepat adalah pilihan terbaik antar kota. Situs dan aplikasi resmi 12306 punya antarmuka Inggris: daftar dengan paspor dan beli tiket langsung. Di stasiun, pindai paspor di gerbang, tanpa tiket kertas. Datang 30-40 menit lebih awal untuk pemeriksaan. Di kota, Didi punya versi Inggris dan menerima kartu internasional; layanan sama ada di Alipay. MRT murah, berpenunjuk Inggris, dan biasanya tercepat.',
  faq_q5: 'Apakah bahasa menjadi hambatan?',
  faq_a5:
    'Lebih kecil dari dugaan. Bandara, stasiun, dan tempat wisata utama memiliki penunjuk bahasa Inggris, dan MRT kota besar dua bahasa. Restoran makin banyak memakai menu QR bergambar. Aplikasi penerjemah menutup sisanya: kamera untuk menu dan papan, mode suara untuk taksi. Asisten AI seperti DeepSeek membantu menyusun pertanyaan untuk pengemudi. Beberapa kata (nǐ hǎo, xiè xie) sangat membantu.',
  faq_note: 'Aturan visa, biaya, dan dukungan aplikasi sering berubah. Periksa sumber resmi sebelum berangkat.'
};

// ────────────────────────────── MS ──────────────────────────────
L.ms = {
  faq_nav: 'FAQ',
  faq_h1: 'FAQ Pelancongan China',
  faq_meta_title: 'FAQ Pelancongan China: Visa, Pembayaran, Internet & Pengangkutan',
  faq_meta_desc:
    'Jawapan penting untuk pelancong asing ke China: bebas visa 30 hari, persediaan Alipay/WeChat Pay, internet eSIM dan tempahan kereta api laju.',
  faq_summary:
    'China lebih mudah dikunjungi daripada sangkaan ramai: banyak pasport bebas visa, pembayaran mudah alih menerima kad asing, kereta laju antara bandar dan papan tanda bahasa Inggeris.',
  faq_q1: 'Perlukah saya visa untuk ke China?',
  faq_a1:
    'Warganegara banyak negara (sebahagian besar Eropah, Australia, New Zealand, Jepun, Korea Selatan, Malaysia dan lain-lain) kini boleh masuk tanpa visa sehingga 30 hari untuk pelancongan. Pasport mesti sah sekurang-kurangnya enam bulan. Bawa pengesahan hotel dan tiket pulang kerana imigresen mungkin memintanya. Warganegara 54 negara juga boleh menggunakan transit tanpa visa 240 jam (10 hari). Peraturan kerap berubah, semak laman Pentadbiran Imigresen Negara sebelum menempah.',
  faq_q2: 'Bolehkah saya bayar dengan kad asing?',
  faq_a2:
    'China hampir tanpa tunai, tetapi kad antarabangsa berfungsi selepas dipautkan. Pasang Alipay atau WeChat Pay sebelum bertolak dan tambah Visa atau Mastercard. Transaksi bawah ¥200 tanpa caj; melebihi itu sekitar 3%. Anda tunjukkan kod QR untuk diimbas juruwang, seperti penduduk tempatan. Tunai masih sah dan berguna di kedai kecil serta kuil, tetapi banyak gerai tidak lagi memberi baki. Bawa tunai sedikit dan satu aplikasi yang berfungsi.',
  faq_q3: 'Bagaimana hendak bersambung internet, adakah aplikasi saya berfungsi?',
  faq_a3:
    'Beli eSIM perjalanan sebelum bertolak atau SIM tempatan di lapangan terbang (China Mobile, Unicom atau Telecom; pasport diperlukan). SIM tempatan paling laju dan murah tetapi tertakluk kepada peraturan rangkaian tanah besar, jadi Google, WhatsApp, Instagram dan X mungkin tidak dimuatkan. Roaming antarabangsa dan banyak eSIM perjalanan menghalakan data ke luar tanah besar dan selalunya aplikasi itu kekal berfungsi. Wi-Fi hotel biasa tetapi memerlukan nombor pasport atau bilik. Muat turun peta luar talian dan aplikasi terjemahan lebih awal.',
  faq_q4: 'Mudahkah bergerak antara bandar dan dalam bandar?',
  faq_a4:
    'Kereta api laju pilihan terbaik antara bandar. Laman dan aplikasi rasmi 12306 mempunyai antara muka Inggeris: daftar dengan pasport dan beli tiket terus. Di stesen, imbas pasport di pintu, tanpa tiket kertas. Datang 30-40 minit lebih awal untuk pemeriksaan. Dalam bandar, Didi ada versi Inggeris dan menerima kad antarabangsa; perkhidmatan sama ada dalam Alipay. MRT murah, bertanda Inggeris dan biasanya paling laju.',
  faq_q5: 'Adakah bahasa menjadi halangan?',
  faq_a5:
    'Kurang daripada yang dibimbangkan. Lapangan terbang, stesen dan tarikan utama mempunyai papan tanda Inggeris, dan MRT bandar besar dwibahasa. Restoran semakin menggunakan menu QR bergambar. Aplikasi terjemahan menampung selebihnya: kamera untuk menu dan papan tanda, mod suara untuk teksi. Pembantu AI seperti DeepSeek membantu merangka soalan untuk pemandu. Beberapa perkataan (nǐ hǎo, xiè xie) sangat membantu.',
  faq_note: 'Peraturan visa, caj dan sokongan aplikasi berubah kerap. Sahkan sumber rasmi sebelum bertolak.'
};

// ────────────────────────────── TR ──────────────────────────────
L.tr = {
  faq_nav: 'SSS',
  faq_h1: 'Çin Seyahat SSS',
  faq_meta_title: 'Çin Seyahat SSS: Vize, Ödeme, İnternet ve Ulaşım',
  faq_meta_desc:
    'Çin’e gelen yabancı turistler için temel yanıtlar: 30 gün vizesiz giriş, Alipay/WeChat Pay kurulumu, eSIM internet ve hızlı tren bileti.',
  faq_summary:
    'Çin sanıldığından çok daha kolay: birçok pasaport için vizesiz giriş, yabancı kartları kabul eden mobil ödeme, şehirler arası hızlı trenler ve İngilizce tabelalar.',
  faq_q1: 'Çin’e gitmek için vize gerekiyor mu?',
  faq_a1:
    'Birçok ülke vatandaşı (Avrupa’nın büyük kısmı, Avustralya, Yeni Zelanda, Japonya, Güney Kore, Malezya vb.) turizm amacıyla 30 güne kadar vizesiz girebiliyor. Pasaportun en az altı ay geçerli olması gerekir. Otel rezervasyonu ve dönüş biletini yanınızda bulundurun; göçmenlik memuru isteyebilir. 54 ülke vatandaşı ayrıca 240 saatlik (10 gün) vizesiz transit kullanabilir. Kurallar sık değişir; rezervasyondan önce Ulusal Göç İdaresi sitesini kontrol edin.',
  faq_q2: 'Yabancı kredi kartımla ödeyebilir miyim?',
  faq_a2:
    'Çin neredeyse nakitsiz, ancak uluslararası kartlar bağlandıktan sonra çalışıyor. Yola çıkmadan Alipay veya WeChat Pay kurun ve Visa ya da Mastercard ekleyin. 200 ¥ altı işlemlerde ücret yok; üzerinde yaklaşık %3 alınıyor. Yerel halk gibi kasiyerin okuttuğu QR kodu gösterirsiniz. Nakit yasal ve küçük dükkânlarla tapınaklarda işe yarar, ama birçok tezgâh artık para üstü vermiyor. Biraz nakit ve çalışan bir uygulama bulundurun.',
  faq_q3: 'İnternete nasıl bağlanırım, uygulamalarım çalışır mı?',
  faq_a3:
    'Gitmeden seyahat eSIM’i veya havalimanında yerel SIM alın (China Mobile, Unicom veya Telecom; pasaport gerekir). Yerel SIM en hızlı ve ucuz olanı ama anakara ağ kurallarına tabi; Google, WhatsApp, Instagram ve X açılmayabilir. Uluslararası dolaşım ve birçok seyahat eSIM’i veriyi anakara dışına yönlendirir ve bu uygulamalar genelde çalışır. Otel Wi-Fi yaygın ama pasaport veya oda numarası ister. Gelmeden çevrimdışı harita ve çeviri uygulaması indirin.',
  faq_q4: 'Şehirler arası ve şehir içi ulaşım kolay mı?',
  faq_a4:
    'Şehirler arası için en iyisi yüksek hızlı tren. Resmî 12306 sitesi ve uygulaması İngilizce arayüz sunar: pasaportla kaydolup doğrudan bilet alabilirsiniz. İstasyonda turnikede pasaportunuzu okutun, kâğıt bilet gerekmez. Güvenlik için 30-40 dakika erken gelin. Şehir içinde Didi’nin İngilizce sürümü var ve uluslararası kart kabul ediyor; aynı hizmet Alipay içinde de mevcut. Metro ucuz, İngilizce tabelalı ve genelde en hızlı yol.',
  faq_q5: 'Dil büyük bir engel mi?',
  faq_a5:
    'Korkulduğu kadar değil. Havalimanları, tren istasyonları ve büyük yerlerde İngilizce tabelalar var, büyük şehirlerin metrosu iki dilli. Restoranlar giderek fotoğraflı QR menü kullanıyor. Gerisini çeviri uygulamaları çözüyor: menü ve tabelalar için kamera, taksiler için ses modu. DeepSeek gibi yapay zekâ asistanları sürücüye göstereceğiniz soruyu yazmaya yardım eder. Birkaç kelime (nǐ hǎo, xiè xie) çok işe yarar.',
  faq_note: 'Vize kuralları, kart ücretleri ve uygulama desteği sık değişir. Seyahatten önce resmî kaynakları kontrol edin.'
};

// ────────────────────────────── NL ──────────────────────────────
L.nl = {
  faq_nav: 'FAQ',
  faq_h1: 'Veelgestelde vragen over reizen in China',
  faq_meta_title: 'China-reis FAQ: visum, betalen, internet en vervoer',
  faq_meta_desc:
    'Belangrijke antwoorden voor buitenlandse toeristen in China: 30 dagen visumvrij, Alipay/WeChat Pay instellen, eSIM-internet en hogesnelheidstrein boeken.',
  faq_summary:
    'China is makkelijker dan veel reizigers denken: visumvrije toegang voor veel paspoorten, mobiel betalen met buitenlandse kaarten, snelle treinen en Engelse bewegwijzering.',
  faq_q1: 'Heb ik een visum nodig voor China?',
  faq_a1:
    'Inwoners van veel landen (het grootste deel van Europa, Australië, Nieuw-Zeeland, Japan, Zuid-Korea, Maleisië enz.) mogen momenteel tot 30 dagen visumvrij binnen voor toerisme. Het paspoort moet minstens zes maanden geldig zijn. Neem je hotelbevestiging en terugticket mee; de immigratie kan erom vragen. Inwoners van 54 landen kunnen ook de 240-uurs (10 dagen) visumvrije doorreis gebruiken. Regels veranderen vaak; controleer de site van de Nationale Immigratiedienst voor je boekt.',
  faq_q2: 'Kan ik met mijn buitenlandse creditcard betalen?',
  faq_a2:
    'China is bijna chartaal, maar internationale kaarten werken zodra je ze koppelt. Installeer Alipay of WeChat Pay voor vertrek en voeg je Visa of Mastercard toe. Betalingen onder ¥200 zijn gratis; daarboven rekenen ze ongeveer 3%. Je toont een QR-code die de kassa scant, net als locals. Contant geld blijft wettig en handig in kleine winkels en tempels, maar veel kraampjes geven geen wisselgeld meer. Neem wat contant mee en één werkende app.',
  faq_q3: 'Hoe krijg ik internet en werken mijn apps?',
  faq_a3:
    'Koop een reis-eSIM voor vertrek of een lokale simkaart op de luchthaven (China Mobile, Unicom of Telecom; paspoort nodig). Een lokale sim is het snelst en goedkoopst, maar valt onder de netwerkregels van het vasteland: Google, WhatsApp, Instagram en X laden mogelijk niet. Internationale roaming en veel reis-eSIM’s sturen data buiten het vasteland en houden die apps meestal werkend. Hotel-wifi is gebruikelijk maar vraagt paspoort- of kamernummer. Download offline kaarten en een vertaalapp vooraf.',
  faq_q4: 'Is reizen tussen steden en in de stad eenvoudig?',
  faq_a4:
    'De hogesnelheidstrein is de beste keuze tussen steden. De officiële 12306-site en -app hebben een Engelse interface: registreer met je paspoort en koop direct. Scan bij de poortjes je paspoort, geen papieren ticket nodig. Kom 30-40 minuten eerder voor de controle. In de stad heeft Didi een Engelse versie en accepteert internationale kaarten; dezelfde dienst zit in Alipay. De metro is goedkoop, Engels bewegwijzerd en meestal het snelst.',
  faq_q5: 'Is de taal een obstakel?',
  faq_a5:
    'Minder dan gevreesd. Luchthavens, stations en grote bezienswaardigheden hebben Engelse borden en de metro in grote steden is tweetalig. Restaurants gebruiken steeds vaker QR-menu’s met foto’s. Vertaalapps vullen de rest in: camera voor menu’s en borden, spraakmodus voor taxi’s. AI-assistenten zoals DeepSeek helpen een vraag voor de chauffeur te formuleren. Een paar woorden (nǐ hǎo, xiè xie) helpen enorm.',
  faq_note: 'Visumregels, kaartkosten en app-ondersteuning veranderen vaak. Controleer officiële bronnen voor je reist.'
};

// ── 写入 ──
const LOCALES = ['en', 'zh', 'ja', 'ko', 'fr', 'de', 'es', 'ru', 'ar', 'pt', 'it', 'th', 'vi', 'id', 'ms', 'tr', 'nl'];
const KEYS = Object.keys(L.en);

let report = [];
for (const loc of LOCALES) {
  const file = path.join(ROOT, 'messages', `${loc}.json`);
  const json = JSON.parse(fs.readFileSync(file, 'utf8'));
  const dict = L[loc] || L.en;
  let added = 0;
  let missing = [];
  for (const k of KEYS) {
    const v = dict[k] ?? L.en[k];
    if (!v) { missing.push(k); continue; }
    if (json[k] !== v) { json[k] = v; added++; }
  }
  fs.writeFileSync(file, JSON.stringify(json, null, 2) + '\n');
  report.push(`${loc}: +${added}  key总数=${Object.keys(json).length}${missing.length ? '  缺:' + missing.join(',') : ''}`);
}

console.log(`[faq] ${KEYS.length} 个 key × ${LOCALES.length} 语种`);
report.forEach((r) => console.log('  ' + r));
