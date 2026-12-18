// Komik / hafif ürpertici Türkçe metin havuzu.
import type { ScenarioId } from '../shared/scenarios';
import type { Winner } from '../shared/types';

export const pick = <T>(arr: readonly T[]): T => arr[Math.floor(Math.random() * arr.length)];

export { fill } from './turkish';

export interface ScenarioPack {
  rooms: string[];
  items: string[];
  wander: string[];
  firstNight: string[];
  victim: string[];
  wounded: string[];
  saved: string[];
  healed: string[];
  quiet: string[];
  morning: string[];
  silence: string[];
  winners: Record<Winner, string>;
}

// {name} = oyuncu adı
const SILENCE_SUFFIX = ' (Tartışmada konuşamaz, oy verebilir.)';

export const PACKS: Record<ScenarioId, ScenarioPack> = {
  // ------------------------------------------------------------------
  malikane: {
    rooms: ['Kütüphane', 'Mutfak', 'Mahzen', 'Kış bahçesi', 'Tavan arası', 'Çamaşırhane', 'Bilardo odası', 'Gizli geçit'],
    items: ['gümüş şamdan', 'takma diş', 'paslı anahtar', 'turşu kavanozu', 'tozlu portre', 'tek çorap'],
    wander: [
      'Uykun kaçtı. Gece yarısı malikânede biraz dolaşmaya karar verdin.',
      'Midende tuhaf bir guruldama var. Bir şeyler atıştırmak için kalktın.',
      'Rüyanda konuşan bir şamdan gördün. Ayaklarının seni nereye götürdüğüne bak.',
      'Koridordan piyano sesi geliyor. Kimse piyano çalmayı bilmiyordu.',
    ],
    firstNight: [
      'İlk gece kimse kaybolmadı. Ama sabah herkesin yastığında ıslak bir pati izi vardı…',
      'Malikânedeki ilk gece sessiz geçti. Çok sessiz. Biri koridorda burnunu çekerek dolaşıyordu.',
    ],
    victim: [
      '{name} sabah bulunamadı… Geriye sadece tavşanlı terlikleri kaldı.',
      '{name} gece yarısı "bir bardak su alıp geliyorum" dedi. Gelmedi.',
      '{name} sabah kahvaltısına inmedi. Yatağında sadece bir tutam saç ve bir lokum vardı.',
      '{name} kayıp! Duvardaki portrenin gözleri artık ona benziyor…',
      '{name} ortadan kayboldu. Kalorifer peteğinden hâlâ şarkı söyleyen bir ses geliyor.',
      '{name} mahzende bulundu… yani, çoğunlukla. Ayakkabıları hâlâ arıyoruz.',
    ],
    wounded: [
      '{name} gece bir şeyle boğuştu ve kaçmayı başardı! Ama koluna bir ısırık izi var 🩹. Bir daha olursa…',
      '{name} sabah saçları diken diken halde bulundu. Yaralı ama hayatta 🩹.',
      '{name:in} pijaması yırtılmış, kendisi titriyor. Yaralı 🩹. Canavar yarım işi sevmez.',
    ],
    saved: [
      'Gece bir çığlık duyuldu ama Doktor zamanında yetişti. Kurbanın elinde bir kâse çorba var, gayet iyi.',
      'Biri saldırıya uğradı! Neyse ki yara bandı her şeyi çözdü. Doktor gururlu.',
      'Karanlıkta bir boğuşma… ve ardından "Ağzını aç, şurubunu iç!" sesi. Kimse ölmedi.',
    ],
    healed: ['{name:in} yarası gece boyunca mucizevi biçimde iyileşti. Biri ona papatya çayı içirmiş.'],
    quiet: [
      'Sakin bir gece geçti… fazla sakin.',
      'Gece boyunca sadece baykuş öttü. Bir de biri horladı. Çok horladı.',
      'Kimse kaybolmadı. Ama mutfaktaki börek yarıya inmiş.',
    ],
    morning: [
      'Sabah sisi bahçeyi kaplamış. Bahçıvan heykeli yer değiştirmiş gibi.',
      'Büyük saat 13 kez çaldı. Kimse saymadı ama herkes duydu.',
      'Kont\'un takma dişleri hâlâ kayıp. Bu ayrı bir soruşturma konusu.',
      'Çorap kolonisi gece bir çorap daha kaçırdı. Sol ayaklar tedirgin.',
      'Şöminenin içinden biri "Psst!" dedi. Kontrol edildi, kimse yok.',
      'Kütüphanedeki kitaplar alfabetik sıraya dizilmiş. Bu malikânede kimse bunu yapmaz.',
      'Kahvaltıda yumurtalar kendiliğinden kırılmış. Şef "ben değildim" diyor.',
      'Koridordaki zırh gece boyunca step dansı yapmış gibi ses çıkardı.',
      'Avizedeki örümcek ağına biri "YARDIM" yazmış. Örümcek inkâr ediyor.',
      'Bahçedeki kuyudan yankılı bir "günaydın" geldi.',
    ],
    silence: [
      '{name} bugün susturuldu! Ağzına kocaman bir çorap tıkanmış.' + SILENCE_SUFFIX,
      '{name} sabah sesini kaybetmiş halde uyandı. Boğazında gizemli bir karamela.' + SILENCE_SUFFIX,
    ],
    winners: {
      iyi: 'Casuslar ve Canavar kapı dışarı edildi. Şömine yeniden yandı, çay demlendi.',
      casus: 'Malikânenin tapusu artık gizli örgütte. Kimse fark etmedi bile.',
      canavar: 'Son ışık da söndü… ve karanlıktan memnun bir geğirme sesi geldi.',
      soytari: 'Soytarı atıldı ve gülerek şapkasını salladı. Malikânenin kuralı: en komik olan kazanır.',
    },
  },

  // ------------------------------------------------------------------
  tren: {
    rooms: ['Yemekli vagon', 'Bagaj vagonu', 'Makinist kabini', 'Yataklı vagon', 'Vagonlar arası körük', 'Tuvalet', 'Kondüktör odası', 'Tren damı'],
    items: ['kondüktör şapkası', 'kırık cep saati', 'yarım simit', 'kayıp bilet', 'buğulu gözlük', 'canlı tavuk'],
    wander: [
      'Ray sesleri uyumana izin vermiyor. Koridora çıktın.',
      'Kompartımandaki teyze horluyor. Kaçmanın tam zamanı.',
      'Çay arabası gece yarısı kendi kendine geçti. Peşinden gitmeye karar verdin.',
      'Pencerede bir yüz gördün. Tren duruyordu ama yüz hareket ediyordu.',
    ],
    firstNight: [
      'Trende ilk gece kimse kaybolmadı. Ama birinin yemeği yarısına kadar yenmiş… çatalsız.',
      'İlk gece sakin geçti. Sadece bagaj vagonundan bir hırıltı geldi. Kondüktör "valizler bazen hırıldar" dedi.',
    ],
    victim: [
      '{name} gece yataklı vagona gitti. Kompartımanında sadece bileti kaldı. Bilet de zımbalanmış.',
      '{name} tuvalete gitti ve çıkmadı. Kapı hâlâ "DOLU" yazıyor.',
      '{name} kayıp! Pencere açık, perde dalgalanıyor, dışarıda ayak izi yok.',
      '{name} sabah yerinde değildi. Koltuğunda sadece yarım simit ve bir tutam kürk vardı.',
      '{name} yemekli vagonda son görüldü. Garson "hesabı ödemeden gitti" diye şikâyetçi.',
    ],
    wounded: [
      '{name} gece vagonlar arasında bir şeyle çarpıştı! Yaralı ama bileti hâlâ cebinde 🩹.',
      '{name} sabah kondüktörün kucağında bulundu. Kolunda tırnak izleri var 🩹.',
      '{name:in} kompartıman kapısı tırmalanmış, kendisi yatağın altında. Yaralı 🩹.',
    ],
    saved: [
      'Gece bir çığlık! Ama Doktor ilk yardım çantasıyla koridordaydı. Kurban şimdi kolonya kokuyor.',
      'Biri saldırıya uğradı ama Doktor araya girdi ve saldırgana makarna fırlattı. İşe yaradı.',
      'Bagaj vagonunda boğuşma sesleri… sonra "Sakin ol, bu sadece bir aşı!" sesi. Kimse ölmedi.',
    ],
    healed: ['{name:in} yarası iyileşti. Yemekli vagonun mercimek çorbası her şeye iyi geliyor.'],
    quiet: [
      'Tren bütün gece hiç kıpırdamadı. Kimse de kaybolmadı. Şimdilik.',
      'Sessiz bir gece. Sadece biri uykusunda "Ankara\'ya ne kadar kaldı?" diye sayıkladı.',
      'Kimse kaybolmadı. Ama çay arabası bu sefer ters yönde geçti.',
    ],
    morning: [
      'Makinist, rayların üzerinde dev ayak izleri bulduğunu söylüyor. Sonra "belki ayıdır" diye ekliyor.',
      'Hoparlörden anons: "Değerli yolcularımız, aranızda bir hain var. İyi yolculuklar."',
      'Pencereler içeriden buğulanmış ve hepsinde aynı gülen surat çizili.',
      'Kondüktörün düdüğü kayıp. Kondüktör çok üzgün.',
      'Kar yağışı arttı. Tren yavaşça kara gömülüyor. Moral bozuk.',
      'Yemekli vagonun menüsünde bugün sadece "sürpriz et" var. Kimse sipariş etmiyor.',
      'Bagaj vagonundaki tavuk sabah ötmeye başladı. Kimin tavuğu olduğu hâlâ belirsiz.',
      'Bir kompartımanın kapısına tebeşirle "SIRADAKİ SEN" yazılmış. Kime yazıldığı belli değil.',
      'Tren camından görünen tabelada "Son Durak" yazıyor. Burası istasyon bile değil.',
    ],
    silence: [
      '{name} bugün susturuldu! Ağzına kondüktörün düdüğü sıkışmış.' + SILENCE_SUFFIX,
      '{name:in} ağzı tren tostuyla dolu, konuşamıyor.' + SILENCE_SUFFIX,
    ],
    winners: {
      iyi: 'Hainler bir sonraki istasyonda indirildi. Tren düdüğünü çaldı ve neşeyle yola koyuldu.',
      casus: 'Trenin rotası gizlice değiştirildi. Varış noktası: gizli örgüt karargâhı.',
      canavar: 'Tren sabah istasyona vardı. İçinden sadece tok bir canavar indi ve bileti zımbalattı.',
      soytari: 'Soytarı trenden indirildi ve peron boyunca el sallayarak yürüdü. Kondüktör bile gülümsedi.',
    },
  },

  // ------------------------------------------------------------------
  otel: {
    rooms: ['Resepsiyon', 'Şömineli salon', 'Sauna', 'Kayak dolabı', 'Kazan dairesi', 'Teleferik istasyonu', 'Çatı terası', 'On üç numaralı oda'],
    items: ['kayak eldiveni', 'resepsiyon zili', 'sıcak çikolata kupası', 'kayıp kar gözlüğü', 'tek kayak', 'buzdan heykel'],
    wander: [
      'Odanın kaloriferi buz gibi. Isınmak için salona indin.',
      'Resepsiyon zili gece 3\'te çaldı. Merak ettin.',
      'Saunadan şarkı sesi geliyor. Herkes uyuyor olmalıydı.',
      'Penceren buz tuttu, üzerine biri içeriden "merhaba" yazmış.',
    ],
    firstNight: [
      'Oteldeki ilk gece kimse kaybolmadı. Ama karda otelin etrafında dönen tek sıra ayak izi var.',
      'İlk gece sakin geçti. Resepsiyon zili sadece 47 kez çaldı.',
    ],
    victim: [
      '{name} gece saunaya girdi ve çıkmadı. Sauna kapısında "Rahatsız Etmeyin" yazıyor.',
      '{name} kayıp! Odasında sadece erimiş bir kardan adam ve havuç var.',
      '{name} sabah kahvaltıya inmedi. Kayakları da yok. Ayak izleri uçurumda bitiyor.',
      '{name} teleferikte son görüldü. Teleferik geri geldi, {name} gelmedi.',
      '{name} ortadan kayboldu. Şöminedeki odunların arasında bir terlik bulundu.',
    ],
    wounded: [
      '{name} gece kazan dairesinde bir şeyle karşılaştı! Kaçtı ama yaralı 🩹.',
      '{name} sabah kar yığınının içinden çıkarıldı. Donmuş, yaralı, ama hayatta 🩹.',
      '{name:in} kayak montu parçalanmış. Kendisi şokta ve yaralı 🩹.',
    ],
    saved: [
      'Gece bir çığlık koptu, ama Doktor sıcak su torbasıyla saldırganı kovdu.',
      'Biri saldırıya uğradı ama Doktor zamanında geldi. Kurban şimdi battaniyeye sarılı, kakao içiyor.',
      'Karanlıkta bir hırıltı… sonra Doktor\'un "SIRAYA GİRİN!" diye bağırışı. Kimse ölmedi.',
    ],
    healed: ['{name:in} yarası iyileşti. Otelin meşhur ıhlamuru yine mucize yarattı.'],
    quiet: [
      'Rüzgâr bütün gece uludu. Ama kimse kaybolmadı.',
      'Sessiz bir gece. Sadece buz makinesi garip sesler çıkardı.',
      'Kimse kaybolmadı. Ama büfedeki bütün kurabiyeler gitmiş.',
    ],
    morning: [
      'Kar dizlere kadar çıktı. Resepsiyonist "yaz gelince açılır" diyor.',
      'Otelin önündeki kardan adam gece yön değiştirmiş. Şimdi otele bakıyor.',
      'Teleferik bütün gece boş olarak inip çıktı.',
      'Saunanın camına içeriden avuç izi çıkmış. Sauna boş.',
      'Resepsiyondaki misafir defterine biri bütün gece aynı adı yazmış.',
      'Kayak dolabındaki bütün kayaklar çapraz dizilmiş. Bir uyarı gibi.',
      'Radyo sadece hava durumunu söylüyor: "Kar. Daha çok kar. Ve bir şey daha."',
      'Şöminedeki ateş gece boyunca hiç sönmedi. Kimse odun atmadı.',
    ],
    silence: [
      '{name} bugün susturuldu! Dili buz kalıbına yapışmış.' + SILENCE_SUFFIX,
      '{name:in} ağzına kocaman bir kar topu tıkanmış.' + SILENCE_SUFFIX,
    ],
    winners: {
      iyi: 'Yollar açıldı, hainler polise teslim edildi. Herkese bedava sıcak çikolata!',
      casus: 'Otel artık gizli örgütün kış üssü. Yorumlarda beş yıldız var.',
      canavar: 'Bahar geldi, kar eridi. Otelde sadece mutlu bir canavar ve dolu bir buzdolabı kaldı.',
      soytari: 'Soytarı otelden atıldı ve karda kartopu kıvamında bir zafer dansı yaptı.',
    },
  },

  // ------------------------------------------------------------------
  gemi: {
    rooms: ['Güverte', 'Makine dairesi', 'Kaptan köşkü', 'Balo salonu', 'Kamaralar koridoru', 'Ambar', 'Cankurtaran botları', 'Gemi mutfağı'],
    items: ['pusula', 'kaptan şapkası', 'dürbün', 'cankurtaran simidi', 'şişede mektup', 'ıslak harita'],
    wander: [
      'Gemi çok sallanıyor. Uyuyamadın, güverteye çıktın.',
      'Kamaranın lombozundan biri sana el salladı. Denizin ortasındasınız.',
      'Balo salonundan vals müziği geliyor. Balo iptal edilmişti.',
      'Ambardan zincir sesleri geliyor. Merak kediyi öldürür ama sen kedi değilsin.',
    ],
    firstNight: [
      'Gemideki ilk gece kimse kaybolmadı. Ama güvertede ıslak, yeşil ayak izleri var.',
      'İlk gece sakin geçti. Sadece sis biraz daha koyulaştı ve biri "ahoy" diye fısıldadı.',
    ],
    victim: [
      '{name} gece güverteye çıktı ve geri dönmedi. Korkulukta sadece bir yosun parçası var.',
      '{name} kayıp! Cankurtaran botlarından biri eksik… ama bot hâlâ burada. Sadece {name} eksik.',
      '{name:in} kamarası boş. Yatak ıslak, lombozdan martılar bakıyor.',
      '{name} makine dairesinde son görüldü. Şimdi motor biraz daha güçlü çalışıyor gibi.',
      '{name} ortadan kayboldu. Şişede bir mektup bulundu: "Yemek güzeldi, teşekkürler."',
    ],
    wounded: [
      '{name} gece ambarda bir şeyle karşılaştı! Kaçtı ama bacağında ısırık izi var 🩹.',
      '{name} sabah cankurtaran simidine sarılmış halde bulundu. Yaralı 🩹.',
      '{name:in} kamara kapısı yumruklanmış, kendisi dolaba saklanmış. Yaralı 🩹.',
    ],
    saved: [
      'Gece bir çığlık! Ama Doktor bir kürek sallayarak saldırganı denize kadar kovaladı.',
      'Biri saldırıya uğradı ama Doktor zamanında yetişti. Kurban sadece biraz deniz tuttu.',
      'Karanlık güvertede boğuşma… sonra Doktor\'un "Tetanos aşın var mı?" sorusu. Kimse ölmedi.',
    ],
    healed: ['{name:in} yarası iyileşti. Gemi aşçısının balık çorbası tıbben açıklanamıyor.'],
    quiet: [
      'Sisli bir gece geçti. Sadece dalgalar konuştu.',
      'Sakin bir gece. Sadece biri uykusunda "Kaptan! Kaptan!" diye bağırdı.',
      'Kimse kaybolmadı. Ama mutfaktaki bütün balıklar yüzmeye gitmiş.',
    ],
    morning: [
      'Sis o kadar yoğun ki kimse kendi ayaklarını göremiyor.',
      'Telsiz bütün gece hışırdadıktan sonra tek bir kelime söyledi: "Arkanıza bakın."',
      'Kaptan köşkünde dümen kendi kendine dönüyor. Kaptan hâlâ kamarasından çıkmıyor.',
      'Güverteye bir ahtapot çıkmış ve şezlonglardan birine yerleşmiş. Bakışları yargılayıcı.',
      'Pusula kuzey yerine sürekli birini gösteriyor. Kimi gösterdiği tartışmalı.',
      'Ambardan sabah bir zil sesi geldi. Gemide zil yok.',
      'Martılar geminin üstünde daire çiziyor. Sayıları her gün bir artıyor.',
      'Balo salonunun aynasına içeriden buğu yapılmış.',
    ],
    silence: [
      '{name} bugün susturuldu! Ağzına bir deniz yıldızı yapışmış.' + SILENCE_SUFFIX,
      '{name} deniz tuttu, ağzını açarsa felaket olur.' + SILENCE_SUFFIX,
    ],
    winners: {
      iyi: 'Sis dağıldı, hainler cankurtaran botuna bindirildi. Kara göründü!',
      casus: 'Gemi rotasını değiştirdi. Haritada olmayan bir adaya doğru gidiyor.',
      canavar: 'Gemi limana boş yanaştı. Sadece güvertede güneşlenen, tok bir canavar var.',
      soytari: 'Soytarı sala atıldı ve sırıtarak \'Ben zaten yüzmeye geldim\' dedi. Kazanan o.',
    },
  },

  // ------------------------------------------------------------------
  kamp: {
    rooms: ['Kamp ateşi', 'Göl iskelesi', 'Yemekhane', 'Malzeme çadırı', 'Gözetleme kulesi', 'Ormandaki patika', 'Tuvalet kulübesi', 'Kano barınağı'],
    items: ['el feneri', 'yarım marshmallow', 'izci rozeti', 'pusula', 'ıslak uyku tulumu', 'kamp lideri düdüğü'],
    wander: [
      'Çadırın fermuarı kendi kendine açıldı. Dışarı bakmaya karar verdin.',
      'Tuvalete gitmen lazım. Kulübe 300 metre ötede. Ormanın içinden.',
      'Göl tarafından şarkı sesi geliyor. Kamp şarkısı ama tersten.',
      'Kamp ateşi gece yarısı tekrar yandı. Kimse odun atmamıştı.',
    ],
    firstNight: [
      'Kamptaki ilk gece kimse kaybolmadı. Ama bütün çadırların etrafında koklama izleri var.',
      'İlk gece sakin geçti. Sadece biri bütün marshmallow\'ları yemiş ve çubukları düzgünce dizmiş.',
    ],
    victim: [
      '{name:in} çadırı boş! İçinde sadece yarım marshmallow ve bir yaprak var.',
      '{name} gece tuvalet kulübesine gitti. Kulübe hâlâ orada, {name} değil.',
      '{name} kayıp! Göl iskelesinde ıslak bir izci şapkası bulundu.',
      '{name} sabah içtimaya gelmedi. Uyku tulumu ağaca asılı halde bulundu.',
      '{name} ortadan kayboldu. Gözetleme kulesinden bakan herkes "biri el sallıyor" diyor.',
    ],
    wounded: [
      '{name} gece ormanda bir şeyle karşılaştı! Kaçtı ama dizleri sıyrık içinde 🩹.',
      '{name} sabah ağacın tepesinde bulundu. Nasıl çıktığını hatırlamıyor. Yaralı 🩹.',
      '{name:in} çadırı yırtılmış, kendisi uyku tulumuna gömülmüş. Yaralı 🩹.',
    ],
    saved: [
      'Gece bir çığlık! Ama Doktor ilk yardım çantasıyla koştu ve saldırganı el feneriyle kör etti.',
      'Biri saldırıya uğradı ama Doktor araya girdi. Kurban şimdi yara bantlarıyla bir mumya gibi.',
      'Ormanda bir hırıltı… sonra Doktor\'un düdüğü. Kimse ölmedi, ama herkes uyandı.',
    ],
    healed: ['{name:in} yarası iyileşti. Kamp hemşiresinin sihirli kremi yine işe yaradı.'],
    quiet: [
      'Sakin bir gece geçti. Sadece cırcır böcekleri ve uzaktan bir uluma.',
      'Kimse kaybolmadı. Ama kano barınağındaki bütün kanolar ters çevrilmiş.',
      'Sessiz bir gece. Sadece biri uykusunda izci andını okudu.',
    ],
    morning: [
      'Göl sabah çok durgundu. Fazla durgundu. Bir de ortasında bir baloncuk vardı.',
      'Kamp liderinin megafonu ağaca asılmış, kendi kendine "Günaydın kampçılar!" diyor.',
      'Bütün el fenerlerinin pilleri bitmiş. Hepsi bir gecede.',
      'Yemekhanede kahvaltı hazır. Kimse hazırlamadı.',
      'Gözetleme kulesinin merdiveninde yeni çentikler var. Her gece bir tane artıyor.',
      'Ormandan bir sincap geldi ve herkese tek tek baktı. Sonra birine uzun uzun baktı.',
      'Kamp ateşinin küllerinde bir harita çizili. Haritada kampın ortasında bir X var.',
      'İzci bayrağı gece ters çevrilmiş.',
    ],
    silence: [
      '{name} bugün susturuldu! Ağzına dev bir marshmallow tıkanmış.' + SILENCE_SUFFIX,
      '{name} sesini kamp şarkısında kaybetmiş. Sadece ıslık çalabiliyor.' + SILENCE_SUFFIX,
    ],
    winners: {
      iyi: 'Hainler yakalandı, kamp lideri de malzeme çadırında uyuyor bulundu. Herkese rozet!',
      casus: 'Kamp artık gizli örgütün eğitim üssü. İzci andı da değiştirildi.',
      canavar: 'Kamp sezonu bitti. Kampta sadece kamp ateşinin başında marshmallow kızartan bir canavar kaldı.',
      soytari: 'Soytarı kamptan atıldı ve kamp ateşinin etrafında zafer şarkısı söyledi. Bu yıl rozet onun.',
    },
  },

  // ------------------------------------------------------------------
  okul: {
    rooms: ['Fen laboratuvarı', 'Müdür odası', 'Spor salonu', 'Kantin', 'Kütüphane', 'Bodrum kazan dairesi', 'Öğretmenler odası', 'Okul bahçesi'],
    items: ['kırık tebeşir', 'bozuk karne', 'kayıp ödev', 'ıslak sünger', 'tek eldiven', 'çürük elma'],
    wander: [
      'Okul zili gece yarısı çaldı. Ders başlıyor mu, sınıfa mı gitmeli?',
      'Koridorda eski bir sınıf listesi okunuyor. Senin adın da var.',
      'Kantinden kızarmış ekmek kokusu geliyor. Kantin 1998\'de kapanmıştı.',
      'Tahtada "Ödevini yapmadın" yazıyor. Yazı hâlâ ıslak.',
    ],
    firstNight: [
      'Okulda ilk gece kimse kaybolmadı. Ama bütün sıraların altında aynı ıslak ayak izi var.',
      'İlk gece sakin geçti. Sadece zil üç kez çaldı ve kimse açıklama yapmadı.',
    ],
    victim: [
      '{name} gece yoklamada yoktu. Sırasında sadece bir kalem kaldı ve kalem hâlâ yazıyor.',
      '{name} laboratuvara girdi ve çıkmadı. Kapıda "Sessizlik! Sınav var." yazıyor.',
      '{name} kayıp! Karnesinde tek bir not var: "Devamsız."',
      '{name} sabah içtimaya çıkmadı. Dolabında sadece bir sandviç ve bir veda mektubu var, ikisi de bayat.',
      '{name} müdür odasına çağrıldı. Müdür odası kilitliydi, müdür 2003\'te emekli olmuştu.',
    ],
    wounded: [
      '{name} gece koridorda bir şeyle karşılaştı! Kaçtı ama kolunda silgi yanığı gibi bir iz var 🩹.',
      '{name} sabah spor salonunda voleybol filesine dolanmış halde bulundu. Yaralı 🩹.',
      '{name:in} önlüğü yırtılmış, kendisi kantin tezgâhının altında. Yaralı 🩹.',
    ],
    saved: [
      'Gece bir çığlık! Doktor revirden fırladı, saldırganı ıslak süngerle kovaladı. Kurban gayet iyi.',
      'Biri saldırıya uğradı ama Doktor "Revire gel, yaranı saralım!" diye bağırarak araya girdi.',
      'Koridorda bir boğuşma, sonra "Zil çaldı, herkes sıraya!" sesi. Kimse ölmedi.',
    ],
    healed: ['{name:in} yarası iyileşti. Revirdeki o meşhur kırmızı ilaç yine mucize yarattı.'],
    quiet: [
      'Sakin bir gece geçti. Sadece biri sınıfta uykusunda yoklama verdi.',
      'Kimse kaybolmadı. Ama tahtadaki ödev bir gün ileriye atılmış.',
      'Sessiz bir gece. Kantin dolabındaki tost makinesi kendi kendine çalıştı.',
    ],
    morning: [
      'Müdürün koltuğu gece boyunca döndü. Biri oturuyormuş gibi gıcırdadı.',
      'Bütün sıraların üzerine "Ben buradaydım" yazılmış. Yazılar farklı el yazısıyla.',
      'Okul zili sabah kendi kendine "Günaydın" dedi. Zil konuşmaz.',
      'Sınıf defterindeki devamsızlık sayısı bir artmış. Ama kimse eksik değil.',
      'Spor salonunda basketbol topu hâlâ sekiyor. Kimse oynamıyor.',
      'Bahçedeki çınar ağacında sabah okul çantaları asılı bulundu.',
      'Fen laboratuvarında bir şişe kendi kendine "ben içilmem" yazmış.',
      'Tahtanın köşesinde küçük bir çarpı işareti var. Altında bir isim silinmiş.',
    ],
    silence: [
      '{name} bugün susturuldu! Ağzına koca bir çiğnenmiş sakız yapışmış.' + SILENCE_SUFFIX,
      '{name:in} dudaklarına tebeşirle fermuar çizilmiş.' + SILENCE_SUFFIX,
    ],
    winners: {
      iyi: 'Hainler müdürün odasına gönderildi. Okul zili bu kez normal çaldı, herkes eve gitti.',
      casus: 'Okul artık gizli örgütün kampüsü. Zil çalar ama kimse ders yapmaz.',
      canavar: 'Karne günü geldi. Okulda sadece tok bir canavar ve bomboş bir kantin kaldı.',
      soytari: 'Soytarı atıldı ve sınıf alkış tuttu. Müdür bile güldü. Sınıfın en komiği kazandı.',
    },
  },

  // ------------------------------------------------------------------
  lunapark: {
    rooms: ['Dönme dolap', 'Korku tüneli', 'Çarpışan araba pisti', 'Atlıkarınca', 'Biletçi kulübesi', 'Ayna salonu', 'Pamuk şeker tezgâhı', 'Palyaço çadırı'],
    items: ['paslı bilet', 'pamuk şeker', 'palyaço burnu', 'kırık balon', 'ayna parçası', 'şişme çekiç'],
    wander: [
      'Atlıkarınca gece yarısı kendi kendine dönmeye başladı. Bineyim mi?',
      'Hoparlörden "Hoş geldiniz!" diye bir ses yankılanıyor. Park yıllardır kapalı.',
      'Pamuk şeker makinesinden hâlâ şeker çıkıyor. Kim yapıyor?',
      'Ayna salonunda yansımanın bir an geç kıpırdadığını fark ettin.',
    ],
    firstNight: [
      'Lunaparkta ilk gece kimse kaybolmadı. Ama bütün atlar atlıkarıncada yön değiştirmiş.',
      'İlk gece sakin geçti. Sadece dönme dolap iki tur attı ve kahkaha sesi geldi.',
    ],
    victim: [
      '{name} korku tüneline girdi ve çıkmadı. Tünelde hâlâ bir çığlık yankılanıyor, ama sanki eğleniyormuş gibi.',
      '{name} kayıp! Dönme dolabın en üst kabininde sadece bir pamuk şeker kaldı.',
      '{name} sabah çarpışan arabalardan birinin içinde bulunamadı. Araba boş ama direksiyon hâlâ sıcak.',
      '{name} biletçi kulübesinde son görüldü. Kulübede tek bir bilet kalmış: "Tek yön."',
      '{name} ortadan kayboldu. Ayna salonunda artık bir yansıma fazla.',
    ],
    wounded: [
      '{name} gece palyaço çadırında bir şeyle boğuştu! Kaçtı ama yüzünde garip bir boya izi var 🩹.',
      '{name} sabah atlıkarıncada bir atın üstünde baygın bulundu. Yaralı 🩹.',
      '{name:in} montu yırtılmış, kendisi şişme kaleye saklanmış. Yaralı 🩹.',
    ],
    saved: [
      'Gece bir çığlık! Doktor şişme çekiçle saldırganı kovaladı. Kurban pamuk şekerle teselli ediliyor.',
      'Biri saldırıya uğradı ama Doktor "Bu bilet geçersiz!" diye bağırıp araya girdi.',
      'Korku tünelinde bir hırıltı, ardından Doktor\'un düdüğü. Kimse ölmedi, herkes tamamen uyandı.',
    ],
    healed: ['{name:in} yarası iyileşti. Biletçinin sakladığı sihirli elma şekeri işe yaradı.'],
    quiet: [
      'Sakin bir gece geçti. Sadece uzaktan organ müziği ve bir hıçkırık duyuldu.',
      'Kimse kaybolmadı. Ama bütün balonlar bir gecede küçülmüş.',
      'Sessiz bir gece. Atlıkarınca bir tur attı, bir tur durdu, sonra yine attı.',
    ],
    morning: [
      'Dönme dolabın yanında dev bir ayak izi var. Sonra bir palyaço ayakkabısı olduğu anlaşıldı. Yine de ürkütücü.',
      'Pamuk şeker tezgâhının arkasında kimse yok ama tezgâh "Açık" yazıyor.',
      'Hoparlörden anons: "Eğlence bitti. Ya da başlıyor. Karar veremedik."',
      'Aynaların hepsi gece sisle kaplanmış. Birinde "yardım" yazıyor.',
      'Atlıkarıncanın müzik kutusu aynı melodiyi çalıyor. Melodi sürekli yarım kalıyor.',
      'Çarpışan arabalardan biri tek başına pistte yavaşça dönüyor.',
      'Biri bütün balonları bağlamış. Hepsi bir yöne bakıyor: bir kişiye.',
      'Palyaço çadırının önünde dev bir ayakkabı izi ve şeker kâğıtları var.',
    ],
    silence: [
      '{name} bugün susturuldu! Ağzına koca bir pamuk şeker tıkanmış.' + SILENCE_SUFFIX,
      '{name:in} ağzına şişme bir balon bağlanmış, konuşamıyor.' + SILENCE_SUFFIX,
    ],
    winners: {
      iyi: 'Hainler korku tünelinden kovuldu. Lunapark yeniden açıldı, bilet bedava!',
      casus: 'Lunapark gizli örgütün eğlence merkezi oldu. Giriş ücretli, çıkış yok.',
      canavar: 'Işıklar söndü, müzik kesildi. Lunaparkta sadece pamuk şekerli bir canavar kaldı.',
      soytari: 'Soytarı atıldı ve alkışlarla sahneden indi. Bu lunaparkın tek gerçek palyaçosu oydu.',
    },
  },

  // ------------------------------------------------------------------
  uzay: {
    rooms: ['Kontrol odası', 'Kargo bölümü', 'Hava kilidi', 'Yaşam modülü', 'Laboratuvar modülü', 'Yemek bölümü', 'Güneş paneli koridoru', 'Kapsül odası'],
    items: ['kırık kask', 'oksijen tüpü', 'tek eldiven', 'kayıp tornavida', 'sebze tüpü', 'bozuk telsiz'],
    wander: [
      'Yerçekimi bir an bozuldu, bir süre tavandan baktın. Sonra yürüyüşe çıktın.',
      'İstasyon bilgisayarı gece yarısı "Ben iyiyim." diye bip bip öttü. Kimse sormamıştı.',
      'Yemek bölümünden tuhaf bir kokuyor. Dondurulmuş makarna kendini ısıtıyor.',
      'Oksijen göstergesi yanıp sönüyor. Merak ettin, bakmaya gittin.',
    ],
    firstNight: [
      'İstasyonda ilk gece kimse kaybolmadı. Ama kargo bölümündeki bütün kutular yer değiştirmiş.',
      'İlk gece sakin geçti. Bilgisayar sadece "Mürettebat sayısı: ?" diye mırıldandı.',
    ],
    victim: [
      '{name} hava kilidine gitti ve geri dönmedi. Kilit hâlâ açık, ışığı yeşil.',
      '{name} kayıp! Kapsülünde sadece boş bir uyku tulumu ve bir sebze tüpü var.',
      '{name} gece vardiyasında son görüldü. Telsizinden bir fısıltı geliyor: "Dışarısı çok güzel."',
      '{name} ortadan kayboldu. Kamera kayıtları sadece bir gölgeyi ve yüzen bir kaskı gösteriyor.',
      '{name} sabah kontrol odasına gelmedi. Koltuğunda sadece bir bip sesi ve bozuk bir telsiz kaldı.',
    ],
    wounded: [
      '{name} gece güneş paneli koridorunda bir şeyle karşılaştı! Kaçtı ama kaskı çatlak ve kendisi yaralı 🩹.',
      '{name} sabah yaşam modülünde baygın bulundu. Kolunda tuhaf bir ısırık izi var 🩹.',
      '{name:in} uzay giysisi yırtılmış, kendisi şokta. Yaralı 🩹.',
    ],
    saved: [
      'Gece bir alarm! Doktor tıbbi kitiyle fırladı ve saldırganı oksijen tüpüyle kovaladı. Kurban gayet iyi.',
      'Biri saldırıya uğradı ama Doktor "Bu bir tahliye değil, sadece bir pansuman!" diye bağırarak yetişti.',
      'Hava kilidinde boğuşma, sonra Doktor\'un "Hepiniz dışarı, hasta içeri!" sesi. Kimse ölmedi.',
    ],
    healed: ['{name:in} yarası iyileşti. İstasyonun tıbbi robotu yine harika iş çıkardı.'],
    quiet: [
      'Sakin bir gece geçti. Sadece istasyon bir kez "Ben iyiyim." dedi ve sustu.',
      'Kimse kaybolmadı. Ama yemek bölümündeki bütün sebze tüpleri bir gecede boşalmış.',
      'Sessiz bir gece. Dışarıda bir yıldız göz kırptı. Ya da göz kırpan bir şeydi.',
    ],
    morning: [
      'Kontrol panelinde bir ışık sürekli "Dışarıdan biri var" yanıp sönüyor. Sonra söndü. Sonra yine yandı.',
      'Bilgisayar sabah anonsu yaptı: "Mürettebat tam. Ya da değil. Sayamıyorum."',
      'Güneş paneli koridorunda ayak izleri var. Yerçekimi yok. İzler tavanda.',
      'Telsizden sabaha kadar mors alfabesiyle "SOS" ya da "YEMEK" geldi. Anlaşılmadı.',
      'Laboratuvardaki bitki gece boyunca büyümüş ve kapıya doğru uzanıyor.',
      'Yemek bölümünün buzdolabında bir not var: "Dolabı açmayın. Bu bir uyarı."',
      'Kapsül odasının camında nefes buğusu var. İçeriden.',
      'Yörüngede bir gece daha geçti. Dünya mavi, siz ise kaygılı.',
    ],
    silence: [
      '{name} bugün susturuldu! Kaskı ağzına kadar kapanmış, çıkmıyor.' + SILENCE_SUFFIX,
      '{name:in} telsizi bozuldu, sesi çıkmıyor. Sadece "bzzt" duyuluyor.' + SILENCE_SUFFIX,
    ],
    winners: {
      iyi: 'Hainler hava kilidinden dışarı bakmaya gönderildi. İstasyon sağ salim Dünya\'ya döndü.',
      casus: 'İstasyonun rotası gizlice değişti. Yeni hedef: gizli örgütün Ay üssü.',
      canavar: 'İstasyonun ışıkları teker teker söndü. Geriye sadece bip sesi ve tok bir canavar kaldı.',
      soytari: 'Soytarı atıldı ve hava kilidinden el sallayarak ayrıldı. Yerçekimsiz ortamda en komik çıkış.',
    },
  },

  // ------------------------------------------------------------------
  muze: {
    rooms: ['Mısır salonu', 'Heykel galerisi', 'Mumya odası', 'Antik çağlar bölümü', 'Müze kafeteryası', 'Depo', 'Giriş holü', 'Hediyelik eşya dükkânı'],
    items: ['mumya bandı', 'kırık vazo', 'antik para', 'eski harita', 'müze bileti', 'taş tablet'],
    wander: [
      'Müzenin bütün ışıkları gece yarısı bir kez titredi. Heykeller sanki yer değiştirmiş.',
      'Mumya odasından bir öksürük sesi geliyor. Mumyalar öksürmez.',
      'Kafeteryadaki makine "Çay hazır" diye bip bip öttü. Makine bozuktu.',
      'Tablolardaki gözler seni takip ediyor. Hem de gerçekten.',
    ],
    firstNight: [
      'Müzede ilk gece kimse kaybolmadı. Ama heykel galerisindeki heykellerin hepsi aynı yöne bakıyor.',
      'İlk gece sakin geçti. Sadece mumya bir an gözlerini kırptı. Kimse emin değil.',
    ],
    victim: [
      '{name} gece mumya odasına girdi ve çıkmadı. Odada artık bir mumya fazla.',
      '{name} kayıp! Heykel galerisinde sadece bir ayakkabı ve yerinden oynamış bir heykel var.',
      '{name} sabah giriş holüne inmedi. Camlı vitrinde "Antik Yeni Eser" yazan bir etiket var.',
      '{name} ortadan kayboldu. Hediyelik eşya dükkânında bir çerçeve içinde gülümsüyor.',
      '{name} depoya gitti ve dönmedi. Depodan hâlâ bir ses geliyor: "Kolonya kalmadı."',
    ],
    wounded: [
      '{name} gece antik çağlar bölümünde bir şeyle karşılaştı! Kaçtı ama kolunda eski bir çizik var 🩹.',
      '{name} sabah müze kafeteryasında bir masanın altında bulundu. Yaralı 🩹.',
      '{name:in} ceketi yırtılmış, kendisi büyük bir vazonun içinde saklanmış. Yaralı 🩹.',
    ],
    saved: [
      'Gece bir çığlık! Doktor yedek bir mumya bandıyla saldırganı sardı. Kurban gayet iyi.',
      'Biri saldırıya uğradı ama Doktor "Dokunmayın, eser sayılır!" diye bağırarak araya girdi.',
      'Heykel galerisinde bir boğuşma, sonra Doktor\'un "Müze içinde koşmak yasak!" sesi. Kimse ölmedi.',
    ],
    healed: ['{name:in} yarası iyileşti. Müzenin antik merhemi yine işe yaradı.'],
    quiet: [
      'Sakin bir gece geçti. Sadece biri vitrinde "pardon" dedi.',
      'Kimse kaybolmadı. Ama hediyelik eşya dükkânındaki bütün tabletler yer değiştirmiş.',
      'Sessiz bir gece. Güvenlik kamerası sadece bir yarasayı ve çok sessiz bir mumyayı kaydetti.',
    ],
    morning: [
      'Heykel galerisindeki bütün heykeller bir gecede biraz daha yaklaşmış. Kimse hareket ettiğini kabul etmiyor.',
      'Mısır salonundaki papirüs gece yeniden yazılmış. Yeni cümle: "Dikkat et, arkanda."',
      'Müze rehberi "Bu eser sabahları ağlar." diyor. Kimse sormamıştı.',
      'Giriş holündeki dev saat 25 kez çaldı. Müze bunu bile başaramaz.',
      'Mumya odasının camında içeriden "Yemek var mı?" yazılmış.',
      'Tablolardan birinde bir kişi eksik. Çerçeve boş, ama etiketi hâlâ duruyor.',
      'Hediyelik eşya dükkânında biri her şeyi "Satılık Değil" diye yeniden etiketlemiş.',
      'Müze kafeteryasında kahve makinesi tek başına çalışıyor ve herkese bir fincan kahve hazırlamış.',
    ],
    silence: [
      '{name} bugün susturuldu! Ağzına bir mumya bandı sarılmış.' + SILENCE_SUFFIX,
      '{name:in} üstüne "Sessiz olun" tabelası asılmış, kimse ona yaklaşamıyor.' + SILENCE_SUFFIX,
    ],
    winners: {
      iyi: 'Hainler vitrine konuldu. Müze yeniden açıldı, bilet yarı fiyat!',
      casus: 'Müze artık gizli örgütün arşivi. Bütün tarih yeniden yazılacak.',
      canavar: 'Müzeye sabah ziyaretçiler geldi ve yeni bir eser gördü: "Tok Canavar, MÖ ?".',
      soytari: 'Soytarı atıldı ve alkışlarla vitrine kaldırıldı. Müzenin en gülünç eseri oldu.',
    },
  },
};

