"""Génère public/i18n/<langue>.json. Chaque clé : (fr, ar, en, es, nl). Lancer : python3 scripts/i18n.py"""
import json, os

T = {}
def put(key, fr, ar, en, es, nl):
    T[key] = dict(fr=fr, ar=ar, en=en, es=es, nl=nl)
def group(prefix, items):
    for k, v in items.items(): put(f'{prefix}.{k}', *v)

# ── Cadre ──
put('shell.nav', 'Navigation', 'التنقل', 'Navigation', 'Navegación', 'Navigatie')
group('tabs', {
  'home': ('Accueil', 'الرئيسية', 'Home', 'Inicio', 'Home'),
  'building': ('Mon immeuble', 'عمارتي', 'My building', 'Mi edificio', 'Mijn gebouw'),
  'buildingTab': ('Immeuble', 'العمارة', 'Building', 'Edificio', 'Gebouw'),
  'payments': ('Paiements', 'الأداءات', 'Payments', 'Pagos', 'Betalingen'),
  'agenda': ('Agenda', 'المواعيد', 'Calendar', 'Agenda', 'Agenda'),
  'profile': ('Profil', 'الملف', 'Profile', 'Perfil', 'Profiel'),
})
group('lot.short', {
  'appartement': ('Apt {{n}}', 'الشقة {{n}}', 'Apt {{n}}', 'Piso {{n}}', 'App. {{n}}'),
  'parking': ('Parking {{n}}', 'موقف {{n}}', 'Parking {{n}}', 'Plaza {{n}}', 'Parking {{n}}'),
  'commerce': ('Commerce {{n}}', 'محل {{n}}', 'Shop {{n}}', 'Local {{n}}', 'Winkel {{n}}'),
  'cave': ('Cave {{n}}', 'قبو {{n}}', 'Cellar {{n}}', 'Trastero {{n}}', 'Kelder {{n}}'),
})
group('lot.type', {
  'appartement': ('Appartement', 'الشقة', 'Apartment', 'Piso', 'Appartement'),
  'parking': ('Parking', 'الموقف', 'Parking', 'Plaza', 'Parking'),
  'commerce': ('Commerce', 'المحل', 'Shop', 'Local', 'Winkel'),
  'cave': ('Cave', 'القبو', 'Cellar', 'Trastero', 'Kelder'),
})
group('status', {
  'ok': ('À jour', 'محيَّن', 'Up to date', 'Al día', 'In orde'),
  'due': ('À payer', 'للأداء', 'To pay', 'Por pagar', 'Te betalen'),
  'late': ('En retard', 'متأخر', 'Overdue', 'Atrasado', 'Achterstallig'),
})
group('common', {
  'loadError': ('Impossible de charger. Vérifiez votre connexion.', 'تعذّر التحميل. تحقّق من اتصالك.', 'Could not load. Check your connection.', 'No se pudo cargar. Compruebe su conexión.', 'Laden mislukt. Controleer uw verbinding.'),
  'retry': ('Réessayer', 'إعادة المحاولة', 'Try again', 'Reintentar', 'Opnieuw'),
  'copy': ('Copier', 'نسخ', 'Copy', 'Copiar', 'Kopiëren'),
  'copyFailed': ('Copie impossible : notez-le à la main', 'تعذّر النسخ: دوّنه يدويًا', 'Could not copy: please write it down', 'No se pudo copiar: anótelo', 'Kopiëren mislukt: noteer het zelf'),
  'back': ('Retour', 'رجوع', 'Back', 'Volver', 'Terug'),
  'seeAll': ('Tout voir', 'عرض الكل', 'See all', 'Ver todo', 'Alles zien'),
  'seeAllN': ('Tout voir ({{n}})', 'عرض الكل ({{n}})', 'See all ({{n}})', 'Ver todo ({{n}})', 'Alles zien ({{n}})'),
  'less': ('Voir moins', 'عرض أقل', 'Show less', 'Ver menos', 'Minder'),
  'yourSyndic': ('Votre syndic', 'السنديك', 'Your manager', 'Su administrador', 'Uw syndicus'),
})

