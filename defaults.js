// Valeurs de départ. Tout est modifiable ensuite depuis l'espace admin (/admin).

const day = (open, start = '09:30', end = '19:00', breakStart = '', breakEnd = '') => ({
  open,
  start,
  end,
  breakStart,
  breakEnd,
});

export const DEFAULT_SETTINGS = {
  slotStep: 15, // un créneau possible toutes les 15 minutes
  maxDaysAhead: 45, // on peut réserver jusqu'à 45 jours à l'avance
  minNoticeMinutes: 60, // pas de réservation à moins d'1 heure
  // 0 = dimanche, 1 = lundi, ... 6 = samedi
  hours: {
    0: day(false),
    1: day(false),
    2: day(true, '09:30', '19:00', '12:30', '14:00'),
    3: day(true, '09:30', '19:00', '12:30', '14:00'),
    4: day(true, '09:30', '19:00', '12:30', '14:00'),
    5: day(true, '09:30', '19:30', '12:30', '14:00'),
    6: day(true, '09:00', '18:00'),
  },
  closedDates: [], // jours de congés, format AAAA-MM-JJ
};

// Prix et durées PROVISOIRES : à remplacer dans l'espace admin.
export const DEFAULT_SERVICES = [
  {
    id: 'coupe',
    name: 'Coupe classique',
    description:
      'Coupe aux ciseaux et à la tondeuse, dégradé net, finitions au rasoir et coiffage.',
    price: 15,
    duration: 30,
    active: true,
  },
  {
    id: 'barbe',
    name: 'Taille de barbe',
    description:
      'Dessin des contours, taille précise, serviette chaude et soin de finition.',
    price: 10,
    duration: 30,
    active: true,
  },
  {
    id: 'coupe-barbe',
    name: 'Coupe + barbe',
    description:
      "L'expérience complète : coupe, barbe, serviette chaude et finitions au rasoir.",
    price: 22,
    duration: 60,
    active: true,
  },
];
