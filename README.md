# Accessoires par scène

Application web pour un atelier de théâtre russe: savoir quel accessoire il faut dans chaque scène, qui l’apporte et qui l’emporte.

## Le problème
Les changements de plateau sont parfois confus: chacun est responsable d’accessoires précis, et un même objet sert dans plusieurs scènes ou spectacles.

## Fonctionnalités
- spectacles, scènes et acteurs;
- pour chaque accessoire: qui l’apporte et qui l’emporte;
- alerte quand un objet doit changer de mains en coulisses;
- mode check-list partagé pour préparer un spectacle.

## Technique
HTML, CSS et JavaScript sans framework, base de données PostgreSQL et authentification avec Supabase, hébergement sur GitHub Pages.

La table `scene_props` relie scènes et accessoires: un même objet peut être réutilisé sans être recopié. L’ordre des scènes vient de la colonne `position`, et non de l’identifiant. L’accès aux données est réservé aux comptes connectés (Row Level Security).

## Installation
1. Créer un projet Supabase et exécuter `schema.sql`.
2. Désactiver l’inscription libre et créer les comptes des membres.
3. Renseigner l’URL et la clé publique dans `config.js`.

## Limites et pistes
- tous les membres connectés peuvent tout modifier;
- les changements des autres n’apparaissent pas en temps réel;
- un accessoire nécessaire à deux endroits au même moment n’est pas détecté.

## Mon rôle et l’usage de l’IA
J’ai défini le besoin à partir de mon expérience au théâtre, choisi les fonctionnalités, installé et testé l’application. Le code a été écrit avec l’aide d’une IA (Claude).