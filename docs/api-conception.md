# ForePets - conception de la base de donnees et de l API

## 1. Modele relationnel

```text
Pet 1 ---------------- 0..* HealthRecord
id                         id
name                       pet_id (FK)
species                    type
breed                      record_date
birth_date                 notes
weight_kg
```

Chaque `HealthRecord` appartient a exactement un `Pet`. La suppression d'un animal
declenche `ON DELETE CASCADE` et supprime aussi tous ses dossiers de sante.

## 2. Tables SQLite

### pets

| Colonne | Type SQLite | Contraintes |
|---|---|---|
| `id` | INTEGER | Cle primaire, auto-increment |
| `name` | TEXT | Obligatoire, non vide |
| `species` | TEXT | Obligatoire, non vide |
| `breed` | TEXT | Facultatif |
| `birth_date` | TEXT | Facultatif, format ISO `YYYY-MM-DD` |
| `weight_kg` | REAL | Facultatif, strictement positif |

### health_records

| Colonne | Type SQLite | Contraintes |
|---|---|---|
| `id` | INTEGER | Cle primaire, auto-increment |
| `pet_id` | INTEGER | Cle etrangere vers `pets(id)`, obligatoire |
| `type` | TEXT | `checkup`, `vaccine`, `weight` ou `note` |
| `record_date` | TEXT | Obligatoire, format ISO `YYYY-MM-DD` |
| `notes` | TEXT | Facultatif |

Foreign keys sont activees a chaque ouverture de la connexion. Les index sur
`health_records.pet_id` et `health_records.record_date` accelerent les recherches
de dossiers par animal et par date.

## 3. Routes REST

Base: `/api`

| Methode | Route | Description | Succes |
|---|---|---|---|
| GET | `/pets` | Liste les animaux | `200` |
| GET | `/pets/:id` | Retourne un animal | `200` |
| POST | `/pets` | Cree un animal | `201` |
| PUT | `/pets/:id` | Modifie un animal | `200` |
| DELETE | `/pets/:id` | Supprime un animal et ses dossiers | `204` |
| GET | `/pets/:petId/health-records` | Liste les dossiers d'un animal | `200` |
| GET | `/pets/:petId/health-records/:id` | Retourne un dossier | `200` |
| POST | `/pets/:petId/health-records` | Cree un dossier pour cet animal | `201` |
| PUT | `/pets/:petId/health-records/:id` | Modifie un dossier | `200` |
| DELETE | `/pets/:petId/health-records/:id` | Supprime un dossier | `204` |

## 4. Payloads JSON

### Pet

```json
{
  "name": "Milo",
  "species": "Dog",
  "breed": "Golden Retriever",
  "birth_date": "2022-04-10",
  "weight_kg": 28.5
}
```

### HealthRecord

```json
{
  "type": "checkup",
  "record_date": "2026-12-01",
  "notes": "Annual examination"
}
```

Le champ `pet_id` est fourni par la route du dossier et n'est pas accepte comme
champ libre au niveau du payload.

## 5. Validation et erreurs

- Corps JSON invalide ou absent pour un champ obligatoire: `400`.
- `id`, `pet_id`, date ou poids invalide: `400`.
- Animal ou dossier introuvable: `404`.
- Ressource creee: `201`, avec l'objet persiste dans la reponse.
- Ressource supprimee: `204`, sans contenu.
- Erreur interne inattendue: `500`.

Les erreurs HTTP utilisent le format:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "name is required"
  }
}
```