# ── Accueil ──
group('home', {
  'hello': ('Bonjour {{name}} 👋', 'مرحبا {{name}} 👋', 'Hello {{name}} 👋', 'Hola {{name}} 👋', 'Hallo {{name}} 👋'),
  'charges': ('Mes charges', 'تكاليفي', 'My charges', 'Mis cuotas', 'Mijn kosten'),
  'noDebt': ('Aucun impayé · Merci {{name}}', 'لا شيء غير مؤدّى · شكرًا {{name}}', 'Nothing outstanding · Thank you {{name}}', 'Nada pendiente · Gracias {{name}}', 'Niets openstaand · Bedankt {{name}}'),
  'dueBy': ('À régler avant le {{date}}', 'للأداء قبل {{date}}', 'To pay by {{date}}', 'A pagar antes del {{date}}', 'Te betalen vóór {{date}}'),
  'lateSince': ('En retard depuis le {{date}}', 'متأخر منذ {{date}}', 'Overdue since {{date}}', 'Atrasado desde el {{date}}', 'Achterstallig sinds {{date}}'),
  'paidIn': ('Payé en {{year}}', 'المؤدّى في {{year}}', 'Paid in {{year}}', 'Pagado en {{year}}', 'Betaald in {{year}}'),
  'ringA11y': ('{{paid}} payés sur {{called}} appelés en {{year}}', 'تم أداء {{paid}} من أصل {{called}} في {{year}}', '{{paid}} paid out of {{called}} called in {{year}}', '{{paid}} pagados de {{called}} en {{year}}', '{{paid}} betaald van {{called}} in {{year}}'),
  'next': ('Prochaine échéance', 'الأجل المقبل', 'Next payment', 'Próximo vencimiento', 'Volgende vervaldag'),
  'nothingDue': ('Rien à régler', 'لا شيء للأداء', 'Nothing to pay', 'Nada que pagar', 'Niets te betalen'),
  'pay': ('Payer', 'أداء', 'Pay', 'Pagar', 'Betalen'),
  'upcoming': ('À venir', 'قريبًا', 'Coming up', 'Próximamente', 'Binnenkort'),
  'reports': ('Mes signalements', 'بلاغاتي', 'My reports', 'Mis avisos', 'Mijn meldingen'),
  'history': ('Historique', 'السجل', 'History', 'Historial', 'Geschiedenis'),
  'noReport': ('Un souci dans l’immeuble ?', 'مشكل في العمارة؟', 'An issue in the building?', '¿Un problema en el edificio?', 'Een probleem in het gebouw?'),
  'noReportHint': ('Signalez-le au syndic en trois gestes', 'أبلغ السنديك في ثلاث خطوات', 'Tell your manager in three taps', 'Avise al administrador en tres toques', 'Meld het in drie tikken'),
})
group('home.short', {
  'report': ('Signaler', 'إبلاغ', 'Report', 'Avisar', 'Melden'),
  'documents': ('Documents', 'الوثائق', 'Documents', 'Documentos', 'Documenten'),
  'agenda': ('Agenda', 'المواعيد', 'Calendar', 'Agenda', 'Agenda'),
  'contacts': ('Contacts', 'جهات الاتصال', 'Contacts', 'Contactos', 'Contacten'),
})

