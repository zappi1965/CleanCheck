export const languages = [
  { code: "de", label: "Deutsch" },
  { code: "en", label: "English" },
  { code: "pl", label: "Polski" },
  { code: "ru", label: "Русский" },
  { code: "uk", label: "Українська" }
] as const;

export const dictionary = {
  de: {
    todayShifts: "Heutige Einsätze",
    scanQr: "QR-Code scannen",
    completeShift: "Einsatz abschließen",
    reportDefect: "Mangel melden",
    addPhoto: "Foto hinzufügen",
    offlineSaved: "Daten wurden lokal gespeichert.",
    syncLater: "Fotos werden hochgeladen, sobald wieder Internet verfügbar ist."
  },
  en: {
    todayShifts: "Today's shifts",
    scanQr: "Scan QR code",
    completeShift: "Complete shift",
    reportDefect: "Report defect",
    addPhoto: "Add photo",
    offlineSaved: "Data has been saved locally.",
    syncLater: "Photos will upload once internet is available."
  },
  pl: {
    todayShifts: "Dzisiejsze zlecenia",
    scanQr: "Zeskanuj kod QR",
    completeShift: "Zakończ zlecenie",
    reportDefect: "Zgłoś usterkę",
    addPhoto: "Dodaj zdjęcie",
    offlineSaved: "Dane zapisano lokalnie.",
    syncLater: "Zdjęcia zostaną przesłane po odzyskaniu internetu."
  },
  ru: {
    todayShifts: "Сегодняшние задания",
    scanQr: "Сканировать QR-код",
    completeShift: "Завершить задание",
    reportDefect: "Сообщить о дефекте",
    addPhoto: "Добавить фото",
    offlineSaved: "Данные сохранены локально.",
    syncLater: "Фотографии будут загружены, когда появится интернет."
  },
  uk: {
    todayShifts: "Сьогоднішні зміни",
    scanQr: "Сканувати QR-код",
    completeShift: "Завершити зміну",
    reportDefect: "Повідомити про дефект",
    addPhoto: "Додати фото",
    offlineSaved: "Дані збережено локально.",
    syncLater: "Фото буде завантажено, коли з'явиться інтернет."
  }
};
