# SAMSAR 🏡

<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:00C853,100:00BFA5&height=260&section=header&text=SAMSAR&fontSize=70&fontColor=ffffff&animation=fadeIn&fontAlignY=35&desc=Plateforme%20Immobilière%20Moderne%20au%20Maroc%20🇲🇦&descAlignY=55&descSize=18" />

<br/>

<p align="center">
  <img src="https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB&labelColor=0A0E17" alt="React" />
  <img src="https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white&labelColor=0A0E17" alt="TypeScript" />
  <img src="https://img.shields.io/badge/NestJS-E0234E?style=for-the-badge&logo=nestjs&logoColor=white&labelColor=0A0E17" alt="NestJS" />
  <img src="https://img.shields.io/badge/SQLite-003B57?style=for-the-badge&logo=sqlite&logoColor=white&labelColor=0A0E17" alt="SQLite" />
  <img src="https://img.shields.io/badge/Google%20Maps-4285F4?style=for-the-badge&logo=googlemaps&logoColor=white&labelColor=0A0E17" alt="Google Maps" />
</p>

<p>
  <img src="https://img.shields.io/badge/Status-Production%20Ready-00C853?style=flat-square" />
  <img src="https://img.shields.io/badge/Architecture-SaaS-00C853?style=flat-square" />
  <img src="https://img.shields.io/badge/Version-5.0.0-00C853?style=flat-square" />
  <img src="https://img.shields.io/badge/License-MIT-00C853?style=flat-square" />
</p>

</div>

---

# 📋 Table des Matières

* 🎯 Aperçu
* ✨ Fonctionnalités
* 🏗️ Architecture
* 🛠️ Stack Technique
* 🚀 Installation
* 👥 Rôles Utilisateurs
* 📡 API & Backend
* 📂 Structure du Projet
* 🤝 Contribution
* 📄 Licence

---

# 🎯 Aperçu

<div align="center">

```text
┌─────────────────────────────────────────────────────────────┐
│  ███████╗ █████╗ ███╗   ███╗███████╗ █████╗ ██████╗         │
│  ██╔════╝██╔══██╗████╗ ████║██╔════╝██╔══██╗██╔══██╗        │
│  ███████╗███████║██╔████╔██║███████╗███████║██████╔╝        │
│  ╚════██║██╔══██║██║╚██╔╝██║╚════██║██╔══██║██╔══██╗        │
│  ███████║██║  ██║██║ ╚═╝ ██║███████║██║  ██║██║  ██║        │
│  ╚══════╝╚═╝  ╚═╝╚═╝     ╚═╝╚══════╝╚═╝  ╚═╝╚═╝  ╚═╝        │
│                                                             │
│         🏡 IMMOBILIER DIGITAL AU MAROC 🇲🇦                  │
└─────────────────────────────────────────────────────────────┘
```

### Votre plateforme immobilière moderne au Maroc

**SAMSAR** est une plateforme SaaS immobilière permettant aux utilisateurs de rechercher, publier et gérer des biens immobiliers grâce à une interface moderne, rapide et intuitive.

</div>

---

# 🎯 Aperçu du Projet

SAMSAR est une solution web complète développée avec React, NestJS et SQLite.

La plateforme met en relation :

* Acheteurs
* Locataires
* Vendeurs
* Agents immobiliers
* Administrateurs

Elle permet une gestion centralisée des biens immobiliers avec géolocalisation via Google Maps.

---

# ✨ Fonctionnalités Principales

## 🏠 Gestion Immobilière

* Création d'annonces
* Modification d'annonces
* Suppression d'annonces
* Upload d'images
* Consultation des détails

## 🗺️ Google Maps

* Affichage des biens sur carte
* Géolocalisation
* Recherche par emplacement
* Visualisation interactive

## 🔐 Authentification

* Inscription
* Connexion
* JWT Authentication
* Gestion des rôles

## ❤️ Favoris

* Sauvegarde des biens
* Gestion des favoris
* Consultation rapide

## 📊 Dashboard Agent

* Gestion des propriétés
* Gestion du profil
* Suivi des statistiques

## ⚙️ Administration

* Gestion des utilisateurs
* Gestion des annonces
* Gestion des agents
* Contrôle du contenu

---

# 🏗️ Architecture

```text
Frontend (React + TypeScript)
            │
            ▼
      REST API
            │
            ▼
Backend (NestJS)
            │
            ▼
      SQLite DB
            │
            ▼
 Google Maps API
```

---

# 🛠️ Stack Technique

## Frontend

* React 18
* TypeScript
* Vite
* React Router
* Tailwind CSS
* Axios

## Backend

* NestJS
* TypeScript
* JWT
* REST API

## Base de Données

* SQLite

## Services

* Google Maps API
* Geolocation API

## Outils

* Git
* GitHub
* Docker

---

# 🚀 Installation

## Cloner le projet


## Frontend

```bash
cd frontend

npm install

npm run dev
```

## Backend

```bash
cd backend

npm install

npm run start:dev
```

---

# 👥 Rôles Utilisateurs

## 👤 Utilisateur

* Rechercher des biens
* Ajouter aux favoris
* Consulter les détails
* Contacter les agents

## 🏢 Agent Immobilier

* Publier des annonces
* Modifier des annonces
* Supprimer des annonces
* Consulter les statistiques

## 👑 Administrateur

* Gérer les utilisateurs
* Gérer les annonces
* Valider les agents
* Superviser la plateforme

---

# 📡 API & Backend

Modules principaux :

```text
Auth Module
Users Module
Properties Module
Agents Module
Favorites Module
Maps Module
Admin Module
```

---

# 📂 Structure du Projet

```text
samsar/
│
├── frontend/
│   ├── src/
│   ├── public/
│   └── package.json
│
├── backend/
│   ├── src/
│   ├── prisma/
│   └── package.json
│
└── README.md
```

---

# 🤝 Contribution

```bash
Fork
 ↓
Create Branch
 ↓
Commit Changes
 ↓
Open Pull Request
```

---

# 📄 Licence

Ce projet est distribué sous licence MIT.

---

<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:00BFA5,100:00C853&height=120&section=footer&text=Merci%20pour%20votre%20visite%20!&fontSize=30&fontColor=ffffff&animation=fadeIn" />

### 🇲🇦 Développé avec passion par Ismail Alaoui

🏡 Plateforme SaaS Immobilière Moderne

</div>
