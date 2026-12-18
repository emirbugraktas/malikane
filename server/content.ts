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
];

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
  strong: '{A} güçlü kokuyor: gizli bir gücü var (Casus, Dedektif ya da Doktor).',
  plain: '{A} sade bir misafir gibi kokuyor. Lezzetli ama tehlikesiz.',
};
