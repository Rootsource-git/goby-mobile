"""Génère public/i18n/<langue>.json. Chaque clé : (fr, ar, en, es, nl). Lancer : python3 scripts/i18n.py"""
import json, os

T = {}
def put(key, fr, ar, en, es, nl):
    T[key] = dict(fr=fr, ar=ar, en=en, es=es, nl=nl)

put('shell.hello', 'Bonjour {{name}}', 'مرحبا {{name}}', 'Hello {{name}}', 'Hola {{name}}', 'Hallo {{name}}')
put('shell.profile', 'Mon profil', 'ملفي الشخصي', 'My profile', 'Mi perfil', 'Mijn profiel')
put('shell.nav', 'Navigation', 'التنقل', 'Navigation', 'Navegación', 'Navigatie')
put('lot.appartement', 'Appartement {{n}}', 'الشقة {{n}}', 'Apartment {{n}}', 'Piso {{n}}', 'Appartement {{n}}')
put('lot.parking', 'Parking {{n}}', 'موقف {{n}}', 'Parking {{n}}', 'Plaza {{n}}', 'Parking {{n}}')
put('lot.commerce', 'Commerce {{n}}', 'محل تجاري {{n}}', 'Shop {{n}}', 'Local {{n}}', 'Winkel {{n}}')
put('lot.cave', 'Cave {{n}}', 'قبو {{n}}', 'Cellar {{n}}', 'Trastero {{n}}', 'Kelder {{n}}')
put('tabs.account', 'Mon compte', 'حسابي', 'Account', 'Mi cuenta', 'Rekening')
put('tabs.expenses', 'Dépenses', 'المصاريف', 'Expenses', 'Gastos', 'Uitgaven')
put('tabs.news', 'Annonces', 'الإعلانات', 'News', 'Avisos', 'Berichten')
put('tabs.report', 'Signaler', 'إبلاغ', 'Report', 'Avisar', 'Melden')
put('tabs.numbers', 'Numéros', 'أرقام', 'Numbers', 'Teléfonos', 'Nummers')
put('common.loadError', 'Impossible de charger. Vérifiez votre connexion.', 'تعذّر التحميل. تحقّق من اتصالك.', 'Could not load. Check your connection.', 'No se pudo cargar. Compruebe su conexión.', 'Laden mislukt. Controleer uw verbinding.')
put('common.retry', 'Réessayer', 'إعادة المحاولة', 'Try again', 'Reintentar', 'Opnieuw')
put('common.copyFailed', 'Copie impossible : notez-le à la main', 'تعذّر النسخ: دوّنه يدويًا', 'Could not copy: please write it down', 'No se pudo copiar: anótelo', 'Kopiëren mislukt: noteer het zelf')
put('common.optional', 'facultatif', 'اختياري', 'optional', 'opcional', 'optioneel')
put('common.back', 'Retour', 'رجوع', 'Back', 'Volver', 'Terug')