# ── Mon immeuble ──
group('building', {
  'subtitle': ('Tout ce qui concerne votre résidence', 'كل ما يخص إقامتك', 'Everything about your residence', 'Todo sobre su residencia', 'Alles over uw residentie'),
  'lots': ('lots', 'وحدات', 'units', 'lotes', 'kavels'),
  'floors': ('étages', 'طوابق', 'floors', 'plantas', 'verdiepingen'),
  'elevators': ('ascenseurs', 'مصاعد', 'lifts', 'ascensores', 'liften'),
  'reserve': ('Fonds de réserve', 'صندوق الاحتياط', 'Reserve fund', 'Fondo de reserva', 'Reservefonds'),
  'reserveLong': ('Fonds de réserve travaux (appelé)', 'صندوق احتياط الأشغال (المطلوب)', 'Works reserve fund (called)', 'Fondo de reserva para obras (solicitado)', 'Reservefonds voor werken (opgevraagd)'),
  'quarter': ('+{{amount}} ce trimestre', '+{{amount}} هذا الربع', '+{{amount}} this quarter', '+{{amount}} este trimestre', '+{{amount}} dit kwartaal'),
  'spentShort': ('Budget {{year}} utilisé', 'ميزانية {{year}} المستعملة', '{{year}} budget used', 'Presupuesto {{year}} usado', 'Budget {{year}} gebruikt'),
  'spentTitle': ('Budget {{year}} · dépensé', 'ميزانية {{year}} · المصروف', '{{year}} budget · spent', 'Presupuesto {{year}} · gastado', 'Budget {{year}} · uitgegeven'),
  'ofCalled': ('sur {{called}} appelés · reste {{rest}}', 'من أصل {{called}} مطلوبة · الباقي {{rest}}', 'of {{called}} called · {{rest}} left', 'de {{called}} solicitados · quedan {{rest}}', 'van {{called}} opgevraagd · nog {{rest}}'),
  'overCalled': ('au-delà des {{called}} appelés, de {{rest}}', 'تجاوز {{called}} المطلوبة بـ {{rest}}', '{{rest}} above the {{called}} called', '{{rest}} por encima de los {{called}} solicitados', '{{rest}} boven de {{called}} opgevraagd'),
  'noCall': ('Aucun appel de fonds cette année', 'لا توجد طلبات أداء هذه السنة', 'No charge calls this year', 'Sin cuotas este año', 'Nog geen oproepen dit jaar'),
  'whereMoney': ('Où va l’argent', 'أين تذهب الأموال', 'Where the money goes', 'A dónde va el dinero', 'Waar het geld naartoe gaat'),
  'noSpend': ('Aucune dépense publiée cette année.', 'لا توجد مصاريف منشورة هذه السنة.', 'No expenses published this year.', 'Sin gastos publicados este año.', 'Geen uitgaven gepubliceerd dit jaar.'),
  'recent': ('Dépenses récentes', 'آخر المصاريف', 'Recent expenses', 'Gastos recientes', 'Recente uitgaven'),
  'invoice': ('Facture', 'الفاتورة', 'Invoice', 'Factura', 'Factuur'),
  'invoiceError': ('La facture n’a pas pu être ouverte', 'تعذّر فتح الفاتورة', 'The invoice could not be opened', 'No se pudo abrir la factura', 'De factuur kon niet worden geopend'),
  'announcement': ('Annonce', 'إعلان', 'Notice', 'Aviso', 'Bericht'),
})
group('building.tab', {
  'overview': ('Aperçu', 'نظرة عامة', 'Overview', 'Resumen', 'Overzicht'),
  'finances': ('Finances', 'المالية', 'Finances', 'Finanzas', 'Financiën'),
  'documents': ('Documents', 'الوثائق', 'Documents', 'Documentos', 'Documenten'),
  'news': ('Annonces', 'الإعلانات', 'News', 'Avisos', 'Berichten'),
})
group('building.rubric', {
  'travaux-ag': ('Travaux votés en AG', 'أشغال صوّت عليها الجمع العام', 'Works voted at the meeting', 'Obras aprobadas en junta', 'Werken goedgekeurd door de AV'),
  'frais-bancaires': ('Frais bancaires', 'مصاريف بنكية', 'Bank fees', 'Comisiones bancarias', 'Bankkosten'),
  'autres-depenses': ('Autres dépenses', 'مصاريف أخرى', 'Other expenses', 'Otros gastos', 'Andere uitgaven'),
  'autres': ('Autres', 'أخرى', 'Other', 'Otros', 'Overige'),
})
group('docs', {
  'search': ('Rechercher un document', 'البحث عن وثيقة', 'Search a document', 'Buscar un documento', 'Document zoeken'),
  'all': ('Tous', 'الكل', 'All', 'Todos', 'Alle'),
  'none': ('Aucun document pour le moment.', 'لا توجد وثائق حاليًا.', 'No documents yet.', 'Todavía no hay documentos.', 'Nog geen documenten.'),
  'off': ('Votre syndic ne partage pas encore de documents dans l’application.', 'لا يشارك السنديك الوثائق في التطبيق بعد.', 'Your manager does not share documents in the app yet.', 'Su administrador aún no comparte documentos en la aplicación.', 'Uw syndicus deelt nog geen documenten in de app.'),
  'download': ('Télécharger', 'تحميل', 'Download', 'Descargar', 'Downloaden'),
  'error': ('Le document n’a pas pu être ouvert', 'تعذّر فتح الوثيقة', 'The document could not be opened', 'No se pudo abrir el documento', 'Het document kon niet worden geopend'),
  'mb': ('Mo', 'م.ب', 'MB', 'MB', 'MB'),
  'kb': ('Ko', 'ك.ب', 'KB', 'KB', 'KB'),
})
group('docs.cat', {
  'reglement': ('Règlement', 'النظام', 'Rules', 'Reglamento', 'Reglement'),
  'assemblee': ('Assemblées', 'الجموع العامة', 'Meetings', 'Juntas', 'Vergaderingen'),
  'contrats': ('Contrats', 'العقود', 'Contracts', 'Contratos', 'Contracten'),
  'assurance': ('Assurance', 'التأمين', 'Insurance', 'Seguro', 'Verzekering'),
  'comptes': ('Comptes', 'الحسابات', 'Accounts', 'Cuentas', 'Rekeningen'),
  'travaux': ('Travaux', 'الأشغال', 'Works', 'Obras', 'Werken'),
  'autre': ('Autre', 'أخرى', 'Other', 'Otro', 'Andere'),
})
group('news', {
  'title': ('Annonces', 'الإعلانات', 'News', 'Avisos', 'Berichten'),
  'new': ('Nouveau', 'جديد', 'New', 'Nuevo', 'Nieuw'),
  'machine': ('Traduit automatiquement', 'ترجمة آلية', 'Machine translated', 'Traducción automática', 'Automatisch vertaald'),
  'none': ('Aucune annonce pour le moment.', 'لا توجد إعلانات حاليًا.', 'No news yet.', 'Todavía no hay avisos.', 'Nog geen berichten.'),
})
group('news.cat', {
  'information': ('Information', 'معلومة', 'Information', 'Información', 'Informatie'),
  'travaux': ('Travaux', 'أشغال', 'Works', 'Obras', 'Werken'),
  'assemblee': ('Assemblée', 'الجمع العام', 'Meeting', 'Junta', 'Vergadering'),
  'securite': ('Sécurité', 'الأمن', 'Safety', 'Seguridad', 'Veiligheid'),
  'eau-electricite': ('Eau et électricité', 'الماء والكهرباء', 'Water & power', 'Agua y luz', 'Water en stroom'),
  'evenement': ('Vie de l’immeuble', 'حياة العمارة', 'Building life', 'Vida del edificio', 'Leven in het gebouw'),
  'charges': ('Charges', 'التكاليف', 'Charges', 'Cuotas', 'Kosten'),
})