// ---------------- Herkes için ortak metinler ----------------

export const CHALLENGES = [
  'Bu turda herkes fısıldayarak konuşmalı. Bağıran 10 saniye susar.',
  'Cümlesine "Bence" diye başlamayan, 10 saniye susar.',
  'Bu tur herkes konuşurken birine "sevgili dostum" diye hitap etmeli.',
  'Suçlama yapan kişi, suçlamayı bir şiir gibi okumak zorunda.',
  'Bu turda kimse "ben" kelimesini kullanamaz. Kullanan elini kaldırır.',
  'Sırayla herkes dün gece nerede olduğunu tek cümleyle anlatsın. En saçma hikâye kazanır (hiçbir şey kazanmaz).',
  'En sessiz kişiye herkes birer soru sormak zorunda.',
  'Bu tur herkes yanındakinin adına konuşabilir. Kaos serbest.',
  'Konuşan kişi göz temasını kesmemeli. İlk göz kaçıran şüphelidir (resmi olmayan kural).',
  'Bu turda "şüpheli" kelimesi yasak. Ağzından kaçıran "Ben bir patatesim" der.',
  'Herkes masadan birini seçip "Kesinlikle masum" ilan etmeli. Sonra nedenini uydursun.',
  'Bu turda sorular sadece evet/hayır ile cevaplanabilir.',
  'Herkes ipucunu bir hava durumu sunucusu gibi anlatmalı.',
  'Bu turda herkes bir dedektif aksanıyla konuşsun. "Hmm, ilginç…" demek zorunlu.',
  'Sırayla herkes sağındaki kişiyi 3 kelimeyle savunsun.',
  'Bu turda biri konuşurken araya giren, bir sonraki cümlesini şarkıyla söyler.',
  'Herkes masadaki en şüpheli kişiyi işaret parmağıyla göstersin. 3… 2… 1… ŞİMDİ!',
  'Bu tur yalan söyleyenler (söylüyorsa) kaşını kaldırmak zorunda. Kimse kontrol edemez tabii.',
  'En çok konuşan kişi bu turun sonuna kadar sadece mimiklerle anlaşabilir.',
  'Bu turda herkes kendi masumiyetini tek bir cümleyle kanıtlasın. Jüri: masadakiler.',
  'Herkes sırayla "Dün gece şu sesi duydum:" deyip bir ses taklidi yapsın.',
  'Bu turda kimse kollarını kavuşturamaz. Kavuşturan şüpheli sayılır (gayriresmî).',
  'Masada saat yönünde herkes bir öncekinin söylediğini tek kelimeyle özetlesin.',
  'Bu tur herkes cümlesini soru ile bitirmeli, değil mi?',
  'İki kişi seçin: 30 saniyelik karşılıklı sorgu yapsınlar. Diğerleri sessiz izler.',
  'Herkes sırayla "En çok kimden korkuyorum?" sorusunu cevaplasın. Gerekçe zorunlu.',
  'Bu tur herkes sağındaki kişinin hareketlerini taklit ederek konuşsun.',
  'Masadaki herkes gözlerini kapatıp 5 saniye sessiz kalsın. Sonra biri şüphelisini tek kelimeyle söylesin.',
  'Konuşan kişi bir elini kalbinin üstünde tutmak zorunda. Kimin eli indi, o şüpheli (gayriresmî).',
  'Bu turda kimse kimseye soru soramaz, sadece iddia eder. Soru soran bir yudum su içer.',
  'Herkes dün geceyi bir korku filmi anlatıcısı gibi anlatsın. Ses tonu ağır olsun.',
  'Bu tur herkes cümlelerinin sonuna "…ve bu çok şüpheli." eklemek zorunda.',
  'Masadan iki kişi seçin: biri diğerinin masumiyetini 15 saniyede savunsun.',
  'Bu tur herkes üç saniye boyunca en şüpheli kişiye dik dik bakacak. İlk gülen sorgulanır.',
  'Herkes sırayla masadaki bir kişi hakkında tek bir olumlu cümle söylesin. Sonra aynı kişi hakkında bir şüphe.',
  'Bu turda herkes bir hayvan gibi tek bir ses çıkarır, sonra normal konuşmaya devam eder.',
  'Herkes masadaki başka birinin ismini söylemeden onu tarif etsin; diğerleri bulsun.',
  'Bu turda bir kişi "bilirkişi" olur: diğerlerinin iddialarına sadece "doğru" ya da "uydurma" diyebilir.',
  'Herkes yalnızca kafa sallayarak ya da başını iki yana sallayarak cevap versin. Konuşan 10 saniye susar.',
  'Bu tur herkes en son dinlediği şarkıdan bir dize söyleyerek konuşmaya başlasın.',
];

