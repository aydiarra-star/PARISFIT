# Catalogue de services IA gratuits — PARISFIT

## Source ajoutée

- Catalogue GitHub : https://github.com/OuterSpacee/free-ai-apis
- Rôle : répertoire de découverte de services et d'API proposant des offres gratuites ou des quotas gratuits.
- Ce dépôt n'est **pas** un fournisseur d'inférence et ne fournit pas une API unique à appeler depuis PARISFIT. Chaque service répertorié doit être évalué et intégré séparément, via son API officielle.

## Usages à explorer

Le catalogue peut servir à identifier des candidats pour :
- génération de texte et conversation (LLM) ;
- reconnaissance et transcription de la parole (STT) ;
- synthèse vocale (TTS) ;
- traduction ;
- embeddings et recherche sémantique ;
- modération et autres fonctions IA utiles.

La présence d'un service dans ce catalogue ne signifie pas que son offre est illimitée, permanente, sans carte bancaire ou adaptée à des données personnelles. Les conditions peuvent changer.

## Conditions obligatoires avant toute intégration

Pour chaque fournisseur et chaque modèle, consigner et vérifier sur la documentation officielle :
1. gratuité réelle : quota, période, expiration éventuelle, carte bancaire exigée ou non ;
2. limites : RPM/RPD/TPM, taille des requêtes, modèles disponibles et comportement après dépassement ;
3. confidentialité : conservation des prompts/réponses, utilisation pour l'entraînement, localisation et sous-traitants ;
4. conditions contractuelles : droits d'utilisation, restrictions, âge et disponibilité géographique ;
5. sécurité : authentification, rotation des clés, délais d'attente, erreurs et limites de coûts.

Ne jamais déduire une garantie de confidentialité ou de gratuité à partir du seul README du catalogue. Revalider les informations au moment du choix, puis périodiquement.

## Règles d'architecture PARISFIT

- Garder le contrat serveur Human Coach indépendant du fournisseur.
- Appeler les fournisseurs uniquement côté serveur ; aucune clé API dans le navigateur ou l'application mobile.
- Exiger une authentification valide et un consentement ai_processing actif avant tout envoi au modèle.
- Ne pas envoyer de données réelles de santé, d'humeur, de journal ou d'identité à un fournisseur dont les règles de conservation et d'entraînement n'ont pas été vérifiées et approuvées.
- Utiliser des données synthétiques pour les essais initiaux.
- Ne pas basculer automatiquement vers un autre fournisseur si cela change la politique de confidentialité ou le lieu de traitement. Le repli doit être explicitement autorisé pour la même catégorie de données.
- En cas de quota dépassé, de délai expiré ou de fournisseur indisponible, retourner une indisponibilité contrôlée ; ne pas prétendre qu'une réponse IA a été produite.
- Conserver les limites, le statut de vérification, la date de vérification et les décisions de confidentialité dans la documentation du projet, sans enregistrer de secrets.

## Premier candidat retenu pour le Human Coach

Groq est retenu comme premier candidat technique pour l'adaptateur serveur, avec l'API officielle OpenAI-compatible. Le raccordement et les tests simulés sont suivis dans la PR Human Coach dédiée. Ce choix n'est pas une autorisation de traitement de données personnelles : les paramètres de conservation, la disponibilité effective de Zero Data Retention et les quotas du compte PARISFIT doivent être vérifiés avant toute donnée réelle. Aucun secret Groq n'est configuré.

## Statut

Cette source est ajoutée comme **catalogue de veille et de sélection**. Aucun fournisseur supplémentaire n'est considéré comme approuvé, aucun compte ni secret n'est configuré, et aucune API n'est appelée par cette documentation. L'intégration d'un fournisseur reste soumise à une revue de confidentialité, de quota, de sécurité et à des tests dédiés.