# ── Paiements ──
group('payments', {
  'next': ('Prochaine échéance', 'الأجل المقبل', 'Next payment', 'Próximo vencimiento', 'Volgende vervaldag'),
  'balance': ('Mon solde', 'رصيدي', 'My balance', 'Mi saldo', 'Mijn saldo'),
  'inDays': ('Dans {{n}} jours', 'بعد {{n}} أيام', 'In {{n}} days', 'En {{n}} días', 'Over {{n}} dagen'),
  'today': ('Aujourd’hui', 'اليوم', 'Today', 'Hoy', 'Vandaag'),
  'chargesOf': ('Charges de {{month}}', 'تكاليف {{month}}', 'Charges for {{month}}', 'Cuotas de {{month}}', 'Kosten van {{month}}'),
  'before': ('avant le {{date}}', 'قبل {{date}}', 'by {{date}}', 'antes del {{date}}', 'vóór {{date}}'),
  'calls': ('{{n}} appels de fonds à régler', '{{n}} طلبات أداء غير مؤدّاة', '{{n}} charge calls to settle', '{{n}} cuotas pendientes', '{{n}} oproepen te betalen'),
  'nothing': ('Vous êtes à jour : rien à régler pour le moment.', 'حسابك محيَّن: لا شيء للأداء حاليًا.', 'You are up to date: nothing to pay for now.', 'Está al día: nada que pagar por ahora.', 'U bent in orde: momenteel niets te betalen.'),
  'declared': ('Virement déclaré le {{date}} · en attente de réception', 'تحويل مُصرَّح به في {{date}} · في انتظار التوصل', 'Transfer declared on {{date}} · awaiting receipt', 'Transferencia declarada el {{date}} · pendiente de recepción', 'Overschrijving gemeld op {{date}} · wacht op ontvangst'),
  'payAmount': ('Payer {{amount}}', 'أداء {{amount}}', 'Pay {{amount}}', 'Pagar {{amount}}', '{{amount}} betalen'),
  'reference': ('Référence de virement', 'مرجع التحويل', 'Transfer reference', 'Referencia de la transferencia', 'Referentie van de overschrijving'),
  'refCopied': ('Référence copiée', 'تم نسخ المرجع', 'Reference copied', 'Referencia copiada', 'Referentie gekopieerd'),
  'paidIn': ('Payé en {{year}}', 'المؤدّى في {{year}}', 'Paid in {{year}}', 'Pagado en {{year}}', 'Betaald in {{year}}'),
  'settled': ('{{n}} appels réglés', '{{n}} طلبات مؤدّاة', '{{n}} calls settled', '{{n}} cuotas pagadas', '{{n}} oproepen betaald'),
  'unpaid': ('Impayés', 'غير مؤدّى', 'Overdue', 'Impagados', 'Achterstallig'),
  'history': ('Historique', 'السجل', 'History', 'Historial', 'Geschiedenis'),
  'received': ('Réglé', 'مؤدّى', 'Settled', 'Pagado', 'Betaald'),
  'noCalls': ('Aucun appel de fonds pour le moment.', 'لا يوجد أي طلب أداء حاليًا.', 'No charge calls yet.', 'Todavía no hay cuotas.', 'Nog geen oproepen.'),
})
group('payments.line', {
  'paid': ('Payé', 'مؤدّى', 'Paid', 'Pagado', 'Betaald'),
  'partial': ('Reste {{due}}', 'المتبقي {{due}}', '{{due}} left', 'Quedan {{due}}', 'Nog {{due}}'),
  'late': ('En retard depuis le {{date}}', 'متأخر منذ {{date}}', 'Overdue since {{date}}', 'Atrasado desde el {{date}}', 'Achterstallig sinds {{date}}'),
  'dueOn': ('À payer avant le {{date}}', 'للأداء قبل {{date}}', 'Due by {{date}}', 'A pagar antes del {{date}}', 'Te betalen vóór {{date}}'),
})
group('pay', {
  'title': ('Payer mes charges', 'أداء تكاليفي', 'Pay my charges', 'Pagar mis cuotas', 'Mijn kosten betalen'),
  'amount': ('Montant à régler', 'المبلغ المطلوب', 'Amount due', 'Importe a pagar', 'Te betalen bedrag'),
  'before': ('Avant le {{date}}', 'قبل {{date}}', 'By {{date}}', 'Antes del {{date}}', 'Vóór {{date}}'),
  'method': ('Moyen de paiement', 'طريقة الأداء', 'Payment method', 'Medio de pago', 'Betaalwijze'),
  'transfer': ('Virement bancaire', 'تحويل بنكي', 'Bank transfer', 'Transferencia bancaria', 'Overschrijving'),
  'transferHint': ('Sans frais · reçu sous 1 à 2 jours', 'بدون مصاريف · يصل خلال يوم إلى يومين', 'No fees · received within 1–2 days', 'Sin comisiones · recibido en 1 a 2 días', 'Gratis · ontvangen binnen 1 à 2 dagen'),
  'card': ('Carte bancaire', 'بطاقة بنكية', 'Bank card', 'Tarjeta bancaria', 'Bankkaart'),
  'cardHint': ('Paiement immédiat', 'أداء فوري', 'Instant payment', 'Pago inmediato', 'Onmiddellijke betaling'),
  'soon': ('Bientôt', 'قريبًا', 'Soon', 'Pronto', 'Binnenkort'),
  'details': ('Coordonnées du virement', 'معلومات التحويل', 'Transfer details', 'Datos de la transferencia', 'Gegevens voor de overschrijving'),
  'beneficiary': ('Bénéficiaire', 'المستفيد', 'Beneficiary', 'Beneficiario', 'Begunstigde'),
  'rib': ('RIB', 'رقم الحساب البنكي', 'Account (RIB)', 'Cuenta (RIB)', 'Rekening (RIB)'),
  'reference': ('Référence · à indiquer dans le motif', 'المرجع · يُكتب في سبب التحويل', 'Reference · put it in the description', 'Referencia · indicar en el concepto', 'Referentie · vermelden in de omschrijving'),
  'referenceShort': ('Référence', 'المرجع', 'Reference', 'Referencia', 'Referentie'),
  'copied': ('Bénéficiaire copié', 'تم نسخ المستفيد', 'Beneficiary copied', 'Beneficiario copiado', 'Begunstigde gekopieerd'),
  'ribCopied': ('RIB copié', 'تم نسخ رقم الحساب', 'Account number copied', 'Cuenta copiada', 'Rekeningnummer gekopieerd'),
  'refHint': ('La référence permet de reconnaître votre paiement automatiquement, sans intervention du syndic.', 'يسمح المرجع بالتعرّف على أدائك تلقائيًا، دون تدخل السنديك.', 'The reference lets your payment be recognised automatically, with no action from the manager.', 'La referencia permite reconocer su pago automáticamente, sin intervención del administrador.', 'Met de referentie wordt uw betaling automatisch herkend, zonder tussenkomst van de syndicus.'),
  'done': ('J’ai effectué le virement', 'قمت بالتحويل', 'I have made the transfer', 'He hecho la transferencia', 'Ik heb overgeschreven'),
  'sending': ('Envoi…', 'جارٍ الإرسال…', 'Sending…', 'Enviando…', 'Verzenden…'),
  'doneHint': ('Votre syndic le confirme dès réception sur son relevé', 'يؤكده السنديك بمجرد وصوله في كشف الحساب', 'Your manager confirms it as soon as it reaches the statement', 'Su administrador lo confirma en cuanto llega al extracto', 'Uw syndicus bevestigt zodra ze op het uittreksel staat'),
  'error': ('La déclaration n’a pas abouti. Réessayez dans un instant.', 'لم يتم التصريح. أعد المحاولة بعد قليل.', 'The declaration failed. Please try again shortly.', 'No se pudo declarar. Inténtelo de nuevo en un momento.', 'Melden mislukt. Probeer het zo opnieuw.'),
  'backPayments': ('Retour aux paiements', 'العودة إلى الأداءات', 'Back to payments', 'Volver a pagos', 'Terug naar betalingen'),
})
group('paid', {
  'title': ('Virement déclaré', 'تم التصريح بالتحويل', 'Transfer declared', 'Transferencia declarada', 'Overschrijving gemeld'),
  'text': ('Merci {{name}}. Dès que la banque reçoit votre virement, il est reconnu automatiquement et apparaît dans Paiements.', 'شكرًا {{name}}. بمجرد توصل البنك بتحويلك، يتم التعرّف عليه تلقائيًا ويظهر في الأداءات.', 'Thank you {{name}}. As soon as the bank receives your transfer, it is recognised automatically and shows in Payments.', 'Gracias {{name}}. En cuanto el banco reciba su transferencia, se reconocerá automáticamente y aparecerá en Pagos.', 'Bedankt {{name}}. Zodra de bank uw overschrijving ontvangt, wordt ze automatisch herkend en verschijnt ze bij Betalingen.'),
  'amount': ('Montant', 'المبلغ', 'Amount', 'Importe', 'Bedrag'),
  'delay': ('Délai habituel', 'المدة المعتادة', 'Usual delay', 'Plazo habitual', 'Gebruikelijke termijn'),
  'delayValue': ('1 à 2 jours ouvrés', 'يوم إلى يومي عمل', '1–2 business days', '1 a 2 días hábiles', '1 à 2 werkdagen'),
  'status': ('Statut', 'الحالة', 'Status', 'Estado', 'Status'),
  'pending': ('En attente de réception', 'في انتظار التوصل', 'Awaiting receipt', 'Pendiente de recepción', 'Wacht op ontvangst'),
  'home': ('Revenir à l’accueil', 'العودة إلى الرئيسية', 'Back to home', 'Volver al inicio', 'Terug naar home'),
})

