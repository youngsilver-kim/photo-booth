const messages={
playHint:['캐릭터를 톡 누르거나 서로 가까이 끌어보세요','Tap a character or drag them together','المس إحدى الشخصيتين أو اسحبهما لتقتربا'],
hug:['안기','Hug','عناق'],kiss:['뽀뽀','Kiss','قبلة'],linkArms:['팔짱 끼기','Link arms','تشبيك الذراعين'],holdHands:['손잡기','Hold hands','إمساك الأيدي'],
poke:['볼 콕','Cheek poke','لمسة خدّ'],highFive:['하이파이브','High five','كفّ بكفّ'],lean:['기대기','Lean in','اتّكاء'],jump:['점프','Jump','قفز'],
poses:['둘이 함께','Pose together','حركات ثنائية'],
support:['개발자 후원하기','Support the developer','دعم المطوّر'],
supportFree:['후원은 선택이에요. 사진 촬영과 저장은 언제나 무료예요.','Tips are optional. Taking and saving photos is free.','الدعم اختياري. التصوير وحفظ الصور مجانيان.'],
supportScan:['PayPal 앱으로 QR을 스캔하거나 아래 버튼을 눌러 주세요.','Scan with the PayPal app or tap the button below.','امسح الرمز بتطبيق PayPal أو اضغط على الزر أدناه.'],
supportPaid:['송금 전 받는 사람과 금액을 확인해 주세요. 앱이 없으면 설치 화면이 열릴 수 있어요.','Check the recipient and amount before sending. You may be asked to install the app.','تحقّق من المستلم والمبلغ قبل الإرسال. قد يُطلب منك تثبيت التطبيق.'],
showQR:['QR 보기','Show QR','عرض الرمز'],
qrAlt:['개발자 후원용 PayPal QR 코드','PayPal QR code to support the developer','رمز PayPal لدعم المطوّر'],
paypal:['PayPal로 개발자 후원하기','Tip the developer via PayPal','دعم المطوّر عبر PayPal'],
openPayPal:['PayPal 앱에서 열기','Open in PayPal','فتح في تطبيق PayPal'],
me:['나','Me','أنا'],partner:['상대방','Partner','شريكي'],invite:['초대하기','Invite','دعوة'],together:['함께 촬영 중','Connected','متصلان'],enter:['부스 들어가기','Enter booth','دخول الكشك'],sound:['효과음','Sounds','الصوت'],exit:['나가기','Leave','خروج'],
newRoom:['새 부스 열기','New booth','كشك جديد'],exitText:['나가면 연결이 끊기고 저장하지 않은 사진이 사라져요.','Leaving disconnects you and clears unsaved photos.','عند الخروج سينقطع الاتصال وتُحذف الصور غير المحفوظة.'],
cancel:['취소','Cancel','إلغاء'],link:['초대 링크 복사','Copy invite link','نسخ رابط الدعوة'],copied:['초대 링크를 복사했어요','Invite link copied','تم نسخ رابط الدعوة'],
share:['이 링크를 한 사람에게만 보내고 이 창을 열어 두세요. 먼저 접속한 한 명과 연결돼요.','Share this link with just one person and keep this tab open. The first person to join will connect.','أرسل هذا الرابط لشخص واحد فقط واترك الصفحة مفتوحة. سيتم الاتصال بأول شخص ينضم.'],
waiting:['연결하는 중…','Connecting…','جارٍ الاتصال…'],connected:['둘이 연결됐어요!','You’re together!','أنتما معًا الآن!'],lost:['연결이 끊겼어요. 새 초대 링크로 다시 만나세요.','Disconnected. Start again with a new invite.','انقطع الاتصال. جرّبا رابط دعوة جديدًا.'],
fail:['연결할 수 없어요. 부스가 가득 찼거나 링크가 만료됐을 수 있어요. 다른 네트워크에서도 시도해 보세요.','Can’t connect. The room may be full or expired. Try a different network.','تعذّر الاتصال. قد يكون الكشك ممتلئًا أو الرابط منتهيًا. جرّب شبكة أخرى.'],
retry:['다시 시도','Retry','إعادة المحاولة'],close:['닫기','Close','إغلاق'],back:['이전','Back','رجوع'],touch:['화면을 터치해 주세요','Touch the screen to start','المس الشاشة للبدء'],
layout:['사진 배열을 골라 주세요','Choose a layout','اختارا تنسيق الصور'],vertical:['세로형','Vertical','عمودي'],horizontal:['가로형','Horizontal','أفقي'],square:['정사각형','Grid','مربّع'],
pay:['카드를 골라 결제해 주세요','Pick a card to pay','اختارا بطاقة للدفع'],fake:['먼저 낸 카드로 결제돼요. 실제로 청구되지 않아요.','First card wins. No real charge.','تُعتمد البطاقة الأولى. لن يتم خصم أي مبلغ حقيقي.'],
paid:['결제 완료','Payment complete','تم الدفع'],mine:['내 카드','My card','بطاقتي'],theirs:['상대방 카드','Partner’s card','بطاقة شريكي'],
cam:['카메라 켜기','Turn on camera','تشغيل الكاميرا'],demo:['캐릭터로 체험하기','Try with avatars','التجربة بشخصيات افتراضية'],prepare:['촬영 준비','Get ready','الاستعداد للتصوير'],
privacy:['카메라를 켜면 연결된 상대방에게 실시간 화면과 사진이 공유돼요. 마이크는 사용하지 않아요.','Turning on your camera shares live images and photos with your connected partner. No microphone.','عند تشغيل الكاميرا ستتم مشاركة المعاينة المباشرة والصور مع شريكك المتصل. لا نستخدم الميكروفون.'],
loading:['카메라와 인물 분리 모델 준비 중…','Preparing camera and cutout…','جارٍ تجهيز الكاميرا وعزل الخلفية…'],noCam:['카메라 권한과 사용 중인 앱을 확인해 주세요.','Check camera permissions and close other camera apps.','تحقق من إذن الكاميرا وأغلق التطبيقات التي تستخدمها.'],
noMask:['인물 분리를 사용할 수 없어요. 카메라 배경이 그대로 보여요.','Cutout unavailable. Your camera background will be visible.','تعذّر عزل الخلفية. ستظهر خلفيتك الأصلية.'],original:['원본 배경으로 계속','Use original background','المتابعة بالخلفية الأصلية'],
shoot:['촬영 시작','Start shoot','بدء التصوير'],timer:['한 컷마다 5초씩, 총 6장을 찍어요.','6 photos, 5 seconds per pose.','٦ صور، ٥ ثوانٍ لكل وضعية.'],ready:['상대방 준비 중…','Waiting for your partner…','بانتظار شريكك…'],solo:['혼자 촬영하기','Shoot solo','التصوير بمفردي'],switch:['카메라 끄기','Turn off camera','إيقاف الكاميرا'],sync:['사진을 맞추고 있어요…','Syncing photos…','جارٍ مزامنة الصور…'],
select:['네 장을 골라 주세요','Pick four photos','اختارا أربع صور'],order:['고른 순서대로 인화돼요.','Prints in the order you choose.','ستُطبع الصور حسب ترتيب اختياركما.'],retake:['다시 촬영','Retake','إعادة التصوير'],style:['꾸미기','Customize','تخصيص'],frame:['프레임','Frame','الإطار'],background:['배경','Background','الخلفية'],print:['인화하기','Print','طباعة'],printing:['사진이 나오는 중…','Printing…','جارٍ الطباعة…'],done:['우리의 네 컷','Our four cuts','صورنا الأربع'],download:['이미지 저장','Save image','حفظ الصورة'],again:['한 번 더','Go again','مرة أخرى'],
frames:[['화이트','블랙','벚꽃','데님','하트','필름'],['White','Black','Blush','Denim','Hearts','Film'],['أبيض','أسود','وردي','أزرق','قلوب','فيلم']],
bgs:[['화이트','피치','하늘','라일락','민트','그레이'],['White','Peach','Sky','Lilac','Mint','Gray'],['أبيض','خوخي','سماوي','بنفسجي','نعناعي','رمادي']],
keep:['촬영이 끝날 때까지 이 창을 열어 두세요.','Keep this tab open until the last shot.','اترك هذه الصفحة مفتوحة حتى آخر صورة.'],
aborted:['촬영이 중단됐어요. 카메라와 탭을 다시 확인해 주세요.','Shoot interrupted. Check the camera and keep the tab visible.','توقّف التصوير. تحقق من الكاميرا وأبقِ الصفحة ظاهرة.'],
reset:['저장하지 않은 사진은 두 화면에서 모두 사라져요.','Unsaved photos will be cleared on both devices.','سيتم حذف الصور غير المحفوظة من الجهازين.']
}
export const languages={ko:'한국어',en:'English',ar:'العربية'}
export let lang=localStorage.getItem('fcp-language')||(['ko','ar'].includes(navigator.language.slice(0,2))?navigator.language.slice(0,2):'en')
export function language(v){
 lang=v in languages?v:'ko';document.documentElement.lang=lang
 document.documentElement.dir=lang==='ar'?'rtl':'ltr'
 localStorage.setItem('fcp-language',lang)
}
language(lang)
export const t=k=>messages[k]?.[Object.keys(languages).indexOf(lang)]||k