/** Gece başlamadan önce yapılan küçük ritüeller */
export const RITUALS_NIGHT = [
  'Herkes telefonunu masaya yüzüstü koysun, avuçlarını masaya bastırıp 3 saniye bekleyin.',
  'Hep birlikte fısıltıyla "Gece çöktü" deyin, sonra gözlerinizi kapatın.',
  'Herkes masaya üç kez usulca vursun. Sonra herkes sessiz.',
  'Parmaklarınızla masada yağmur sesi çıkarın. 5 saniye sonra durun.',
  'Herkes bir kez derin nefes alsın, nefesini versin ve gözlerini kapatsın.',
  'Sırayla herkes yanındakine "iyi geceler" desin. Biri bunu yalan söylüyor.',
  'Işıkları kısın (ya da gözlerinizi kapatın) ve 5 saniye boyunca kimse konuşmasın.',
  'Herkes sağ elini kalbine koysun. Canavar bu sırada gizlice gülümsüyor olabilir.',
];

/** Oylamadan önce yapılan küçük ritüeller */
export const RITUALS_VOTE = [
  'Herkes en şüpheli bulduğu kişiyi parmağıyla göstersin. 3… 2… 1… ŞİMDİ! Sonra oy verin.',
  'Herkes bir saniye boyunca şüphelisine bakıp başını yavaşça sallasın. Sonra oylama.',
  'Herkes masaya yumruğunu koysun, sonra aynı anda açsın. Oylama başlıyor!',
  'Bir kişi "Oylama zamanı!" desin, diğerleri "Kimse masum değil!" diye karşılık versin.',
  'Herkes oy vermeden önce yanındakine bakıp şüpheli bir kaş kaldırsın.',
  'Hep birlikte üç kez masaya vurun: tık, tık, tık. Sonra karar verin.',
];