# ── Agenda ──
group('agenda', {
  'subtitle': ('Les dates de votre immeuble', 'مواعيد عمارتك', 'Your building’s dates', 'Las fechas de su edificio', 'De data van uw gebouw'),
  'thisWeek': ('Cette semaine', 'هذا الأسبوع', 'This week', 'Esta semana', 'Deze week'),
  'week': ('Semaine', 'الأسبوع', 'Week', 'Semana', 'Week'),
  'prev': ('Semaine précédente', 'الأسبوع السابق', 'Previous week', 'Semana anterior', 'Vorige week'),
  'next': ('Semaine suivante', 'الأسبوع التالي', 'Next week', 'Semana siguiente', 'Volgende week'),
  'upcoming': ('Prochains événements', 'الأحداث المقبلة', 'Upcoming events', 'Próximos eventos', 'Komende activiteiten'),
  'none': ('Aucun événement prévu pour le moment.', 'لا توجد أحداث مبرمجة حاليًا.', 'No events planned yet.', 'Ningún evento previsto por ahora.', 'Nog niets gepland.'),
  'off': ('Votre syndic n’utilise pas encore l’agenda.', 'لا يستعمل السنديك المواعيد بعد.', 'Your manager does not use the calendar yet.', 'Su administrador aún no usa la agenda.', 'Uw syndicus gebruikt de agenda nog niet.'),
  'allDay': ('Toute la journée', 'طوال اليوم', 'All day', 'Todo el día', 'Hele dag'),
})