put('account.balance', 'Mon solde', 'رصيدي', 'My balance', 'Mi saldo', 'Mijn saldo')
put('account.status.ok', 'À jour', 'محيَّن', 'Up to date', 'Al día', 'In orde')
put('account.status.due', 'À payer', 'للأداء', 'To pay', 'Por pagar', 'Te betalen')
put('account.status.late', 'En retard', 'متأخر', 'Overdue', 'Atrasado', 'Achterstallig')
put('account.dueOn', 'Échéance le {{date}}', 'آخر أجل {{date}}', 'Due {{date}}', 'Vence el {{date}}', 'Te betalen op {{date}}')
put('account.lateSince', 'En retard depuis le {{date}}', 'متأخر منذ {{date}}', 'Overdue since {{date}}', 'Atrasado desde el {{date}}', 'Achterstallig sinds {{date}}')
put('account.periods', '{{n}} appels de fonds à régler', '{{n}} طلبات أداء غير مؤدّاة', '{{n}} charge calls to settle', '{{n}} cuotas pendientes', '{{n}} oproepen te betalen')
put('account.paidIn', 'Payé en {{year}}', 'المؤدّى في {{year}}', 'Paid in {{year}}', 'Pagado en {{year}}', 'Betaald in {{year}}')
put('account.gaugeA11y', '{{paid}} payés sur {{called}} appelés en {{year}}', 'تم أداء {{paid}} من أصل {{called}} في {{year}}', '{{paid}} paid out of {{called}} called in {{year}}', '{{paid}} pagados de {{called}} en {{year}}', '{{paid}} betaald van {{called}} in {{year}}')
put('account.howToPay', 'Comment payer', 'طريقة الأداء', 'How to pay', 'Cómo pagar', 'Hoe betalen')
put('account.period', 'Charges de {{month}}', 'تكاليف {{month}}', 'Charges for {{month}}', 'Gastos de {{month}}', 'Kosten van {{month}}')
put('account.reference', 'Référence', 'المرجع', 'Reference', 'Referencia', 'Referentie')
put('account.rib', 'RIB', 'رقم الحساب البنكي', 'Bank account', 'Cuenta (RIB)', 'Rekening (RIB)')
put('account.beneficiary', 'Bénéficiaire', 'المستفيد', 'Beneficiary', 'Beneficiario', 'Begunstigde')
put('account.refHint', 'Indiquez la référence dans le motif du virement : votre paiement sera reconnu automatiquement.', 'اكتب المرجع في سبب التحويل: سيتم التعرّف على أدائك تلقائيًا.', 'Put the reference in the transfer description: your payment will be recognised automatically.', 'Indique la referencia en el concepto de la transferencia: su pago se reconocerá automáticamente.', 'Vermeld de referentie in de omschrijving: uw betaling wordt automatisch herkend.')
put('account.refCopied', 'Référence copiée', 'تم نسخ المرجع', 'Reference copied', 'Referencia copiada', 'Referentie gekopieerd')
put('account.ribCopied', 'RIB copié', 'تم نسخ رقم الحساب', 'Account number copied', 'Cuenta copiada', 'Rekeningnummer gekopieerd')
put('account.allPaid', 'Vous êtes à jour', 'حسابك محيَّن', 'You are up to date', 'Está al día', 'U bent in orde')
put('account.allPaidHint', 'Aucun montant à régler pour le moment.', 'لا يوجد أي مبلغ للأداء حاليًا.', 'Nothing to pay for now.', 'Nada que pagar por ahora.', 'Er is momenteel niets te betalen.')
put('account.history', 'Mes appels de fonds', 'طلبات الأداء الخاصة بي', 'My charge calls', 'Mis cuotas', 'Mijn oproepen')
put('account.line.paid', 'Payé', 'مؤدّى', 'Paid', 'Pagado', 'Betaald')
put('account.line.partial', 'Reste {{due}}', 'المتبقي {{due}}', '{{due}} left', 'Quedan {{due}}', 'Nog {{due}}')
put('account.line.late', 'En retard depuis le {{date}}', 'متأخر منذ {{date}}', 'Overdue since {{date}}', 'Atrasado desde el {{date}}', 'Achterstallig sinds {{date}}')
put('account.line.dueOn', 'À payer avant le {{date}}', 'للأداء قبل {{date}}', 'Due by {{date}}', 'A pagar antes del {{date}}', 'Te betalen vóór {{date}}')
put('account.noCalls', 'Aucun appel de fonds pour le moment.', 'لا يوجد أي طلب أداء حاليًا.', 'No charge calls yet.', 'Todavía no hay cuotas.', 'Nog geen oproepen.')

put('expenses.title', "Dépenses de l'immeuble", 'مصاريف العمارة', 'Building expenses', 'Gastos del edificio', 'Uitgaven van het gebouw')
put('expenses.last12', '12 derniers mois', 'آخر 12 شهرًا', 'Last 12 months', 'Últimos 12 meses', 'Laatste 12 maanden')
put('expenses.count', '{{n}} dépenses', '{{n}} مصروف', '{{n}} expenses', '{{n}} gastos', '{{n}} uitgaven')
put('expenses.intro', 'Chaque dépense payée par le syndic, avec sa facture quand elle est disponible.', 'كل مصروف أدّاه السنديك، مع فاتورته عند توفرها.', 'Every expense paid by the manager, with its invoice when available.', 'Cada gasto pagado por el administrador, con su factura cuando está disponible.', 'Elke uitgave van de syndicus, met de factuur als die er is.')
put('expenses.invoice', 'Facture', 'الفاتورة', 'Invoice', 'Factura', 'Factuur')
put('expenses.invoiceError', "La facture n'a pas pu être ouverte", 'تعذّر فتح الفاتورة', 'The invoice could not be opened', 'No se pudo abrir la factura', 'De factuur kon niet worden geopend')
put('expenses.none', 'Aucune dépense publiée sur les 12 derniers mois.', 'لا توجد مصاريف منشورة خلال آخر 12 شهرًا.', 'No expenses published in the last 12 months.', 'No hay gastos publicados en los últimos 12 meses.', 'Geen uitgaven in de laatste 12 maanden.')