/** Gece rastgele olaylar */
export const EVENTS = {
  blackout: {
    emoji: '🔦',
    title: 'Elektrik kesildi!',
    text: 'Karanlıkta kimse bir şey göremedi. Bu sabah kimseye ipucu gelmeyecek ve Bekçi hiçbir şey fark etmeyecek.',
  },
  fullmoon: {
    emoji: '🌕',
    title: 'Dolunay',
    text: 'Gökyüzü apaçık. Bu gece Dedektifin büyüteci yanılmaz.',
  },
  storm: {
    emoji: '⛈️',
    title: 'Şiddetli fırtına',
    text: 'Kimse dışarı çıkamıyor. Bu gece hiçbir saldırı gerçekleşmeyecek.',
  },
  insomnia: {
    emoji: '☕',
    title: 'Uykusuzluk',
    text: 'Herkes bütün gece kahve içti. Yarınki tartışma bir dakika daha uzun sürecek.',
  },
} as const;


/** {A},{B},{C} = oyuncu adları, {yer} = senaryodan oda, {esya} = senaryodan eşya, {N} = sayı */
export const CLUE_PAIR = [
  '{A} ile {B} gece aynı anda {yer} civarında görüldü. Biri {esya} saklıyordu, diğeri gözcülük yapıyordu.',
  '{A} ile {B:in} üzerinden aynı tuhaf koku geliyordu. {yer} kokusu.',
  '{yer} önünde iki çift ıslak ayak izi vardı: biri {A:in}, biri {B:in} ayakkabısına uyuyor.',
  '{A} ve {B} gece yarısı fısıldaşırken duyuldu. Tek anlaşılan kelime: "plan".',
  '{esya} {yer:de} bulundu. Üzerinde {A} ve {B:in} parmak izleri var.',
  '{A}, {B:e} gece bir not uzattı. Not şimdi {yer:de}, yarısı yenmiş halde.',
];
export const CLUE_PAIR_MEANING = '{A} ve {B}: ikisinden en az biri karanlık tarafta.';