# ── Profil ──
group('profile', {
  'subtitle': ('Vos informations et préférences', 'معلوماتك وتفضيلاتك', 'Your details and preferences', 'Sus datos y preferencias', 'Uw gegevens en voorkeuren'),
  'owner': ('Copropriétaire', 'مالك مشترك', 'Co-owner', 'Copropietario', 'Mede-eigenaar'),
  'council': ('Conseil syndical', 'المجلس النقابي', 'Owners council', 'Consejo', 'Raad van mede-eigenaars'),
  'myLot': ('Mon lot', 'وحدتي', 'My unit', 'Mi lote', 'Mijn kavel'),
  'floorN': ('{{n}}e étage', 'الطابق {{n}}', 'floor {{n}}', 'planta {{n}}', '{{n}}e verdieping'),
  'lotHint': ('Une information inexacte ? {{syndic}} la corrige depuis son espace.', 'معلومة غير صحيحة؟ يصحّحها {{syndic}} من فضائه.', 'Something wrong? {{syndic}} can correct it.', '¿Algún dato incorrecto? {{syndic}} puede corregirlo.', 'Iets onjuist? {{syndic}} kan het aanpassen.'),
  'prefs': ('Préférences', 'التفضيلات', 'Preferences', 'Preferencias', 'Voorkeuren'),
  'language': ('Langue', 'اللغة', 'Language', 'Idioma', 'Taal'),
  'contactSyndic': ('Contacter le syndic', 'الاتصال بالسنديك', 'Contact the manager', 'Contactar al administrador', 'Syndicus contacteren'),
  'signOut': ('Se déconnecter', 'تسجيل الخروج', 'Sign out', 'Cerrar sesión', 'Afmelden'),
})
group('profile.f', {
  'shares': ('Tantièmes', 'الأنصبة', 'Shares', 'Cuota', 'Aandelen'),
  'surface': ('Surface', 'المساحة', 'Area', 'Superficie', 'Oppervlakte'),
  'rooms': ('Pièces', 'الغرف', 'Rooms', 'Habitaciones', 'Kamers'),
  'terrace': ('Terrasse', 'الشرفة', 'Terrace', 'Terraza', 'Terras'),
  'garden': ('Jardin', 'الحديقة', 'Garden', 'Jardín', 'Tuin'),
  'parking': ('Parking', 'الموقف', 'Parking', 'Plaza de garaje', 'Parking'),
  'cellar': ('Cave', 'القبو', 'Cellar', 'Trastero', 'Kelder'),
})

