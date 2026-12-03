# Human Coach — notice de consentement IA

**Version de politique :** `human-coach-ai-v1`

## Finalité

Permettre au Human Coach de générer une réponse conversationnelle personnalisée à partir du message saisi et d'un contexte conversationnel limité.

## Données envoyées

Lorsqu'un utilisateur accepte :
- le texte du message courant ;
- jusqu'à dix messages précédents de la conversation, bornés côté client et côté serveur.

Les données du profil, du journal, des habitudes, des ressentis, de l'activité physique et les autres données locales de PARISFIT ne sont pas jointes automatiquement. L'historique conversationnel reste en mémoire dans l'onglet et n'est pas enregistré dans la base par ce premier incrément.

## Fournisseur externe

Le premier fournisseur technique est Groq, appelé depuis la fonction Supabase Edge côté serveur. Les messages ne sont pas envoyés directement depuis le navigateur à Groq et aucune clé fournisseur n'est exposée au client.

La documentation Groq indique une conservation pouvant aller jusqu'à trente jours dans certaines configurations, sauf mécanisme Zero Data Retention applicable et activé. **Le statut ZDR du compte PARISFIT n'est pas vérifié dans cette version.** L'utilisateur est donc averti de ne pas transmettre de données médicales, diagnostics, coordonnées, mots de passe ou informations confidentielles. Une revue de confidentialité et la vérification effective des paramètres du compte sont obligatoires avant une ouverture à des données réelles.

## Choix et révocation

- Le consentement IA est distinct des autres consentements de l'application.
- Le choix est enregistré dans `consent_records` avec le but `ai_processing` et la version de politique.
- Chaque changement crée une nouvelle décision ; les anciennes décisions ne sont pas écrasées.
- La dernière décision est relue avant l'envoi et revérifiée côté serveur à chaque requête.
- Un refus ou une révocation bloque tout nouvel appel au modèle.
- Le refus ne bloque pas les autres fonctions de PARISFIT.

## Limites du coach

Le Human Coach fournit un accompagnement général dans la forme physique, la motivation, les habitudes, l'équilibre émotionnel, la récupération/sommeil et le développement personnel. Il ne pose pas de diagnostic, ne prescrit aucun traitement et ne remplace pas un professionnel qualifié. En cas de danger immédiat, l'utilisateur doit contacter les services d'urgence locaux et une personne de confiance.

## Hors périmètre actuel

- Audio brut, microphone, transcription vocale et synthèse vocale.
- Mémoire durable du Coach et synchronisation des conversations.
- Messages proactifs et rappels IA.
- Analyse automatique des données de santé, du journal ou de l'activité.
- Export/suppression de conversations, car aucune conversation n'est persistée par ce premier incrément.

Toute extension de ces traitements nécessite une information et un consentement distincts, ainsi que des tests et une revue de sécurité.