put('news.title', 'Annonces', 'الإعلانات', 'News', 'Avisos', 'Berichten')
put('news.unread', '{{n}} non lue(s)', '{{n}} غير مقروءة', '{{n}} unread', '{{n}} sin leer', '{{n}} ongelezen')
put('news.new', 'Nouveau', 'جديد', 'New', 'Nuevo', 'Nieuw')
put('news.machine', 'Traduit automatiquement', 'ترجمة آلية', 'Machine translated', 'Traducción automática', 'Automatisch vertaald')
put('news.none', 'Aucune annonce pour le moment.', 'لا توجد إعلانات حاليًا.', 'No news yet.', 'Todavía no hay avisos.', 'Nog geen berichten.')
for k, v in {
  'information': ('Information', 'معلومة', 'Information', 'Información', 'Informatie'),
  'travaux': ('Travaux', 'أشغال', 'Works', 'Obras', 'Werken'),
  'assemblee': ('Assemblée', 'الجمع العام', 'General meeting', 'Junta', 'Vergadering'),
  'securite': ('Sécurité', 'الأمن', 'Safety', 'Seguridad', 'Veiligheid'),
  'eau-electricite': ('Eau et électricité', 'الماء والكهرباء', 'Water & power', 'Agua y luz', 'Water en stroom'),
  'evenement': ('Événement', 'حدث', 'Event', 'Evento', 'Evenement'),
  'charges': ('Charges', 'التكاليف', 'Charges', 'Cuotas', 'Kosten'),
}.items(): put(f'news.cat.{k}', *v)