# ── Signaler ──
group('report', {
  'title': ('Signaler un souci', 'الإبلاغ عن مشكل', 'Report an issue', 'Avisar de un problema', 'Probleem melden'),
  'step1': ('Catégorie', 'الفئة', 'Category', 'Categoría', 'Categorie'),
  'step2': ('Détails', 'التفاصيل', 'Details', 'Detalles', 'Details'),
  'step3': ('Confirmation', 'التأكيد', 'Confirmation', 'Confirmación', 'Bevestiging'),
  'what': ('De quoi s’agit-il ?', 'ما الأمر؟', 'What is it about?', '¿De qué se trata?', 'Waar gaat het om?'),
  'pick': ('Choisissez une catégorie', 'اختر فئة', 'Pick a category', 'Elija una categoría', 'Kies een categorie'),
  'details': ('Où et quoi ?', 'أين وماذا؟', 'Where and what?', '¿Dónde y qué?', 'Waar en wat?'),
  'detailsHint': ('Décrivez le problème en quelques mots', 'صِف المشكل في كلمات قليلة', 'Describe the problem in a few words', 'Describa el problema en pocas palabras', 'Beschrijf het probleem in een paar woorden'),
  'common': ('Parties communes', 'الأجزاء المشتركة', 'Common areas', 'Zonas comunes', 'Gemeenschappelijk'),
  'home': ('Mon logement', 'مسكني', 'My home', 'Mi vivienda', 'Mijn woning'),
  'describe': ('Décrivez le problème', 'صِف المشكل', 'Describe the problem', 'Describa el problema', 'Beschrijf het probleem'),
  'describePh': ('Ex. : fuite d’eau au parking -1, depuis ce matin', 'مثال: تسرّب ماء في الموقف -1 منذ هذا الصباح', 'E.g. water leak in car park -1 since this morning', 'Ej.: fuga de agua en el garaje -1 desde esta mañana', 'Bv. waterlek in parking -1 sinds vanochtend'),
  'summaryEmpty': ('Choisissez une catégorie et décrivez le problème', 'اختر فئة وصِف المشكل', 'Pick a category and describe the problem', 'Elija una categoría y describa el problema', 'Kies een categorie en beschrijf het probleem'),
  'send': ('Envoyer au syndic', 'إرسال إلى السنديك', 'Send to the manager', 'Enviar al administrador', 'Naar de syndicus sturen'),
  'sending': ('Envoi…', 'جارٍ الإرسال…', 'Sending…', 'Enviando…', 'Verzenden…'),
  'sendError': ('L’envoi n’a pas abouti. Réessayez dans un instant.', 'لم يتم الإرسال. أعد المحاولة بعد قليل.', 'Sending failed. Please try again shortly.', 'No se pudo enviar. Inténtelo de nuevo en un momento.', 'Verzenden mislukt. Probeer het zo opnieuw.'),
  'sentTitle': ('Signalement envoyé', 'تم إرسال البلاغ', 'Report sent', 'Aviso enviado', 'Melding verzonden'),
  'sentText': ('Votre syndic a reçu le signalement {{number}}. Suivez son traitement ci-dessous.', 'توصّل السنديك بالبلاغ {{number}}. تابع معالجته أسفله.', 'Your manager received report {{number}}. Follow its progress below.', 'Su administrador ha recibido el aviso {{number}}. Siga su tramitación abajo.', 'Uw syndicus ontving melding {{number}}. Volg de opvolging hieronder.'),
  'another': ('Signaler autre chose', 'الإبلاغ عن شيء آخر', 'Report something else', 'Avisar de otra cosa', 'Iets anders melden'),
  'mine': ('Mes signalements', 'بلاغاتي', 'My reports', 'Mis avisos', 'Mijn meldingen'),
  'noneYet': ('Vous n’avez encore rien signalé.', 'لم تُبلّغ عن أي شيء بعد.', 'You have not reported anything yet.', 'Todavía no ha avisado de nada.', 'U hebt nog niets gemeld.'),
  'offTitle': ('Appelez votre syndic', 'اتصل بالسنديك', 'Call your manager', 'Llame a su administrador', 'Bel uw syndicus'),
  'offText': ('{{syndic}} reçoit les signalements par téléphone. Ses numéros sont dans Contacts.', '{{syndic}} يتلقى البلاغات عبر الهاتف. أرقامه في جهات الاتصال.', '{{syndic}} takes reports by phone. The numbers are in Contacts.', '{{syndic}} recibe los avisos por teléfono. Los números están en Contactos.', '{{syndic}} neemt meldingen telefonisch aan. De nummers staan bij Contacten.'),
  'offCta': ('Voir les contacts', 'عرض جهات الاتصال', 'See contacts', 'Ver contactos', 'Contacten bekijken'),
})
group('report.status', {
  'new': ('Envoyé', 'مُرسَل', 'Sent', 'Enviado', 'Verzonden'),
  'acknowledged': ('En cours', 'قيد المعالجة', 'In progress', 'En curso', 'In behandeling'),
  'scheduled': ('Intervention prévue', 'تدخّل مبرمج', 'Visit scheduled', 'Intervención prevista', 'Ingepland'),
  'resolved': ('Résolu', 'تمت المعالجة', 'Resolved', 'Resuelto', 'Opgelost'),
  'closed': ('Clôturé', 'مغلق', 'Closed', 'Cerrado', 'Afgesloten'),
  'cancelled': ('Annulé', 'ملغى', 'Cancelled', 'Cancelado', 'Geannuleerd'),
})
group('report.cat', {
  'plomberie': ('Fuite d’eau', 'تسرّب الماء', 'Water leak', 'Fuga de agua', 'Waterlek'),
  'electricite': ('Électricité', 'الكهرباء', 'Electricity', 'Electricidad', 'Elektriciteit'),
  'ascenseur': ('Ascenseur', 'المصعد', 'Lift', 'Ascensor', 'Lift'),
  'nettoyage': ('Propreté', 'النظافة', 'Cleaning', 'Limpieza', 'Netheid'),
  'securite': ('Sécurité', 'الأمن', 'Safety', 'Seguridad', 'Veiligheid'),
  'autre': ('Autre', 'أخرى', 'Other', 'Otro', 'Andere'),
  'parties-communes': ('Parties communes', 'الأجزاء المشتركة', 'Common areas', 'Zonas comunes', 'Gemeenschappelijk'),
  'espaces-verts': ('Espaces verts', 'المساحات الخضراء', 'Gardens', 'Zonas verdes', 'Groen'),
  'nuisances': ('Bruit, nuisances', 'ضجيج، إزعاج', 'Noise, nuisance', 'Ruido, molestias', 'Lawaai, overlast'),
  'piscine': ('Piscine', 'المسبح', 'Pool', 'Piscina', 'Zwembad'),
})

