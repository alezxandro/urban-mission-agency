export const MESSAGES = {
  auth: {
    fieldsRequired: 'Username e password sono richiesti.',
    usernameTaken: 'Username già occupato.',
    registeredSuccess: 'Utente registrato con successo.',
    invalidCredentials: 'Credenziali non valide.',
    loginSuccess: 'Accesso effettuato con successo.',
    destroySessionError: 'Impossibile distruggere la sessione.',
    logoutSuccess: 'Disconnessione effettuata con successo.'
  },
  common: {
    internalServerError: 'Errore interno del server.',
    routeNotFound: 'Rotta non trovata.',
    unauthorized: 'Non autorizzato: effettua prima l\'accesso.'
  },
  missions: {
    invalidId: 'ID missione non valido.',
    notFound: 'Missione non trovata.',
    fieldsRequired: 'Titolo, descrizione e punti di ricompensa sono richiesti.',
    invalidRewardPoints: 'I punti di ricompensa devono essere un numero intero positivo.'
  },
  proofs: {
    missionIdNumber: 'L\'ID missione deve essere un numero.',
    userIdNumber: 'L\'ID utente deve essere un numero.',
    missionIdRequired: 'L\'ID missione è richiesto.',
    fieldsRequired: 'Il testo della prova e l\'ID della missione sono richiesti.',
    alreadyInteracted: 'Hai già interagito con questa missione.',
    alreadySubmitted: 'Hai già inviato la prova per questa missione.',
    alreadyCompleted: 'Hai già completato questa missione.',
    missionClosed: 'La missione è chiusa e non accetta nuove partecipazioni.',
    photoRequired: 'Questa missione richiede una prova fotografica.',
    mustAcceptFirst: 'Devi prima accettare la missione.',
    mustBeSubmitted: 'La prova deve essere inviata prima di essere valutata.',
    invalidTransition: 'Transizione di stato non valida.',
    invalidProofId: 'ID prova non valido.',
    statusMustBeOneOf: (statuses: string[]) => `Lo stato deve essere uno tra: ${statuses.join(', ')}.`,
    proofNotFound: 'Prova non trovata.',
    associatedMissionNotFound: 'Missione associata non trovata.',
    forbidden: 'Accesso negato: solo il creatore della missione o un moderatore possono esaminare le prove.',
  },
  users: {
    notFound: 'Utente non trovato.'
  },
  upload: {
    onlyImagesAllowed: 'Sono consentite solo immagini JPEG, PNG, GIF e WebP.'
  }
};
