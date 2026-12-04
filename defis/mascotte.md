# Défi CESI Arras — Faire revenir une mascotte d’antan

## Informations générales

- **Événement :** 20ᵉ édition de la Nuit de l’Info (2026)
- **Organisateur / partenaire :** CESI Arras
- **Thème :** Ergonomie du web
- **Défi :** Faire revenir une mascotte d’antan
- **Récompense :** carte cadeau de **150 €** pour l’équipe lauréate

## 1. Objectif du défi

Concevoir et intégrer dans l’application de l’équipe une **mascotte d’interface originale**, inspirée des anciens compagnons d’interface (comme Clippy ou Navi), mais pensée pour offrir une expérience réellement utile et agréable.

La mascotte doit :
- comprendre le contexte de l’application ;
- aider l’utilisateur de manière pertinente ;
- avoir une personnalité identifiable ;
- respecter le contrôle et les préférences de l’utilisateur ;
- savoir rester discrète ou se taire lorsqu’on le lui demande.

Il ne s’agit ni d’un simple élément décoratif, ni d’un chatbot générique placé dans un coin de l’écran. Le défi porte principalement sur l’**ergonomie, l’IHM et le design d’interaction**.

La forme est libre : personnage, objet animé, créature ou assistant stylisé. La création doit être originale : **aucune reprise directe de personnages protégés par le droit d’auteur**.

> Le recours à une IA est facultatif. Une mécanique contextuelle bien conçue directement dans l’interface suffit. Tout usage d’IA doit respecter les règles officielles de l’édition 2026.

## 2. Les cinq exigences obligatoires

### 2.1. Intégration cohérente et originale

Créer une mascotte propre à l’équipe, avec :
- un visuel identifiable ;
- un ton et une personnalité ;
- des micro-interactions ;
- un lien cohérent avec l’application et le sujet national.

La mascotte ne doit pas être une copie d’un personnage protégé.

### 2.2. Réactivité au contexte

La mascotte doit réagir à **au moins trois situations distinctes**, en fonction de l’état réel de l’application.

Exemples de déclencheurs :
- arrivée sur une page importante ;
- erreur ou blocage lors d’une saisie ;
- réussite d’une action ;
- période d’inactivité prolongée de l’utilisateur.

Les réactions doivent être pertinentes par rapport à ce que fait l’utilisateur.

### 2.3. Aide réellement utile

Au moins une intervention de la mascotte doit apporter un bénéfice concret.

Exemples :
- proposer un raccourci ;
- expliquer une fonctionnalité de manière ciblée ;
- corriger ou prévenir une erreur ;
- guider l’utilisateur dans une tâche complexe.

### 2.4. Contrôle laissé à l’utilisateur

L’utilisateur doit pouvoir contrôler le comportement de la mascotte. Il doit notamment être possible de :
- réduire ou masquer la mascotte ;
- la faire taire ;
- régler sa fréquence ou son niveau d’intrusion, par exemple avec un curseur « discrète ↔ bavarde » ;
- conserver les préférences choisies, par exemple avec `localStorage`.

**Bonus apprécié :** proposer un « mode Clippy » volontairement insistant, activable à la demande, afin de comparer ce comportement avec le réglage sobre.

### 2.5. Accessibilité

La mascotte doit :
- être utilisable au clavier ;
- rester compréhensible sans le son ;
- respecter les préférences de réduction des animations (`prefers-reduced-motion`).

## 3. Restitution attendue

L’évaluation se fait **à distance**, en **3 à 5 minutes par équipe**, sans installation locale. Le rendu doit donc être directement testable dans un navigateur.

### 3.1. Application déployée

Fournir l’**URL publique de l’application**, déployée et fonctionnelle.

Le jury doit pouvoir suivre un scénario court permettant de vérifier les comportements suivants :

1. Effectuer une tâche principale pour observer l’aide contextuelle.
2. Déclencher volontairement une erreur ou un blocage.
3. Rester inactif pendant environ **30 secondes**.
4. Réduire ou couper la mascotte.
5. Modifier son niveau d’intrusion.
6. Recharger la page pour vérifier que le choix est mémorisé.
7. Rappeler la mascotte après l’avoir réduite ou coupée.

### 3.2. Dépôt Git public

Fournir le **lien vers un dépôt Git public** contenant un `README`.

Le README doit comporter une section intitulée **« Défi CESI — Mascotte »**, qui présente en quelques lignes :

- le concept de la mascotte ;
- les **trois situations déclenchantes ou plus** ;
- la manière de reproduire rapidement chaque situation ;
- la façon de régler ou de couper l’intrusion ;
- la manière d’activer l’éventuel bonus.

### 3.3. Vidéo de démonstration (facultative)

Une courte vidéo est **optionnelle, mais recommandée comme solution de secours** si certaines interactions nécessitent un parcours plus avancé.

- Durée maximale recommandée : **1 à 2 minutes**.
- Elle doit montrer les principales interactions de la mascotte.

## 4. Checklist de validation

### Fonctionnalités

- [ ] Une mascotte originale est intégrée à l’application.
- [ ] Son apparence, son ton et ses interactions sont cohérents avec l’application.
- [ ] Elle réagit à au moins trois situations contextuelles distinctes.
- [ ] Au moins une intervention apporte une aide concrète.
- [ ] L’utilisateur peut réduire ou masquer la mascotte.
- [ ] L’utilisateur peut la faire taire.
- [ ] L’utilisateur peut régler son niveau d’intrusion.
- [ ] Les préférences sont mémorisées après rechargement.
- [ ] La mascotte est utilisable au clavier.
- [ ] Elle est compréhensible sans son.
- [ ] Les préférences `prefers-reduced-motion` sont respectées.

### Restitution

- [ ] L’application est déployée et accessible publiquement.
- [ ] Le scénario de démonstration peut être réalisé rapidement dans un navigateur.
- [ ] Le dépôt Git est public.
- [ ] Le README contient la section « Défi CESI — Mascotte ».
- [ ] Le README explique les déclencheurs et les réglages de la mascotte.
- [ ] Une vidéo de démonstration de 1 à 2 minutes est disponible si utile (facultatif).

## 5. Critère central de réussite

La réussite du défi repose sur l’équilibre entre **utilité, personnalité et maîtrise par l’utilisateur** : la mascotte doit intervenir au bon moment, apporter une aide réelle et ne jamais devenir une nuisance.

L’expérience doit pouvoir être comprise et évaluée rapidement, sans installation, à partir de l’application publique et des indications fournies dans le README.