# ── Contacts ──
group('contacts', {
  'title': ('Contacts', 'جهات الاتصال', 'Contacts', 'Contactos', 'Contacten'),
  'emergency': ('Urgences', 'الطوارئ', 'Emergencies', 'Urgencias', 'Noodnummers'),
  'tap': ('Touchez pour appeler', 'المس للاتصال', 'Tap to call', 'Toque para llamar', 'Tik om te bellen'),
  'residence': ('Votre résidence', 'إقامتك', 'Your residence', 'Su residencia', 'Uw residentie'),
  'services': ('Dépannage et services', 'الإصلاح والخدمات', 'Repairs and services', 'Averías y servicios', 'Herstellingen en diensten'),
  'none': ('{{syndic}} n’a pas encore publié de contacts pour la résidence.', 'لم ينشر {{syndic}} بعد جهات اتصال الإقامة.', '{{syndic}} has not published residence contacts yet.', '{{syndic}} aún no ha publicado contactos de la residencia.', '{{syndic}} heeft nog geen contacten gepubliceerd.'),
  'call': ('Appeler {{name}}', 'الاتصال بـ {{name}}', 'Call {{name}}', 'Llamar a {{name}}', '{{name}} bellen'),
  'mail': ('Écrire à {{name}}', 'مراسلة {{name}}', 'Email {{name}}', 'Escribir a {{name}}', '{{name}} mailen'),
})
group('contacts.sos', {
  'police': ('Police', 'الشرطة', 'Police', 'Policía', 'Politie'),
  'protection-civile': ('Pompiers', 'الوقاية المدنية', 'Fire brigade', 'Bomberos', 'Brandweer'),
  'samu': ('SAMU', 'الإسعاف', 'Ambulance', 'Ambulancia', 'Ambulance'),
  'gendarmerie': ('Gendarmerie', 'الدرك', 'Gendarmerie', 'Gendarmería', 'Gendarmerie'),
})

# ── Bienvenue ──
group('welcome', {
  'title': ('Bienvenue dans votre résidence', 'مرحبًا بك في إقامتك', 'Welcome to your residence', 'Bienvenido a su residencia', 'Welkom in uw residentie'),
  'lead': ('Votre syndic vous invite à rejoindre l’espace de votre résidence.', 'يدعوك السنديك للانضمام إلى فضاء إقامتك.', 'Your manager invites you to join your residence’s space.', 'Su administrador le invita a unirse al espacio de su residencia.', 'Uw syndicus nodigt u uit in de ruimte van uw residentie.'),
  'leadDemo': ('Atlas Gestion, votre syndic, vous invite à rejoindre l’espace de la Résidence Signature 3.', 'يدعوك أطلس جيستيون، السنديك، للانضمام إلى فضاء إقامة سيغناتور 3.', 'Atlas Gestion, your manager, invites you to join the Résidence Signature 3 space.', 'Atlas Gestion, su administrador, le invita a unirse al espacio de la Résidence Signature 3.', 'Atlas Gestion, uw syndicus, nodigt u uit in de ruimte van Résidence Signature 3.'),
  'yourLot': ('Votre lot', 'وحدتك', 'Your unit', 'Su lote', 'Uw kavel'),
  'demoLot': ('Appartement 16 · 2e étage · Marrakech', 'الشقة 16 · الطابق 2 · مراكش', 'Apartment 16 · 2nd floor · Marrakech', 'Piso 16 · 2.ª planta · Marrakech', 'Appartement 16 · 2e verdieping · Marrakech'),
  'perk1': ('Payez vos charges et suivez vos paiements', 'أدِّ تكاليفك وتابع أداءاتك', 'Pay your charges and follow your payments', 'Pague sus cuotas y siga sus pagos', 'Betaal uw kosten en volg uw betalingen'),
  'perk2': ('Signalez un souci et suivez l’intervention', 'أبلغ عن مشكل وتابع التدخل', 'Report an issue and follow the repair', 'Avise de un problema y siga la intervención', 'Meld een probleem en volg de herstelling'),
  'perk3': ('Soyez prévenu des travaux et des assemblées', 'كن على علم بالأشغال والجموع العامة', 'Be told about works and meetings', 'Entérese de las obras y las juntas', 'Blijf op de hoogte van werken en vergaderingen'),
  'start': ('Commencer', 'ابدأ', 'Get started', 'Empezar', 'Beginnen'),
  'demoNote': ('Démonstration : compte d’Abdel Idrissi, Résidence Signature 3.', 'نسخة تجريبية: حساب عبد الإدريسي، إقامة سيغناتور 3.', 'Demo: Abdel Idrissi’s account, Résidence Signature 3.', 'Demo: cuenta de Abdel Idrissi, Résidence Signature 3.', 'Demo: account van Abdel Idrissi, Résidence Signature 3.'),
  'invite': ('Votre syndic vous envoie une invitation par WhatsApp ou e-mail pour activer votre accès.', 'يرسل لك السنديك دعوة عبر واتساب أو البريد الإلكتروني لتفعيل حسابك.', 'Your manager sends you an invitation by WhatsApp or email to activate your access.', 'Su administrador le envía una invitación por WhatsApp o correo para activar su acceso.', 'Uw syndicus stuurt u een uitnodiging via WhatsApp of e-mail om uw toegang te activeren.'),
})

def nest(flat):
    out = {}
    for k, v in flat.items():
        cur = out
        parts = k.split('.')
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