put('report.title', 'Signaler un souci', 'الإبلاغ عن مشكل', 'Report an issue', 'Avisar de un problema', 'Probleem melden')
put('report.what', 'Quel est le souci ?', 'ما هو المشكل؟', 'What is the issue?', '¿Cuál es el problema?', 'Wat is het probleem?')
put('report.describe', 'Où et quoi ?', 'أين وماذا؟', 'Where and what?', '¿Dónde y qué?', 'Waar en wat?')
put('report.common', 'Parties communes', 'الأجزاء المشتركة', 'Common areas', 'Zonas comunes', 'Gemeenschappelijk')
put('report.home', 'Mon logement', 'مسكني', 'My home', 'Mi vivienda', 'Mijn woning')
put('report.titleLabel', 'En quelques mots', 'في كلمات قليلة', 'In a few words', 'En pocas palabras', 'In een paar woorden')
put('report.titlePh', "Ex. : fuite d'eau au 2e étage", 'مثال: تسرّب ماء في الطابق الثاني', 'E.g. water leak on the 2nd floor', 'Ej.: fuga de agua en la 2.ª planta', 'Bv. waterlek op de 2e verdieping')
put('report.details', 'Détails', 'تفاصيل', 'Details', 'Detalles', 'Details')
put('report.detailsPh', 'Depuis quand, où exactement…', 'منذ متى، وأين بالضبط…', 'Since when, where exactly…', 'Desde cuándo, dónde exactamente…', 'Sinds wanneer, waar precies…')
put('report.send', 'Envoyer au syndic', 'إرسال إلى السنديك', 'Send to the manager', 'Enviar al administrador', 'Naar de syndicus sturen')
put('report.sending', 'Envoi…', 'جارٍ الإرسال…', 'Sending…', 'Enviando…', 'Verzenden…')
put('report.sendError', "L'envoi n'a pas abouti. Réessayez dans un instant.", 'لم يتم الإرسال. أعد المحاولة بعد قليل.', 'Sending failed. Please try again shortly.', 'No se pudo enviar. Inténtelo de nuevo en un momento.', 'Verzenden mislukt. Probeer het zo opnieuw.')
put('report.urgent', 'Une urgence ?', 'حالة مستعجلة؟', 'An emergency?', '¿Una urgencia?', 'Een noodgeval?')
put('report.urgentLink', 'Numéros utiles', 'أرقام مفيدة', 'Useful numbers', 'Teléfonos útiles', 'Nuttige nummers')
put('report.sentTitle', 'Signalement envoyé', 'تم إرسال البلاغ', 'Report sent', 'Aviso enviado', 'Melding verzonden')
put('report.sentText', 'Votre syndic a reçu le signalement {{number}}. Suivez son traitement ci-dessous.', 'توصّل السنديك بالبلاغ {{number}}. تابع معالجته أسفله.', 'Your manager received report {{number}}. Follow its progress below.', 'Su administrador ha recibido el aviso {{number}}. Siga su tramitación abajo.', 'Uw syndicus ontving melding {{number}}. Volg de opvolging hieronder.')
put('report.another', 'Signaler autre chose', 'الإبلاغ عن شيء آخر', 'Report something else', 'Avisar de otra cosa', 'Iets anders melden')
put('report.mine', 'Mes signalements', 'بلاغاتي', 'My reports', 'Mis avisos', 'Mijn meldingen')
put('report.noneYet', "Vous n'avez encore rien signalé.", 'لم تُبلّغ عن أي شيء بعد.', 'You have not reported anything yet.', 'Todavía no ha avisado de nada.', 'U hebt nog niets gemeld.')
for k, v in {
  'new': ('Envoyé', 'مُرسَل', 'Sent', 'Enviado', 'Verzonden'),
  'acknowledged': ('Pris en charge', 'قيد المعالجة', 'In progress', 'En curso', 'In behandeling'),
  'scheduled': ('Intervention prévue', 'تدخّل مبرمج', 'Visit scheduled', 'Intervención prevista', 'Ingepland'),
  'resolved': ('Résolu', 'تمت المعالجة', 'Resolved', 'Resuelto', 'Opgelost'),
  'closed': ('Clôturé', 'مغلق', 'Closed', 'Cerrado', 'Afgesloten'),
  'cancelled': ('Annulé', 'ملغى', 'Cancelled', 'Cancelado', 'Geannuleerd'),
}.items(): put(f'report.status.{k}', *v)
for k, v in {
  'plomberie': ('Fuite, plomberie', 'تسرّب، سباكة', 'Leak, plumbing', 'Fuga, fontanería', 'Lek, sanitair'),
  'electricite': ('Électricité, éclairage', 'كهرباء، إنارة', 'Electricity, lighting', 'Electricidad, luz', 'Elektriciteit, licht'),
  'ascenseur': ('Ascenseur', 'المصعد', 'Lift', 'Ascensor', 'Lift'),
  'parties-communes': ('Hall, portes, escaliers', 'البهو، الأبواب، الدرج', 'Hall, doors, stairs', 'Portal, puertas, escaleras', 'Hal, deuren, trappen'),
  'nettoyage': ('Propreté', 'النظافة', 'Cleaning', 'Limpieza', 'Netheid'),
  'securite': ('Sécurité', 'الأمن', 'Safety', 'Seguridad', 'Veiligheid'),
  'espaces-verts': ('Espaces verts', 'المساحات الخضراء', 'Gardens', 'Zonas verdes', 'Groen'),
  'nuisances': ('Bruit, nuisances', 'ضجيج، إزعاج', 'Noise, nuisance', 'Ruido, molestias', 'Lawaai, overlast'),
  'piscine': ('Piscine', 'المسبح', 'Pool', 'Piscina', 'Zwembad'),
  'autre': ('Autre', 'أخرى', 'Other', 'Otro', 'Andere'),
}.items(): put(f'report.cat.{k}', *v)
put('report.offTitle', 'Appelez votre syndic', 'اتصل بالسنديك', 'Call your manager', 'Llame a su administrador', 'Bel uw syndicus')
put('report.offText', "{{syndic}} reçoit les signalements par téléphone. Les numéros sont dans l'onglet Numéros.", '{{syndic}} يتلقى البلاغات عبر الهاتف. الأرقام موجودة في تبويب أرقام.', '{{syndic}} takes reports by phone. The numbers are in the Numbers tab.', '{{syndic}} recibe los avisos por teléfono. Los números están en la pestaña Teléfonos.', '{{syndic}} neemt meldingen telefonisch aan. De nummers staan in het tabblad Nummers.')
put('report.offCta', 'Voir les numéros', 'عرض الأرقام', 'See the numbers', 'Ver los teléfonos', 'Nummers bekijken')
put('report.yourSyndic', 'Votre syndic', 'السنديك', 'Your manager', 'Su administrador', 'Uw syndicus')

