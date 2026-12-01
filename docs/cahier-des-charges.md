# Cahier des charges - ForePets

## 1. Objet du projet

ForePets est une application web permettant de suivre le bien-etre des animaux de compagnie. Elle centralise les informations des animaux et leurs dossiers de sante afin d'aider un proprietaire a consulter, creer, modifier et supprimer des donnees utiles.

## 2. Utilisateurs

### Persona principal

- **Proprietaire d'animal** : gere ses animaux et consulte leur historique de sante.
- Besoin : retrouver rapidement les informations d'un animal, enregistrer un poids ou une visite et modifier une information devenue obsolette.

### Persona secondaire

- **Veterinaire ou accompagnant** : consulte et met a jour les dossiers lors d'un suivi.
- Besoin : disposer d'informations structurees et liees au bon animal.

Chaque proprietaire dispose de son propre compte. Les mots de passe sont stockes sous forme de hachages et les animaux ainsi que leurs dossiers de sante sont accessibles uniquement par leur proprietaire. Il n'y a pas de gestion avancee de roles.

## 3. Périmètre fonctionnel

### Fonctionnalités obligatoires - priorité P0

#### Gestion des animaux

- Afficher la liste des animaux.
- Afficher le detail d'un animal.
- Ajouter un nouvel animal.
- Modifier les informations d'un animal.
- Supprimer un animal.

#### Gestion des dossiers de santé

- Afficher les dossiers de santé d'un animal.
- Afficher le detail d'un dossier.
- Ajouter un dossier de santé pour un animal existant.
- Modifier un dossier de santé.
- Supprimer un dossier de santé.

#### Accès aux données

- Fournir une API REST en JSON sur la base `/api`.
- Persister les données dans SQLite.
- Authentifier les comptes et isoler les données par propriétaire.
- Supprimer automatiquement les dossiers lorsqu'un animal associé est supprimé.
- Proposer une documentation Swagger de l'API.

### Fonctionnalités optionnelles - priorité P1/P2

- P1 : afficher des indicateurs simples, comme l'évolution du poids.
- P1 : ajouter un filtre ou une recherche sur la liste des animaux.
- P2 : améliorer l'expérience responsive sur mobile.
- P2 : ajouter des notifications ou confirmations avant une suppression.

## 4. User stories

| Priorité | Utilisateur | Besoin | Critère d'acceptation |
|---|---|---|---|
| P0 | Propriétaire | Voir tous mes animaux | La liste présente les animaux enregistrés |
| P0 | Propriétaire | Consulter un animal | Une route avec son identifiant affiche ses informations |
| P0 | Propriétaire | Ajouter un animal | Un formulaire valide permet de créer un animal |
| P0 | Propriétaire | Modifier un animal | Une modification valide met à jour la liste |
| P0 | Propriétaire | Supprimer un animal | La suppression retire l'animal et ses dossiers associés |
| P0 | Propriétaire | Consulter les dossiers de santé | Les dossiers du bon animal sont affichés ensemble |
| P0 | Propriétaire | Ajouter un dossier de santé | Le dossier est lié à un animal existant |
| P0 | Propriétaire | Modifier un dossier | Les modifications sont enregistrées et visibles |
| P0 | Propriétaire | Supprimer un dossier | Le dossier est retiré sans supprimer l'animal |
| P0 | Propriétaire | Créer un compte et se connecter | Les animaux et dossiers de santé restent privés au compte |
| P1 | Utilisateur | Comprendre les erreurs | Les erreurs HTTP sont lisibles et cohérentes |
| P1 | Utilisateur | Naviguer facilement | Les écrans permettent les actions CRUD prévues |

## 5. Entités et contraintes

### Entité Pet

| Champ | Type | Règle |
|---|---|---|
| `id` | entier | Identifiant technique, unique, généré automatiquement |
| `name` | texte | Obligatoire, non vide |
| `species` | texte | Obligatoire, non vide |
| `breed` | texte | Facultatif |
| `birth_date` | date ISO `YYYY-MM-DD` | Facultatif |
| `weight_kg` | nombre | Facultatif, doit être positif |

### Entité User

| Champ | Type | Règle |
|---|---|---|
| `id` | entier | Identifiant technique, unique, généré automatiquement |
| `username` | texte | Obligatoire, unique, insensible à la casse |
| `password_hash` | texte | Hachage salé du mot de passe, jamais stocké en clair |

### Entité HealthRecord

| Champ | Type | Règle |
|---|---|---|
| `id` | entier | Identifiant technique, unique, généré automatiquement |
| `pet_id` | entier | Obligatoire, doit référencer un animal existant |
| `type` | texte | Obligatoire, parmi `checkup`, `vaccine`, `weight`, `note` |
| `record_date` | date ISO `YYYY-MM-DD` | Obligatoire |
| `notes` | texte | Facultatif |

Les relations sont les suivantes : un compte possède zéro, un ou plusieurs animaux ; un animal possède zéro, un ou plusieurs dossiers de santé ; chaque dossier appartient à un seul animal. La suppression d'un animal entraîne la suppression en cascade de ses dossiers.

## 6. Contraintes techniques et livrables

- Frontend Angular standalone, conforme aux règles Angular modernes : `@if`, `@for`, composants réutilisables, formulaires réactifs et services injectés.
- Backend Node.js avec Express et TypeScript.
- Base SQLite persistante.
- API REST avec codes HTTP adaptés : `201` pour une création, `204` pour une suppression et `404` pour une ressource absente.
- Interface responsive et navigation routée avec paramètres.
- Documentation API disponible sur `/swagger` et `/api-docs`.
- Application livrée avec Docker et Docker Compose.
- Tests unitaires ciblés pour au moins un service Angular et un composant Angular.
- README explicant les prérequis, les commandes de démarrage et les URL.

## 7. Hors périmètre

- Gestion complète des rôles et des permissions.
- Paiement, messagerie ou prise de rendez-vous vétérinaire.
- Application mobile native.
- Synchronisation avec les dossiers vétérinaires externes.
