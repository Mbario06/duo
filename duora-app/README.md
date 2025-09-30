# Duōra mobile – Prototype Expo

Prototype Expo/React Native basé sur le cahier des charges « motivation en binôme ».

## 🚀 Départ rapide

```bash
npm install
npm run start
```

Ouvre ensuite l’app Expo Go (mobile) ou `w` / `i` / `a` pour le web, iOS ou Android.

## 🧱 Structure principale

- `src/context` : état mocké du duo et actions (tasks, objectifs, streak…)
- `src/navigation` : stack + onglets bas (Aujourd’hui, Objectifs, Duo, Profil)
- `src/screens` : écrans fonctionnels alignés sur le cahier des charges
- `src/components` : UI réutilisable (TaskItem, GoalCard, FAB, entête streak)

## ✅ Fonctionnalités couvertes

- Onboarding implicite via données mockées (duo, objectifs, streak actuels)
- Onglet **Aujourd’hui** : to-do perso/duo, streak commun, actions rapides, clôture de journée
- Onglet **Objectifs** : cartes gamifiées, toggle « objectif duo » (activation binôme), suggestions duo
- Onglet **Duo** : streak détaillé (calendrier, fiabilité, parité ⭐, nudges)
  - Streak commune recalculée dès qu’un duo accomplit (les deux membres doivent compléter une tâche duo contribuant au streak le même jour)
- Onglet **Profil** : préférences, notifications, support
- Navigation stack -> détail d’un objectif (progression, tâches liées, historique)
- Floating action button sur Aujourd’hui/Objectifs (ajout tâche/objectif – placeholder action)
- Formulaire d’ajout de tâche (modal) accessible depuis l’onglet Aujourd’hui et le FAB
- Vérification TypeScript (`npx tsc --noEmit`)
- Palette "aura" dorée/orangée centralisée (`src/theme/colors.ts`) appliquée aux écrans et à la barre d’onglets

## 🔭 Pistes suivantes

1. Intégrer stockage persistant + backend temps réel pour synchro duo
2. Ajouter formulaires d’onboarding et création de tâches/objets depuis le FAB
3. Implémenter notifications locales/push (Expo Notifications)
4. Connecter analytics (Amplitude/Segment) pour suivre les KPIs décrits
5. Prévoir thèmes clair/sombre et préférences utilisateur persistées