put('numbers.title', 'Numéros utiles', 'أرقام مفيدة', 'Useful numbers', 'Teléfonos útiles', 'Nuttige nummers')
put('numbers.emergency', 'Urgences', 'الطوارئ', 'Emergencies', 'Urgencias', 'Noodnummers')
put('numbers.residence', 'Votre résidence', 'إقامتك', 'Your residence', 'Su residencia', 'Uw residentie')
put('numbers.none', "{{syndic}} n'a pas encore publié de contacts pour la résidence.", 'لم ينشر {{syndic}} بعد جهات اتصال الإقامة.', '{{syndic}} has not published residence contacts yet.', '{{syndic}} aún no ha publicado contactos de la residencia.', '{{syndic}} heeft nog geen contacten gepubliceerd.')
put('numbers.call', 'Appeler {{name}}', 'الاتصال بـ {{name}}', 'Call {{name}}', 'Llamar a {{name}}', '{{name}} bellen')
put('numbers.mail', 'Écrire à {{name}}', 'مراسلة {{name}}', 'Email {{name}}', 'Escribir a {{name}}', '{{name}} mailen')
for k, v in {
  'gardien': ('Gardien', 'الحارس', 'Caretaker', 'Conserje', 'Conciërge'),
  'syndic': ('Syndic', 'السنديك', 'Manager', 'Administrador', 'Syndicus'),
  'conseil': ('Conseil syndical', 'المجلس النقابي', 'Owners council', 'Consejo', 'Raad van mede-eigenaars'),
  'ascenseur': ('Dépannage ascenseur', 'إصلاح المصعد', 'Lift repair', 'Averías ascensor', 'Liftherstelling'),
  'plomberie': ('Plombier', 'سبّاك', 'Plumber', 'Fontanero', 'Loodgieter'),
  'electricite': ('Électricien', 'كهربائي', 'Electrician', 'Electricista', 'Elektricien'),
  'securite': ('Sécurité', 'الأمن', 'Security', 'Seguridad', 'Beveiliging'),
  'nettoyage': ('Nettoyage', 'التنظيف', 'Cleaning', 'Limpieza', 'Schoonmaak'),
  'autre': ('Contact', 'جهة اتصال', 'Contact', 'Contacto', 'Contact'),
}.items(): put(f'numbers.cat.{k}', *v)

