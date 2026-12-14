// Mise en forme des dates en français (ex. "samedi 20 décembre").

export const longDate = (dateStr) =>
  new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(
    new Date(dateStr + 'T12:00:00Z')
  );

export const shortDate = (dateStr) => dateStr.split('-').reverse().join('/');