export const CLUE_TRIPLE = [
  '{yer:de} üç kişinin gölgesi görüldü: {A}, {B} ve {C:e} benziyordu. Biri bir şey saklıyordu.',
  '{esya} kayboldu. Son dokunanlar: {A}, {B} ve {C}.',
  'Gece {yer:den} gelen fısıltıda üç isim geçti: {A}, {B}, {C}.',
  '{A}, {B} ve {C:in} ayakkabılarında aynı çamur var. {yer} çamuru.',
];
export const CLUE_TRIPLE_MEANING = '{A}, {B} ve {C}: üçünden en az biri karanlık tarafta.';

export const CLUE_INNOCENT = [
  '{A} bütün gece {yer:de} uyuyakalmış. Tanığı da {esya}.',
  '{A:in} yatağının altında sadece bir kedi ve on yedi kurabiye kırıntısı bulundu.',
  '{A} gece boyunca hıçkırdı. Bu kadar gürültülü biri gizli iş çeviremez.',
  '{A} gece rüyasında annesiyle konuşuyordu. Çok tatlı. Çok masum.',
  '{A} gece {yer:de} {esya} arıyordu ve bulamadı. Masumca bir hayal kırıklığı.',
  '{A:in} gece ne yaptığını herkes biliyor: horladı. Çok. Kesintisiz.',
];
export const CLUE_INNOCENT_MEANING = '{A} masum taraftan.';