put('welcome.title', 'Votre immeuble, dans votre poche', 'عمارتك في جيبك', 'Your building, in your pocket', 'Su edificio, en el bolsillo', 'Uw gebouw, in uw zak')
put('welcome.subtitle', "Ce que vous devez, ce que paie l'immeuble, et votre syndic à portée de main.", 'ما عليك أداؤه، وما تصرفه العمارة، والسنديك في متناولك.', 'What you owe, what the building spends, and your manager at hand.', 'Lo que debe, lo que gasta el edificio y su administrador a mano.', 'Wat u verschuldigd bent, wat het gebouw uitgeeft, en uw syndicus binnen handbereik.')
put('welcome.perk1', 'Votre solde et vos paiements, à jour', 'رصيدك وأداءاتك محيّنة', 'Your balance and payments, up to date', 'Su saldo y sus pagos, al día', 'Uw saldo en betalingen, actueel')
put('welcome.perk2', "Les dépenses de l'immeuble, factures à l'appui", 'مصاريف العمارة مع الفواتير', 'Building expenses, with the invoices', 'Los gastos del edificio, con sus facturas', 'De uitgaven van het gebouw, met facturen')
put('welcome.perk3', 'Un souci ? Signalé en trois gestes', 'مشكل؟ أبلغ عنه في ثلاث خطوات', 'An issue? Reported in three taps', '¿Un problema? Avisado en tres toques', 'Een probleem? Gemeld in drie tikken')
put('welcome.demo', 'Découvrir la démo', 'اكتشف النسخة التجريبية', 'Try the demo', 'Ver la demo', 'Demo bekijken')
put('welcome.demoNote', 'Démonstration : Abdel Idrissi, appartement 16, Résidence Signature 3.', 'نسخة تجريبية: عبد الإدريسي، الشقة 16، إقامة سيغناتور 3.', 'Demo: Abdel Idrissi, apartment 16, Résidence Signature 3.', 'Demo: Abdel Idrissi, piso 16, Résidence Signature 3.', 'Demo: Abdel Idrissi, appartement 16, Résidence Signature 3.')
put('welcome.invite', 'Votre syndic vous envoie une invitation par WhatsApp ou e-mail pour activer votre accès.', 'يرسل لك السنديك دعوة عبر واتساب أو البريد الإلكتروني لتفعيل حسابك.', 'Your manager sends you an invitation by WhatsApp or email to activate your access.', 'Su administrador le envía una invitación por WhatsApp o correo para activar su acceso.', 'Uw syndicus stuurt u een uitnodiging via WhatsApp of e-mail om uw toegang te activeren.')

put('profile.title', 'Mon profil', 'ملفي الشخصي', 'My profile', 'Mi perfil', 'Mijn profiel')
put('profile.council', 'Conseil syndical', 'المجلس النقابي', 'Owners council', 'Consejo', 'Raad van mede-eigenaars')
put('profile.myLot', 'Mon lot', 'وحدتي', 'My unit', 'Mi lote', 'Mijn kavel')
for k, v in {
  'floor': ('Étage', 'الطابق', 'Floor', 'Planta', 'Verdieping'),
  'shares': ('Tantièmes', 'الأنصبة', 'Shares', 'Cuota de participación', 'Aandelen'),
  'surface': ('Surface', 'المساحة', 'Area', 'Superficie', 'Oppervlakte'),
  'rooms': ('Pièces', 'الغرف', 'Rooms', 'Habitaciones', 'Kamers'),
  'terrace': ('Terrasse', 'الشرفة', 'Terrace', 'Terraza', 'Terras'),
  'garden': ('Jardin', 'الحديقة', 'Garden', 'Jardín', 'Tuin'),
  'parking': ('Parking', 'الموقف', 'Parking', 'Plaza de garaje', 'Parking'),
  'cellar': ('Cave', 'القبو', 'Cellar', 'Trastero', 'Kelder'),
}.items(): put(f'profile.f.{k}', *v)
put('profile.lotHint', 'Une information inexacte ? {{syndic}} la corrige depuis son espace.', 'معلومة غير صحيحة؟ يصحّحها {{syndic}} من فضائه.', 'Something wrong? {{syndic}} can correct it.', '¿Algún dato incorrecto? {{syndic}} puede corregirlo.', 'Iets onjuist? {{syndic}} kan het aanpassen.')
put('profile.language', 'Langue', 'اللغة', 'Language', 'Idioma', 'Taal')
put('profile.signOut', 'Se déconnecter', 'تسجيل الخروج', 'Sign out', 'Cerrar sesión', 'Afmelden')

def nest(flat):
    out = {}
    for k, v in flat.items():
        cur = out
        parts = k.split('.')
        # Les clés contenant un tiret restent des feuilles (ex. « news.cat.eau-electricite »).
        for p in parts[:-1]:
            cur = cur.setdefault(p, {})
        cur[parts[-1]] = v
    return out

root = os.path.join(os.path.dirname(__file__), '..', 'public', 'i18n')
os.makedirs(root, exist_ok=True)
for lang in ['fr', 'ar', 'en', 'es', 'nl']:
    with open(os.path.join(root, f'{lang}.json'), 'w', encoding='utf-8') as f:
        json.dump(nest({k: v[lang] for k, v in sorted(T.items())}), f, ensure_ascii=False, indent=2)
        f.write('\n')
print(len(T), 'clés')
