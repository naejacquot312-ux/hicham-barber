// ============================================================
//  FICHE D'IDENTITÉ DU SALON
//  Modifie les textes ci-dessous, enregistre, et le site se met à jour.
// ============================================================

export const SITE = {
  name: 'HICHAM BARBER',
  // Ton logo : dépose le fichier dans le dossier  public  (ex. public/logo.png)
  // puis écris son nom ici, par exemple '/logo.png'.
  // Tant que c'est vide, le site utilise le logo « couronne + nom » dessiné en code.
  logoImage: '',
  tagline: "L'art de la coupe, la précision d'un maître barbier.",
  city: 'Faches-Thumesnil',
  postalCode: '59155',
  // ➜ Remplace par la vraie adresse du salon :
  street: 'Adresse du salon (à renseigner)',
  // ➜ Remplace par le vrai numéro :
  phone: '06 00 00 00 00',
  email: '',
  // Laisse vide ('') un réseau que le salon n'utilise pas : il ne sera pas affiché.
  instagram: '',
  tiktok: '',
  facebook: '',
  snapchat: '',
  // Texte de présentation du barber
  barberName: 'Hicham',
  barberTitle: 'Maître barbier',
  barberBio: [
    "Passionné par son métier, Hicham met son savoir-faire au service de chaque client : des coupes nettes, des dégradés précis et des barbes dessinées au millimètre.",
    "Ici, on prend le temps. Chaque rendez-vous est un moment pour soi, dans une ambiance soignée, avec le souci du détail du début à la fin.",
  ],
  // Photos de la galerie : dépose tes images dans le dossier  public/gallery
  // puis écris leurs noms ici, par exemple : ['coupe1.jpg', 'barbe2.jpg']
  gallery: [],
  // Texte affiché sous le plan
  practicalInfo: [
    'Paiement directement au salon (espèces ou carte selon le salon).',
    'Merci de prévenir en cas de retard ou d’annulation.',
  ],
};

// Si tu as une tondeuse 3D au format GLB, mets-la ici :  public/models/tondeuse.glb
// Le site la détecte tout seul. Sinon, la tondeuse stylisée est utilisée.
export const MODEL_URL = '/models/tondeuse.glb';