export const CLUE_INNOCENT_PAIR = [
  '{A} ve {B} gece {yer:de} birlikte kâğıt oynuyordu. En az biri hile yapmıyordu.',
  '{A} ile {B:den} biri bütün gece {esya} ile uğraştı. Hangisi olduğu belli değil.',
  '{A} veya {B}: ikisinden biri gece hiç yatağından kalkmadı.',
];
export const CLUE_INNOCENT_PAIR_MEANING = '{A} ve {B}: ikisinden en az biri masum.';

export const CLUE_AWAKE = [
  'Gece 3\'te {A:in} odasının ışığı yanıyordu. Neden uyumadı?',
  '{A} sabah gözleri kıpkırmızı uyandı. Bütün gece bir şeyle meşguldü.',
  '{A:in} ayakkabıları sabah {yer:de}ydi. Akşam odasındaydı.',
  '{A} gece {yer:den} geçerken görüldü. Elinde {esya} vardı.',
  '{A:in} yastığı sabah buz gibiydi. Hiç başını koymamış.',
];
export const CLUE_AWAKE_MEANING = '{A} dün gece uyumadı: gizli bir gücü var (iyi ya da kötü).';

export const CLUE_COUNT = [
  '{yer:de}ki eski bir notta yazıyor: "Aramızda hâlâ {N} hain var."',
  'Ayna buğulandı ve üzerinde bir sayı belirdi: {N}.',
  'Papağan bütün sabah aynı şeyi tekrarladı: "{N} kötü! {N} kötü!"',
  'Biri {yer} duvarına tırnakla {N} çizgi çizmiş.',
];
export const CLUE_COUNT_MEANING = 'Hayatta {N} karanlık taraf üyesi var (casus + canavar).';

export const SNIFF_RESULT = {
  strong: '{A} güçlü kokuyor: gizli bir gücü ya da gizli bir niyeti var.',
  plain: '{A} sade bir misafir gibi kokuyor. Lezzetli ama tehlikesiz.',
};
