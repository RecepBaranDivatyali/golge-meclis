'use strict';
/* Shadow Parliament / Gölge Meclis — Bilingual i18n (EN default + TR) */
(function () {
  const DICT = {
    en: {
      appTitle: 'Shadow Parliament',
      appCrestTitle: 'SHADOW PARLIAMENT',
      appCrestSub: 'HIDDEN IDENTITY & PARLIAMENT INTRIGUE',
      appTagline: '5–10 Player Table & Phone Game',
      installPwa: '📲 Install as App',
      langSwitch: 'TR',
      langSwitchTitle: 'Türkçeye geç',

      serverTitle: '🌐 Server Address',
      serverPlaceholder: 'https://golge-meclis.onrender.com or http://192.168.1.x:3000',
      serverSaveBtn: 'Test Connection & Save',
      serverCleared: 'Server address cleared.',
      serverOk: 'Server connection successful!',
      serverBadStatus: 'Server did not respond ({status}).',
      serverUnreachable: 'Cannot reach the server. Check the address and your connection.',
      serverWaking: 'Waking up the server… Please wait a few seconds.',
      serverMissingNative: 'Please enter a Server Address first (e.g. https://golge-meclis.onrender.com).',
      networkOffline: 'No internet connection. Waiting to reconnect…',
      reconnecting: 'Connection lost — reconnecting…',
      reconnectBtn: 'Reconnect',
      reconnected: 'Reconnected to the room!',
      sessionGone: 'Room or session not found.',

      inviteBanner: 'You were invited to room {code}. Enter your name and tap Join!',
      yourName: 'Your Name',
      namePlaceholder: 'e.g. Alex',
      newSession: 'New Session',
      createRoom: 'Create Parliament Room',
      createTable: '📺 Create Room as Table Screen',
      joinRoom: 'Join a Room',
      codePlaceholder: 'CODE',
      joinBtn: 'Join',
      joinTable: '📺 Connect as Table Screen',
      errEnterName: 'Enter your name first.',
      errEnterCode: 'Enter the 4-letter room code.',

      roomCode: 'Room Code',
      tapCodeToCopy: 'Tap code to copy · Friends join with this code',
      codeCopied: 'Room code copied: {code}',
      shareInvite: '📤 Share Invite',
      copyInvite: '🔗 Copy Invite Link',
      copyTable: '📺 Copy Table Link',
      linkCopied: 'Link copied.',
      shareTitle: 'Shadow Parliament — Room {code}',
      shareText: 'Join my Shadow Parliament room! Code: {code}',

      membersCount: 'Parliament Members ({n}/{max})',
      connectedMembers: 'Connected Members ({n}/{max})',
      hostTag: 'Host',
      youTag: 'You',
      youParen: ' (you)',
      roleDist: 'With this count: <b>{L} Representatives</b>, <b>{F} Conspirators</b>, and <b>1 Shadow Leader</b>.',
      playerRange: 'Played with {min}–{max} members.',
      minPlayersBtn: 'At least {min} members needed',
      startSession: 'Start Session',
      waitingHost: 'Waiting for the host to start the session…',
      leaveRoom: 'Leave Room',
      exitBtn: 'Exit',
      tableTag: '📺 TABLE SCREEN',
      tableReady: '🟢 Parliament ready — Host can start from their phone',
      tableWaiting: '⏳ Waiting for at least {min} members… ({n}/{min})',
      tableJoinHint: 'Join from phones using this code or link:',
      tableNoMembers: 'No one has joined yet. The first player to join becomes the host.',

      muteTitle: 'Sound & vibration',
      fullscreenTitle: 'Fullscreen',
      myEnvelope: '🎭 My Identity',
      expelledBanner: '🚫 You were expelled from Parliament. You can no longer speak or vote, only watch.',
      endToLobby: 'End Session / Return to Lobby',
      confirmToLobby: 'End the current session and return to the lobby?',

      plaquePres: 'President',
      plaqueChan: 'Prime Minister',
      plaqueChanCand: 'PM Nominee',
      prevGov: 'Previous gov',
      votedTag: '✔ voted',
      investigatedTag: '👁️ investigated',
      expelledTag: '🚫 expelled',

      roleLName: 'REPRESENTATIVE',
      roleLParty: 'LIBERTY',
      roleLGoal: 'Enact 5 Liberty Laws or expel the Shadow Leader from Parliament.',
      roleFName: 'CONSPIRATOR',
      roleFParty: 'SHADOW',
      roleFGoal: 'Enact 6 Shadow Decrees or elect the Shadow Leader as Prime Minister after 3 decrees.',
      roleHName: 'SHADOW LEADER',
      roleHParty: 'SHADOW',
      roleHGoal: 'Keep your identity hidden. If elected Prime Minister after 3 Shadow Decrees, Conspirators win.',
      allyHShort: '👑 Shadow Leader',
      allyFShort: '🎭 Conspirator',

      powerPeekName: 'Secret Archive',
      powerPeekBoard: 'INSPECT TOP 3 LAWS',
      powerInvName: 'Intelligence',
      powerInvBoard: 'INSPECT FACTION',
      powerSpecName: 'Special Appointment',
      powerSpecBoard: 'PICK NEXT PRESIDENT',
      powerKillName: 'Expulsion',
      powerKillBoard: 'EXPEL A MEMBER',

      tileLib: 'LIBERTY',
      tileFas: 'SHADOW',
      cardLibSub: 'LAW BILL',
      cardFasSub: 'DECREE',
      vetoOpenShort: 'VETO OPEN',
      fasTrackTitle: 'SHADOW DECREES',
      fasDangerBar: 'IF SHADOW LEADER IS ELECTED PM, CONSPIRATORS WIN',
      fasVetoSuffix: ' · VETO UNLOCKED',
      rule56: '5–6 MEMBERS: 1 CONSPIRATOR + SHADOW LEADER · LEADER KNOWS CONSPIRATOR',
      rule78: '7–8 MEMBERS: 2 CONSPIRATORS + SHADOW LEADER · LEADER DOES NOT KNOW ALLIES',
      rule910: '9–10 MEMBERS: 3 CONSPIRATORS + SHADOW LEADER · LEADER DOES NOT KNOW ALLIES',
      libTrackTitle: 'LIBERTY LAWS',
      deckTitle: 'DECK',
      deckTooltip: 'Policy Deck',
      archiveTitle: 'ARCHIVE',
      archiveTooltip: 'Discard Archive',
      crisisLabel: 'CRISIS TRACKER ◆',
      crisisArrow: 'NAY ➜',
      crisisAuto: 'TOP POLICY ENACTED AUTOMATICALLY',

      membersOrder: 'Parliament Members (seating order)',
      lastVoteTitle: 'Last vote:',
      voteAye: 'AYE',
      voteNay: 'NAY',
      voteAyeSub: 'APPROVE GOVERNMENT',
      voteNaySub: 'REJECT GOVERNMENT',
      voteVetoAyeSub: 'APPROVE VETO',
      voteVetoNaySub: 'REJECT VETO',
      voteSummary: '({ja} Aye – {nein} Nay)',
      hideBtn: 'Hide',
      showBtn: 'Show',
      whoVotedBtn: 'Who voted what?',
      minutesTitle: 'Parliament Minutes',

      tableNominate: '<span class="plaque-baskan">President</span> <b>{P}</b> is nominating a Prime Minister…',
      tableVote: '🗳️ Vote: <span class="plaque-baskan">President</span> <b>{P}</b> · <span class="plaque-sansolye">Prime Minister</span> <b>{C}</b> <span class="muted">({voted}/{alive} votes)</span>',
      tableLegPres: '📜 <span class="plaque-baskan">President</span> <b>{P}</b> is archiving 1 of 3 policy bills…',
      tableLegChan: '⚖️ <span class="plaque-sansolye">Prime Minister</span> <b>{C}</b> is choosing a policy to enact…',
      tableVeto: '✋ <span class="plaque-sansolye">Prime Minister</span> <b>{C}</b> proposed VETO — <span class="plaque-baskan">President</span> <b>{P}</b> is deciding…',
      tableExec: '{ic} <span class="plaque-baskan">President</span> <b>{P}</b> is using power: <b>{power}</b>',
      tableWinL: '⚖️ REPRESENTATIVES WIN!',
      tableWinF: '👑 CONSPIRATORS WIN!',
      revealedIds: '🎭 Revealed Identities',

      waitNominate: '<span class="plaque-baskan">President</span> <b>{P}</b> is choosing a PM nominee…',
      youArePres: '<span class="plaque-baskan">President</span> — Your Turn',
      pickPmPrompt: 'Choose your Prime Minister nominee.',
      nominateBtn: 'Nominate Prime Minister',
      voteTitle: 'Parliament Vote',
      voteInProgress: 'Voting in progress ({voted}/{alive})',
      yourVote: 'Your vote:',
      waitingOthers: 'Waiting for other members ({voted}/{alive})',
      voteSecretHint: 'Votes are revealed simultaneously once everyone has voted.',
      waitLegPres: '<span class="plaque-baskan">President</span> <b>{P}</b> is discarding 1 of 3 bills…',
      presDrewTitle: '<span class="plaque-baskan">President</span> · Drew 3 Bills',
      presDrewDesc: 'Select 1 bill to archive. The remaining 2 go to the Prime Minister.',
      archiveSelectedBtn: 'Archive Selected Bill',
      waitLegChan: '<span class="plaque-sansolye">Prime Minister</span> <b>{C}</b> is choosing which law to enact…',
      youAreChan: '<span class="plaque-sansolye">Prime Minister</span> — Your Turn',
      chanDesc: 'Select the bill to archive. <b>The remaining policy is enacted.</b>',
      proposeVetoBtn: 'Propose Veto',
      confirmVeto: 'Propose a Veto to discard both bills?',
      waitVeto: '<span class="plaque-sansolye">Prime Minister</span> <b>{C}</b> proposed a veto, waiting for President…',
      vetoTitle: 'Veto Proposal',
      vetoDesc: 'The Prime Minister wants to shelve both bills. If approved, the crisis tracker advances by 1.',
      sessionOver: 'Session ended.',
      showResultBtn: 'Show Result',

      waitExecPeek: 'is inspecting the top 3 laws in the deck',
      waitExecInv: 'is inspecting a member\'s faction file',
      waitExecSpec: 'is appointing the next President',
      waitExecKill: 'is deciding whom to expel from Parliament',
      waitExecWrap: '<span class="plaque-baskan">President</span> <b>{P}</b> {action}…',
      peekDesc: 'Top 3 bills in the deck (left to right). Only you can see this.',
      peekAckBtn: 'Done, Continue',
      invResultIntro: 'Secret faction file of <b>{name}</b>:',
      invReportTitle: '👁️ INTELLIGENCE REPORT',
      invNote: 'The Shadow Leader also appears as "SHADOW". Sharing or hiding this is up to you.',
      okContinueBtn: 'OK, Continue',
      invPickDesc: 'Choose a member to inspect their faction file.',
      alreadyInv: 'Already inspected',
      invBtn: 'Inspect Faction File',
      specDesc: 'Choose who will serve as the next President.',
      specBtn: 'Appoint President',
      killDesc: 'Choose a member to expel from Parliament. Expelling the Shadow Leader wins for Representatives.',
      killBtn: 'Expel from Parliament',
      confirmKill: 'Expel {name} from Parliament?',

      envelopeTitle: 'Your Secret Identity',
      envelopeTap: 'Tap to open envelope',
      envelopePrivacy: 'Check only when no one is looking at your screen.',
      partyPrefix: 'FACTION: {party}',
      secretAllies: '<b>Your secret allies:</b>',
      conspiratorAlly: '<b>Your Conspirator ally:</b>',
      leaderBlind: 'At this player count you do not know the Conspirators; they know you.',
      hideAndClose: 'Hide Envelope & Close',
      closeBtn: 'Close',

      winLTitle: 'Representatives Win!',
      winFTitle: 'Conspirators Win!',
      backToLobbyBtn: 'Return to Lobby (New Session)',
      waitHostLobby: 'A new session can begin once the host returns to the lobby.',
      inspectBoardBtn: 'Inspect Board',

      // Server logs
      'log.started': 'Session started! {n} members: {L} Representatives, {F} Conspirators, 1 Shadow Leader.',
      'log.presidentNominating': 'President: {president} – choosing a PM nominee.',
      'log.winL': 'REPRESENTATIVES WIN: {reason}',
      'log.winF': 'CONSPIRATORS WIN: {reason}',
      'log.hostEnded': 'Host ended the session.',
      'log.nominated': 'PM nominee: {chancellor} (President: {president}). Voting started.',
      'log.govRejected': 'Government REJECTED ({ja} Aye – {nein} Nay).',
      'log.govApproved': 'Government APPROVED ({ja} Aye – {nein} Nay): President {president}, PM {chancellor}.',
      'log.notShadowLeader': '{name} is NOT the Shadow Leader.',
      'log.drewCards': '{president} drew 3 policy bills.',
      'log.crisisTriggered': 'Crisis tracker full! Top policy from the deck is enacted automatically.',
      'log.presidentDiscarded': '{president} archived 1 bill and passed 2 to the Prime Minister.',
      'log.vetoProposed': 'Prime Minister {chancellor} proposes a VETO.',
      'log.vetoAccepted': 'President APPROVED the veto. Both bills archived.',
      'log.vetoRejected': 'President REJECTED the veto. Prime Minister must enact a bill.',
      'log.lawLib': 'Liberty Law enacted ({count}/5).',
      'log.lawLibChaos': 'Liberty Law enacted ({count}/5) – crisis.',
      'log.lawFas': 'Shadow Decree enacted ({count}/6).',
      'log.lawFasChaos': 'Shadow Decree enacted ({count}/6) – crisis.',
      'log.execPower': 'President {president} uses power: {powerName}.',
      'log.investigated': '{president} inspected {target}\'s faction file.',
      'log.specialElection': 'Special Appointment: {target} is the next President.',
      'log.expelled': 'EXPULSION: {target} was expelled from Parliament!',

      // Win reasons
      'win.fiveLiberty': '5 Liberty Laws were enacted.',
      'win.sixShadow': '6 Shadow Decrees were enacted.',
      'win.shadowElected': 'Shadow Leader was elected Prime Minister ({name}).',
      'win.shadowExpelled': 'Shadow Leader was expelled from Parliament ({name}).',

      // Server errors
      ERR_BODY_TOO_LARGE: 'Request is too large.',
      ERR_INVALID_JSON: 'Invalid request.',
      ERR_ROOM_NOT_FOUND: 'Room not found. Check the code.',
      ERR_INVALID_SESSION: 'Invalid session.',
      ERR_NOT_FOUND: 'Not found.',
      ERR_SERVER: 'Server error.',
      ERR_GAME_STARTED: 'The game has already started.',
      ERR_ROOM_FULL: 'Room is full (max {max} players).',
      ERR_NAME_EMPTY: 'Please enter a name.',
      ERR_NAME_TAKEN: 'That name is already taken in this room.',
      ERR_HOST_ONLY_START: 'Only the host can start the game.',
      ERR_MIN_PLAYERS: 'At least {min} players are required.',
      ERR_PLAYER_NOT_FOUND: 'Player not found.',
      ERR_HOST_ONLY: 'Only the host can do that.',
      ERR_UNKNOWN_ACTION: 'Unknown action.',
      ERR_INVALID_PHASE: 'That action cannot be performed right now.',
      ERR_PRESIDENT_ONLY: 'Only the President can do that.',
      ERR_INELIGIBLE_CHANCELLOR: 'This member cannot be nominated as Prime Minister.',
      ERR_EXPELLED_CANNOT_VOTE: 'Expelled members cannot vote.',
      ERR_ALREADY_VOTED: 'You have already voted.',
      ERR_INVALID_CARD: 'Invalid card.',
      ERR_CHANCELLOR_ONLY: 'Only the Prime Minister can do that.',
      ERR_VETO_UNAVAILABLE: 'Veto is not available.',
      ERR_POWER_UNAVAILABLE: 'This power is not available right now.',
      ERR_INVALID_TARGET: 'Invalid target.',
      ERR_SELF_TARGET: 'You cannot select yourself.',
      ERR_MUST_CHOOSE: 'You must make a selection first.',
      ERR_ALREADY_INVESTIGATED_TURN: 'You already used intelligence this turn.',
      ERR_ALREADY_INVESTIGATED: 'This member was already inspected.',
    },

    tr: {
      appTitle: 'Gölge Meclis',
      appCrestTitle: 'GÖLGE MECLİS',
      appCrestSub: 'GİZLİ KİMLİK & MECLİS ENTRİKASI',
      appTagline: '5–10 Kişilik Masa & Telefon Oyunu',
      installPwa: '📲 Uygulama Olarak Yükle',
      langSwitch: 'EN',
      langSwitchTitle: 'Switch to English',

      serverTitle: '🌐 Sunucu Adresi',
      serverPlaceholder: 'https://golge-meclis.onrender.com veya http://192.168.1.x:3000',
      serverSaveBtn: 'Bağlantıyı Test Et ve Kaydet',
      serverCleared: 'Sunucu adresi temizlendi.',
      serverOk: 'Sunucu bağlantısı başarılı!',
      serverBadStatus: 'Sunucu yanıt vermedi ({status}).',
      serverUnreachable: 'Sunucuya ulaşılamıyor. Adresi ve internet bağlantını kontrol et.',
      serverWaking: 'Sunucu uyanıyor… Lütfen birkaç saniye bekle.',
      serverMissingNative: 'Önce Sunucu Adresi girin (örn. https://golge-meclis.onrender.com).',
      networkOffline: 'İnternet bağlantısı yok. Yeniden bağlanmak için bekleniyor…',
      reconnecting: 'Bağlantı koptu — yeniden bağlanıyor…',
      reconnectBtn: 'Yeniden Bağlan',
      reconnected: 'Odaya yeniden bağlanıldı!',
      sessionGone: 'Oda veya oturum bulunamadı.',

      inviteBanner: '{code} odasına davet edildin. İsmini yazıp Katıl\'a dokun!',
      yourName: 'İsmin',
      namePlaceholder: 'Örn. Ahmet',
      newSession: 'Yeni oturum',
      createRoom: 'Meclis Odası Kur',
      createTable: '📺 Masa Ekranı Olarak Oda Kur',
      joinRoom: 'Odaya katıl',
      codePlaceholder: 'KOD',
      joinBtn: 'Katıl',
      joinTable: '📺 Masa Ekranı Olarak Bağlan',
      errEnterName: 'Önce ismini yaz.',
      errEnterCode: '4 harfli oda kodunu gir.',

      roomCode: 'Oda kodu',
      tapCodeToCopy: 'Kopyalamak için koda dokun · Arkadaşların bu kodla katılsın',
      codeCopied: 'Oda kodu kopyalandı: {code}',
      shareInvite: '📤 Daveti Paylaş',
      copyInvite: '🔗 Davet bağlantısını kopyala',
      copyTable: '📺 Masa ekranı bağlantısını kopyala',
      linkCopied: 'Bağlantı kopyalandı.',
      shareTitle: 'Gölge Meclis — Oda {code}',
      shareText: 'Gölge Meclis odama katıl! Oda kodu: {code}',

      membersCount: 'Meclis Üyeleri ({n}/{max})',
      connectedMembers: 'Bağlı Üyeler ({n}/{max})',
      hostTag: 'Oda sahibi',
      youTag: 'Sen',
      youParen: ' (sen)',
      roleDist: 'Bu sayıyla: <b>{L} Temsilci</b>, <b>{F} Kumpasçı</b> ve <b>1 Gölge Lider</b>.',
      playerRange: 'Oyun {min}–{max} üye ile oynanır.',
      minPlayersBtn: 'En az {min} üye gerekli',
      startSession: 'Oturumu Başlat',
      waitingHost: 'Oda sahibinin oturumu başlatması bekleniyor…',
      leaveRoom: 'Odadan ayrıl',
      exitBtn: 'Çıkış',
      tableTag: '📺 MASA EKRANI',
      tableReady: '🟢 Meclis oturuma hazır — Oda sahibi telefonundan başlatabilir',
      tableWaiting: '⏳ En az {min} üye bekleniyor… ({n}/{min})',
      tableJoinHint: 'Telefonlardan bu kod veya adresle katılın:',
      tableNoMembers: 'Henüz kimse katılmadı. İlk giren üye oda sahibi olur.',

      muteTitle: 'Ses ve titreşim',
      fullscreenTitle: 'Tam ekran',
      myEnvelope: '🎭 Kimlik Zarfım',
      expelledBanner: '🚫 Meclisten ihraç edildin. Artık konuşamaz ve oy kullanamazsın; izleyebilirsin.',
      endToLobby: 'Oturumu Bitir / Lobiye Dön',
      confirmToLobby: 'Oturum bitirilip lobiye dönülsün mü?',

      plaquePres: 'Meclis Başkanı',
      plaqueChan: 'Başbakan',
      plaqueChanCand: 'Başbakan Adayı',
      prevGov: 'Önceki hükümet',
      votedTag: '✔ oy verdi',
      investigatedTag: '👁️ incelendi',
      expelledTag: '🚫 ihraç',

      roleLName: 'TEMSİLCİ',
      roleLParty: 'ÖZGÜRLÜK',
      roleLGoal: '5 Özgürlük Yasası kabul ettir ya da Gölge Lider\'i meclisten ihraç et.',
      roleFName: 'KUMPASÇI',
      roleFParty: 'KUMPAS',
      roleFGoal: '6 Kumpas Kararnamesi geçir ya da 3. kararnameden sonra Gölge Lider\'i Başbakan seçtir.',
      roleHName: 'GÖLGE LİDER',
      roleHParty: 'KUMPAS',
      roleHGoal: 'Kimliğini gizle. 3. Kumpas Kararnamesinden sonra Başbakan seçilirsen Kumpasçılar kazanır.',
      allyHShort: '👑 Gölge Lider',
      allyFShort: '🎭 Kumpasçı',

      powerPeekName: 'Gizli Arşiv',
      powerPeekBoard: 'ÜSTTEKİ 3 YASAYI İNCELER',
      powerInvName: 'İstihbarat',
      powerInvBoard: 'ÜYENİN TARAFINI İNCELER',
      powerSpecName: 'Olağanüstü Atama',
      powerSpecBoard: 'SIRADAKİ BAŞKANI BELİRLER',
      powerKillName: 'Meclisten İhraç',
      powerKillBoard: 'BİR ÜYEYİ İHRAÇ EDER',

      tileLib: 'ÖZGÜRLÜK',
      tileFas: 'KUMPAS',
      cardLibSub: 'YASA TASLAĞI',
      cardFasSub: 'KARARNAME',
      vetoOpenShort: 'VETO AÇIK',
      fasTrackTitle: 'KUMPAS KARARNAMELERİ',
      fasDangerBar: 'GÖLGE LİDER BAŞBAKAN SEÇİLİRSE KUMPASÇILAR KAZANIR',
      fasVetoSuffix: ' · VETO AÇIK',
      rule56: '5–6 ÜYE: 1 KUMPASÇI + GÖLGE LİDER · GÖLGE LİDER KUMPASÇIYI TANIR',
      rule78: '7–8 ÜYE: 2 KUMPASÇI + GÖLGE LİDER · GÖLGE LİDER KUMPASÇILARI TANIMAZ',
      rule910: '9–10 ÜYE: 3 KUMPASÇI + GÖLGE LİDER · GÖLGE LİDER KUMPASÇILARI TANIMAZ',
      libTrackTitle: 'ÖZGÜRLÜK YASALARI',
      deckTitle: 'DESTE',
      deckTooltip: 'Yasa Destesi',
      archiveTitle: 'ARŞİV',
      archiveTooltip: 'Arşiv (Atık)',
      crisisLabel: 'KRİZ SAYACI ◆',
      crisisArrow: 'RET ➜',
      crisisAuto: 'ÜSTTEKİ YASA OTOMATİK GEÇER',

      membersOrder: 'Meclis Üyeleri (oturma sırası)',
      lastVoteTitle: 'Son oylama:',
      voteAye: 'KABUL',
      voteNay: 'RET',
      voteAyeSub: 'HÜKÜMETİ ONAYLA',
      voteNaySub: 'HÜKÜMETİ REDDET',
      voteVetoAyeSub: 'VETOYU ONAYLA',
      voteVetoNaySub: 'VETOYU REDDET',
      voteSummary: '({ja} Kabul – {nein} Ret)',
      hideBtn: 'Gizle',
      showBtn: 'Göster',
      whoVotedBtn: 'Kim ne dedi?',
      minutesTitle: 'Meclis Tutanağı',

      tableNominate: '<span class="plaque-baskan">Meclis Başkanı</span> <b>{P}</b> Başbakan adayı seçiyor…',
      tableVote: '🗳️ Oylama: <span class="plaque-baskan">Meclis Başkanı</span> <b>{P}</b> · <span class="plaque-sansolye">Başbakan</span> <b>{C}</b> <span class="muted">({voted}/{alive} oy)</span>',
      tableLegPres: '📜 <span class="plaque-baskan">Meclis Başkanı</span> <b>{P}</b> 3 yasa taslağından 1\'ini arşive atıyor…',
      tableLegChan: '⚖️ <span class="plaque-sansolye">Başbakan</span> <b>{C}</b> onaylayacağı yasayı seçiyor…',
      tableVeto: '✋ <span class="plaque-sansolye">Başbakan</span> <b>{C}</b> VETO önerdi — <span class="plaque-baskan">Meclis Başkanı</span> <b>{P}</b> karar veriyor…',
      tableExec: '{ic} <span class="plaque-baskan">Meclis Başkanı</span> <b>{P}</b> yetki kullanıyor: <b>{power}</b>',
      tableWinL: '⚖️ TEMSİLCİLER KAZANDI!',
      tableWinF: '👑 KUMPASÇILAR KAZANDI!',
      revealedIds: '🎭 Açıklanan Kimlikler',

      waitNominate: '<span class="plaque-baskan">Meclis Başkanı</span> <b>{P}</b> Başbakan adayı seçiyor…',
      youArePres: '<span class="plaque-baskan">Meclis Başkanı</span> Sensin',
      pickPmPrompt: 'Başbakan adayını belirle.',
      nominateBtn: 'Başbakan Adayı Göster',
      voteTitle: 'Meclis Oylaması',
      voteInProgress: 'Oylama sürüyor ({voted}/{alive})',
      yourVote: 'Oyun:',
      waitingOthers: 'Diğer üyeler bekleniyor ({voted}/{alive})',
      voteSecretHint: 'Oylar herkes oy verince aynı anda açıklanır.',
      waitLegPres: '<span class="plaque-baskan">Meclis Başkanı</span> <b>{P}</b> 3 yasa taslağından 1\'ini eliyor…',
      presDrewTitle: '<span class="plaque-baskan">Meclis Başkanı</span> · 3 Taslak Çektin',
      presDrewDesc: 'Arşive atacağın 1 taslağı seç. Kalan 2 taslak Başbakan\'a iletilir.',
      archiveSelectedBtn: 'Seçili Taslağı Arşive At',
      waitLegChan: '<span class="plaque-sansolye">Başbakan</span> <b>{C}</b> onaylayacağı yasayı seçiyor…',
      youAreChan: '<span class="plaque-sansolye">Başbakan</span> Sensin',
      chanDesc: 'Arşive atacağın taslağı seç. <b>Kalan yasa yürürlüğe girer.</b>',
      proposeVetoBtn: 'Veto Yetkisini Kullan',
      confirmVeto: 'Veto önerilsin mi?',
      waitVeto: '<span class="plaque-sansolye">Başbakan</span> <b>{C}</b> veto önerdi, Meclis Başkanı karar veriyor…',
      vetoTitle: 'Veto Önerisi',
      vetoDesc: 'Başbakan eldeki iki taslağı da rafa kaldırmak istiyor. Onaylarsan kriz sayacı 1 ilerler.',
      sessionOver: 'Oturum sona erdi.',
      showResultBtn: 'Sonucu göster',

      waitExecPeek: 'destenin üstündeki 3 yasayı inceliyor',
      waitExecInv: 'bir üyenin taraf dosyasını inceliyor',
      waitExecSpec: 'sıradaki Meclis Başkanını belirliyor',
      waitExecKill: 'kimi meclisten ihraç edeceğine karar veriyor',
      waitExecWrap: '<span class="plaque-baskan">Meclis Başkanı</span> <b>{P}</b> {action}…',
      peekDesc: 'Yasa destesinin en üstündeki 3 taslak (soldan sağa sırayla). Yalnızca sen görüyorsun.',
      peekAckBtn: 'İnceledim, devam et',
      invResultIntro: '<b>{name}</b> üyesinin gizli taraf dosyası:',
      invReportTitle: '👁️ İSTİHBARAT RAPORU',
      invNote: 'Gölge Lider de "KUMPAS" tarafında görünür. Bu bilgiyi paylaşmak ya da gizlemek sana kalmış.',
      okContinueBtn: 'Tamam, devam et',
      invPickDesc: 'Taraf dosyasını inceleyeceğin üyeyi seç.',
      alreadyInv: 'Daha önce incelendi',
      invBtn: 'Taraf Dosyasını İncele',
      specDesc: 'Sıradaki Meclis Başkanı olacak üyeyi belirle.',
      specBtn: 'Meclis Başkanı Ata',
      killDesc: 'Meclisten ihraç edeceğin üyeyi seç. Gölge Lider ihraç edilirse Temsilciler kazanır.',
      killBtn: 'Meclisten İhraç Et',
      confirmKill: '{name} meclisten ihraç edilsin mi?',

      envelopeTitle: 'Gizli Kimlik Zarfın',
      envelopeTap: 'Zarfı açmak için dokun',
      envelopePrivacy: 'Kimse ekranına bakmıyorken kontrol et.',
      partyPrefix: 'TARAF: {party}',
      secretAllies: '<b>Gizli ortakların:</b>',
      conspiratorAlly: '<b>Kumpasçı ortağın:</b>',
      leaderBlind: 'Bu üye sayısında Kumpasçıları tanımazsın; onlar seni tanır.',
      hideAndClose: 'Zarfı gizle ve kapat',
      closeBtn: 'Kapat',

      winLTitle: 'Temsilciler kazandı!',
      winFTitle: 'Kumpasçılar kazandı!',
      backToLobbyBtn: 'Lobiye dön (yeni oturum)',
      waitHostLobby: 'Oda sahibi lobiye döndürünce yeni oturum başlayabilir.',
      inspectBoardBtn: 'Tahtayı incele',

      // Server logs
      'log.started': 'Oturum başladı! {n} üye: {L} Temsilci, {F} Kumpasçı, 1 Gölge Lider.',
      'log.presidentNominating': 'Meclis Başkanı: {president} – Başbakan adayı seçiyor.',
      'log.winL': 'TEMSİLCİLER KAZANDI: {reason}',
      'log.winF': 'KUMPASÇILAR KAZANDI: {reason}',
      'log.hostEnded': 'Oda sahibi oyunu sonlandırdı.',
      'log.nominated': 'Başbakan adayı: {chancellor} (Meclis Başkanı: {president}). Oylama başladı.',
      'log.govRejected': 'Hükümet REDDEDİLDİ ({ja} Kabul – {nein} Ret).',
      'log.govApproved': 'Hükümet KABUL EDİLDİ ({ja} Kabul – {nein} Ret): Meclis Başkanı {president}, Başbakan {chancellor}.',
      'log.notShadowLeader': '{name} Gölge Lider DEĞİL.',
      'log.drewCards': '{president} 3 yasa taslağı çekti.',
      'log.crisisTriggered': 'Kriz sayacı doldu! Destenin en üstündeki yasa otomatik geçiyor.',
      'log.presidentDiscarded': '{president} 1 taslağı arşive attı ve 2 taslağı Başbakan\'a iletti.',
      'log.vetoProposed': 'Başbakan {chancellor} VETO öneriyor.',
      'log.vetoAccepted': 'Meclis Başkanı vetoyu KABUL etti. Taslaklar arşive kaldırıldı.',
      'log.vetoRejected': 'Meclis Başkanı vetoyu REDDETTİ. Başbakan bir taslağı onaylamak zorunda.',
      'log.lawLib': 'Özgürlük Yasası kabul edildi ({count}/5).',
      'log.lawLibChaos': 'Özgürlük Yasası kabul edildi ({count}/5) – kriz.',
      'log.lawFas': 'Kumpas Kararnamesi yürürlüğe girdi ({count}/6).',
      'log.lawFasChaos': 'Kumpas Kararnamesi yürürlüğe girdi ({count}/6) – kriz.',
      'log.execPower': 'Meclis Başkanı {president} yetkisini kullanıyor: {powerName}.',
      'log.investigated': '{president}, {target} üyesinin taraf dosyasını inceledi.',
      'log.specialElection': 'Olağanüstü Atama: {target} sıradaki Meclis Başkanı.',
      'log.expelled': 'MECLİSTEN İHRAÇ: {target} meclisten ihraç edildi!',

      // Win reasons
      'win.fiveLiberty': '5 Özgürlük Yasası kabul edildi.',
      'win.sixShadow': '6 Kumpas Kararnamesi yürürlüğe girdi.',
      'win.shadowElected': 'Gölge Lider Başbakan seçildi ({name}).',
      'win.shadowExpelled': 'Gölge Lider meclisten ihraç edildi ({name}).',

      // Server errors
      ERR_BODY_TOO_LARGE: 'İstek çok büyük.',
      ERR_INVALID_JSON: 'Geçersiz istek.',
      ERR_ROOM_NOT_FOUND: 'Oda bulunamadı. Kodu kontrol et.',
      ERR_INVALID_SESSION: 'Oturum geçersiz.',
      ERR_NOT_FOUND: 'Bulunamadı.',
      ERR_SERVER: 'Sunucu hatası.',
      ERR_GAME_STARTED: 'Oyun zaten başladı.',
      ERR_ROOM_FULL: 'Oda dolu (en fazla {max} oyuncu).',
      ERR_NAME_EMPTY: 'Bir isim gir.',
      ERR_NAME_TAKEN: 'Bu isim odada zaten var.',
      ERR_HOST_ONLY_START: 'Oyunu sadece oda sahibi başlatabilir.',
      ERR_MIN_PLAYERS: 'En az {min} oyuncu gerekli.',
      ERR_PLAYER_NOT_FOUND: 'Oyuncu bulunamadı.',
      ERR_HOST_ONLY: 'Sadece oda sahibi yapabilir.',
      ERR_UNKNOWN_ACTION: 'Bilinmeyen eylem.',
      ERR_INVALID_PHASE: 'Şu an bu işlem yapılamaz.',
      ERR_PRESIDENT_ONLY: 'Bunu sadece Meclis Başkanı yapabilir.',
      ERR_INELIGIBLE_CHANCELLOR: 'Bu üye Başbakan adayı olamaz.',
      ERR_EXPELLED_CANNOT_VOTE: 'İhraç edilen üyeler oy kullanamaz.',
      ERR_ALREADY_VOTED: 'Zaten oy verdin.',
      ERR_INVALID_CARD: 'Geçersiz kart.',
      ERR_CHANCELLOR_ONLY: 'Bunu sadece Başbakan yapabilir.',
      ERR_VETO_UNAVAILABLE: 'Veto kullanılamaz.',
      ERR_POWER_UNAVAILABLE: 'Şu an bu yetki kullanılamaz.',
      ERR_INVALID_TARGET: 'Geçersiz hedef.',
      ERR_SELF_TARGET: 'Kendini seçemezsin.',
      ERR_MUST_CHOOSE: 'Önce bir seçim yapmalısın.',
      ERR_ALREADY_INVESTIGATED_TURN: 'Zaten istihbarat incelemesi yaptın.',
      ERR_ALREADY_INVESTIGATED: 'Bu üye daha önce incelendi.',
    },
  };

  function detectLang() {
    try {
      const qLang = new URLSearchParams(location.search).get('lang');
      if (qLang === 'en' || qLang === 'tr') {
        localStorage.setItem('gm_lang', qLang);
        return qLang;
      }
      const saved = localStorage.getItem('gm_lang');
      if (saved === 'en' || saved === 'tr') return saved;
    } catch {}
    const langs = (navigator.languages && navigator.languages.length) ? navigator.languages : [navigator.language || 'en'];
    for (const l of langs) {
      if (String(l || '').toLowerCase().startsWith('tr')) return 'tr';
      if (String(l || '').toLowerCase().startsWith('en')) return 'en';
    }
    return 'en';
  }

  let current = detectLang();

  function applyDocLang() {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = current;
      document.title = DICT[current].appTitle;
    }
  }
  applyDocLang();

  function t(key, params) {
    const str = (DICT[current] && DICT[current][key]) || DICT.en[key] || key;
    if (!params) return str;
    return str.replace(/\{(\w+)\}/g, (_, k) => (params[k] !== undefined && params[k] !== null ? String(params[k]) : ''));
  }

  function powerName(pw) {
    const map = { peek: 'powerPeekName', investigate: 'powerInvName', special: 'powerSpecName', kill: 'powerKillName' };
    return t(map[pw] || pw);
  }

  function formatWinReason(s) {
    if (s && s.winReasonI18n && s.winReasonI18n.key) {
      return t(s.winReasonI18n.key, s.winReasonI18n.params);
    }
    return (s && s.winReason) || '';
  }

  function formatLog(entry) {
    if (!entry) return '';
    if (entry.i18n && entry.i18n.key) {
      const p = { ...(entry.i18n.params || {}) };
      if (entry.i18n.key === 'log.execPower' && p.power) {
        p.powerName = powerName(p.power);
      }
      if ((entry.i18n.key === 'log.winL' || entry.i18n.key === 'log.winF') && p.reasonKey) {
        p.reason = t(p.reasonKey, p.reasonParams);
      }
      return t(entry.i18n.key, p);
    }
    return entry.text || '';
  }

  function formatError(code, params, fallback) {
    if (code && ((DICT[current] && DICT[current][code]) || DICT.en[code])) {
      return t(code, params);
    }
    return fallback || t('ERR_SERVER');
  }

  window.GM_I18N = {
    getLang: () => current,
    setLang: (lang) => {
      if (lang !== 'en' && lang !== 'tr') return;
      current = lang;
      try { localStorage.setItem('gm_lang', lang); } catch {}
      applyDocLang();
    },
    toggleLang: () => {
      const next = current === 'en' ? 'tr' : 'en';
      window.GM_I18N.setLang(next);
      return next;
    },
    t,
    powerName,
    formatLog,
    formatWinReason,
    formatError,
    DICT,
  };
})();
