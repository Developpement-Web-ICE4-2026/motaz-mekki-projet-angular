# ForePets - maquettes des écrans Pet et HealthRecord

Le dessin complet est disponible dans [wireframes.svg](wireframes.svg).

## Parcours principal

1. L'utilisateur arrive sur **Liste des animaux**.
2. Il utilise la recherche facultative pour filtrer les cartes.
3. Il ouvre un animal avec **Voir détail**.
4. Depuis le détail, il peut modifier ou supprimer l'animal.
5. Les dossiers de santé du bon animal sont affichés dans la même page.
6. Chaque dossier mène à son détail, puis aux actions modifier et supprimer.

## Écrans représentés

| Écran | Actions principales | Navigation |
|---|---|---|
| Liste des animaux | Créer, rechercher, ouvrir un détail | `/pets` |
| Détail animal | Modifier, supprimer, créer ou consulter un dossier | `/pets/:id` |
| Formulaire animal | Créer ou modifier les données du formulaire | `/pets/new`, `/pets/:id/edit` |
| Détail dossier | Modifier ou supprimer | `/pets/:petId/records/:recordId` |
| Formulaire dossier | Créer ou modifier un dossier lié à l'animal courant | `/pets/:petId/records/new`, `/pets/:petId/records/:recordId/edit` |

## Champs visibles

### Pet

- Nom obligatoire
- Espèce obligatoire
- Race facultative
- Date de naissance facultative
- Poids positif facultatif

### HealthRecord

- Animal obligatoire et déjà existant
- Type obligatoire : `checkup`, `vaccine`, `weight` ou `note`
- Date obligatoire au format `YYYY-MM-DD`
- Notes facultatives

## Responsive et confirmation

La maquette mobile conserve les actions essentielles sous forme de cartes empilées.
Les écrans utilisent des boutons larges et une seule colonne sous 768 px.
Avant une suppression, une confirmation explique qu'un animal supprimé entraîne aussi la suppression de tous ses dossiers.
