# NeuralPet — AI-Powered Virtual Pet

![Python](https://img.shields.io/badge/Python-3.12-blue)
![React](https://img.shields.io/badge/React-19-61DAFB)
![FastAPI](https://img.shields.io/badge/FastAPI-Backend-009688)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-18-336791)
![Three.js](https://img.shields.io/badge/Three.js-3D-black)
![AI](https://img.shields.io/badge/AI-Reinforcement%20Learning-purple)
![Status](https://img.shields.io/badge/Status-Core%20Development%20Complete-brightgreen)

## About NeuralPet

NeuralPet is an AI-powered interactive 3D virtual pet application
that learns from its owner's commands, interactions and feedback.

Unlike traditional virtual pet applications that rely entirely on
predefined behavior, NeuralPet uses reinforcement learning to
adapt its command responses based on previous training experiences.

The project combines artificial intelligence, interactive 3D
environments, offline speech recognition and full-stack web
development to create a personalized virtual pet experience.

Its broader vision is to help children and adults understand
responsible pet ownership through interactive learning.

---
## 🌐 Live Demo

**Try NeuralPet:** [Launch Live Application](https://neuralpet-frontend.onrender.com)

NeuralPet is deployed using Render and Supabase.

- **Frontend:** React, Vite and Three.js — Render
- **Backend:** Python and FastAPI — Render
- **Database:** PostgreSQL — Supabase
- **Deployment:** Automatic deployment through GitHub

### Important Notes

- The backend may take approximately 50–60 seconds to wake up after inactivity.
- AI-powered manual training is available in the live version.
- Voice recognition is currently available in the local version only.
- Create a free account to adopt, care for and train your virtual pet.

## Key Features

### Virtual Pet Adoption

- Secure user registration and login.
- Personalized pet adoption.
- Custom pet name, gender and color selection.
- Golden Retriever as the currently supported breed.
- Individual pet profiles and persistent progress.

### Interactive 3D Environment

- Interactive 3D virtual dog.
- Indoor living environment.
- Outdoor backyard environment.
- Neighborhood walking environment.
- Animated pet movement and interactions.
- Body-part-specific reactions to petting.
- Interactive food bowls, toys and resting areas.

### Pet Care and Wellness

- Feeding and drinking.
- Sleeping and playing.
- Walking and exercise.
- Interactive toilet and cleaning system.
- Inventory-based care activities.
- Experience points and level progression.

The application tracks eight major pet statistics:

| Statistic | Description |
|-----------|-------------|
| Health | Overall physical wellness |
| Happiness | Emotional well-being |
| Hunger | Need for food |
| Thirst | Need for water |
| Energy | Available energy |
| Cleanliness | Hygiene level |
| Bond | Relationship with the owner |
| Stress | Emotional discomfort |

### AI-Powered Pet Training

NeuralPet uses a Q-learning-based reinforcement learning engine
to improve its responses through owner feedback.

Supported training commands:

- Sit
- Stay
- Come
- Jump
- Fetch
- Roll Over
- Shake
- Lie Down
- Spin
- Speak

Training features include:

- Exploration and exploitation.
- Reward-based learning.
- Persistent learned behaviors.
- Command success-rate tracking.
- Training mastery calculation.
- Training session recovery.
- Animated responses to selected actions.

### Offline Voice Recognition

NeuralPet integrates Vosk speech recognition to recognize
spoken training commands.

- Offline speech processing.
- Microphone-based command recognition.
- Automatic training command selection.
- Integration with the reinforcement learning engine.
- No paid speech recognition API required.

Voice recognition currently uses the microphone connected
to the computer running the backend.

### Virtual Economy and Pet Shop

- Earn virtual coins through care and training.
- Purchase pet care products.
- Automatic inventory updates.
- Persistent coin balance.
- Insufficient balance validation.
- Transaction-safe inventory and balance updates.

Available products include:

- Puppy Food
- Training Treats
- Pet Shampoo
- Cleaning Wipes

---

## Artificial Intelligence and Machine Learning

NeuralPet implements reinforcement learning using a
Q-learning-based approach.

The virtual pet selects actions, receives feedback and
updates its learned action values over time.

### Learning Workflow

```mermaid
flowchart TD
    A[Owner Gives Command] --> B[AI Learning Engine]
    B --> C{Action Selection}
    C --> D[Exploration]
    C --> E[Exploitation]
    D --> F[Pet Performs Action]
    E --> F
    F --> G[Owner Provides Feedback]
    G --> H[Reward Calculation]
    H --> I[Update Q-Value]
    I --> J[Store Learned Behavior]
    J --> B
```

### Q-Learning Formula

The general Q-learning update formula is:

$$
Q(s,a) \leftarrow Q(s,a) + \alpha
[r + \gamma \max Q(s',a') - Q(s,a)]
$$

Where:

- **s** — Current state or command.
- **a** — Selected action.
- **r** — Received reward.
- **α** — Learning rate.
- **γ** — Discount factor.
- **Q(s,a)** — Learned value of an action.

NeuralPet currently treats individual training attempts as
terminal learning episodes, so future-state rewards are zero
during these updates.

### Learning Configuration

| Parameter | Value |
|-----------|-------|
| Learning Rate | 0.2 |
| Discount Factor | 0.9 |
| Initial Exploration Rate | 0.8 |
| Minimum Exploration Rate | 0.1 |
| Exploration Decay | 0.97 |

### Reward System

| Feedback | Reward |
|----------|--------|
| Correct action with treat | +10 |
| Correct action with praise | +5 |
| Correct action without reward | 0 |
| Incorrect action | -1 |

Learned action values are stored in PostgreSQL, allowing
the pet to retain its training progress across sessions.

---

## Technology Stack

### Frontend

- React.js
- JavaScript
- Vite
- HTML5
- CSS3
- Three.js
- React Three Fiber
- React Three Drei
- React Router
- Axios
- Lucide React
- Recharts

### Backend

- Python 3.12
- FastAPI
- Uvicorn
- SQLAlchemy
- Pydantic
- JWT Authentication
- Argon2 Password Hashing

### Artificial Intelligence

- Reinforcement Learning
- Q-Learning
- Epsilon-Greedy Action Selection
- Reward-Based Learning
- Vosk Speech Recognition
- SoundDevice

### Database

- PostgreSQL
- Relational Database Design
- Foreign Key Relationships
- Database Constraints
- Transaction Management

### Development Tools

- Visual Studio Code
- Git
- GitHub
- Swagger UI
- PostgreSQL Command Line Tools
- npm
- Python Virtual Environment

---

## System Architecture

```mermaid
flowchart TD
    U[User] --> F[React Frontend]
    F --> T[Three.js 3D Environment]
    F --> A[FastAPI REST API]
    A --> S[Authentication and Services]
    S --> DB[(PostgreSQL Database)]
    S --> AI[Reinforcement Learning Engine]
    AI --> DB
    A --> V[Vosk Voice Recognition]
    M[Local Microphone] --> V
    V --> A
```

NeuralPet follows a modular architecture that separates
the user interface, business logic, database operations
and artificial intelligence components.

---

## Project Structure

```text
NeuralPet/
│
├── ai_engine/
│   ├── q_learning.py
│   ├── voice_recognition.py
│   └── models/                 # Download separately
│
├── client/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── services/
│   │   └── three/
│   ├── package.json
│   └── vite.config.js
│
├── server/
│   ├── config/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── schemas/
│   ├── services/
│   ├── utils/
│   └── main.py
│
├── database/
│   ├── schema.sql
│   └── seed.sql
│
├── tests/
├── .env.example
├── .gitignore
├── requirements.txt
└── README.md
```

---

## Database Design

NeuralPet uses PostgreSQL with 20 relational database tables.

| Table | Purpose |
|-------|---------|
| users | User accounts and coin balance |
| pets | Adopted pet profiles |
| pet_species | Supported animal species |
| pet_breeds | Available pet breeds |
| pet_stats | Pet wellness statistics |
| pet_personalities | Pet personality attributes |
| care_activities | Care activity records |
| pet_commands | Supported training commands |
| training_sessions | Training session records |
| training_attempts | Individual training attempts |
| learned_behaviors | Learned Q-values and behaviors |
| pet_memories | Pet memory data structure |
| inventory | User-owned pet products |
| shop_items | Purchasable products |
| achievements | Achievement definitions |
| pet_achievements | Pet achievement records |
| educational_lessons | Educational content structure |
| learning_progress | Educational progress structure |
| pet_health_records | Healthcare records |
| pet_care_schedules | Scheduled care activities |

Some tables provide foundations for future features that
are not yet fully integrated into the user interface.

---

## Installation and Local Setup

### Prerequisites

Make sure the following software is installed:

- Python 3.12
- Node.js and npm
- PostgreSQL
- Git
- A working microphone for voice recognition

### 1. Clone the Repository

```bash
git clone https://github.com/kiran-singh7298/NeuralPet.git
cd NeuralPet
```

### 2. Create a Python Virtual Environment

```powershell
py -3.12 -m venv .venv
.\.venv\Scripts\Activate.ps1
```

### 3. Install Backend Dependencies

```powershell
python -m pip install -r requirements.txt
```

### 4. Configure Environment Variables

Create a local `.env` file:

```powershell
Copy-Item .env.example .env
```

Update the PostgreSQL password and JWT secret in `.env`
according to your local environment.

Never upload the actual `.env` file to GitHub.

### 5. Set Up PostgreSQL

Create a database named:

```sql
CREATE DATABASE neuralpet_db;
```

Import the database schema and reference data using psql:

```powershell
psql -U postgres -d neuralpet_db -v ON_ERROR_STOP=1 -f database/schema.sql

psql -U postgres -d neuralpet_db -v ON_ERROR_STOP=1 -f database/seed.sql
```

If psql is not available in your PATH, use the full path
to the PostgreSQL executable.

### 6. Download the Voice Recognition Model

The Vosk model is excluded from GitHub because it contains
large downloadable model files.

Download the English model:

[Vosk Small English Model](https://alphacephei.com/vosk/models/vosk-model-small-en-us-0.15.zip)

Extract the model into:

```text
ai_engine/models/vosk-model-small-en-us-0.15/
```

Alternatively, use PowerShell:

```powershell
New-Item -ItemType Directory -Force .\ai_engine\models

curl.exe -L --fail "https://alphacephei.com/vosk/models/vosk-model-small-en-us-0.15.zip" -o ".\ai_engine\models\vosk-model.zip"

Expand-Archive -Path ".\ai_engine\models\vosk-model.zip" -DestinationPath ".\ai_engine\models"

Remove-Item ".\ai_engine\models\vosk-model.zip"
```

### 7. Start the Backend

From the project root:

```powershell
python -m uvicorn server.main:app --reload --host 127.0.0.1 --port 8000
```

Backend URL:

http://127.0.0.1:8000

API documentation:

http://127.0.0.1:8000/docs

### 8. Start the Frontend

Open another terminal:

```powershell
cd client
npm install
npm run dev
```

Frontend URL:

http://localhost:5173

---

## API Modules

| Module | Responsibility |
|--------|----------------|
| Authentication | Registration and login |
| Users | User account information |
| Pets | Adoption and pet profiles |
| Care | Care activities and wellness statistics |
| Inventory | User-owned products |
| Training | AI training and reinforcement learning |
| Voice | Offline speech recognition |
| Shop | Virtual purchases and coin balance |
| Healthcare | Healthcare records and schedules |

Interactive API documentation is available through Swagger UI.

---

## Security Features

- Argon2 password hashing.
- JWT-based authentication.
- Protected API endpoints.
- User-specific pet ownership validation.
- Input validation using Pydantic.
- Environment-based secret configuration.
- Database integrity constraints.
- Transaction-safe virtual purchases.

---

## Testing and Verification

The following areas were tested during development:

- User registration and authentication.
- Pet adoption and profile management.
- Pet care and wellness updates.
- Interactive 3D environments.
- Walking and pet interactions.
- AI training and reward calculations.
- Training session recovery.
- Offline voice recognition.
- Virtual coin rewards.
- Shop purchases and inventory updates.
- Data persistence.
- Python compilation and dependency checks.
- Frontend production build.

---


## Screenshots

### Main Dashboard
Monitor pet health, happiness, energy, bonding, and daily care activities.

![NeuralPet Dashboard](screenshots/dashboard.png)

### Pet Adoption
Adopt and personalize your virtual pet.

![Pet Adoption](screenshots/adoption.png)

### Interactive 3D Indoor Room
Interact with your pet through feeding, sleeping, playing, and grooming.

![Indoor Room](screenshots/indoor-room.png)

### Backyard Environment
Explore the outdoor environment and manage your pet's daily needs.

![Backyard](screenshots/backyard.png)

### Neighborhood Walking
Experience interactive walks with your virtual pet.

![Neighborhood Walking](screenshots/walking.png)

### AI-Powered Training
Train your pet using reinforcement learning, voice commands, and reward-based feedback.

![AI Training](screenshots/training.png)

### Pet Shop
Purchase food, treats, and grooming supplies using earned virtual coins.

![Pet Shop](screenshots/shop.png)


## Future Enhancements

- Additional animal species and breeds.
- More realistic 3D models and animations.
- Computer vision and gesture recognition.
- Advanced pet memory and personality adaptation.
- Interactive educational lessons.
- Expanded healthcare and grooming interfaces.
- Achievement and badge system.
- Advanced learning analytics.
- Browser-based microphone integration.
- Cloud deployment and mobile optimization.

---

## Project Status

The core application has been implemented and tested
in a local development environment.

NeuralPet is currently a locally running portfolio project
and is not deployed as a public production service.

---

## Developer

**Kiran Kumari**

MCA Student | Full-Stack Developer | AI Enthusiast

GitHub: [kiran-singh7298](https://github.com/kiran-singh7298)

---

## Project Vision

NeuralPet explores how artificial intelligence can make
virtual companions more interactive, adaptive and engaging.

The long-term goal is to combine technology, entertainment
and education to encourage responsible pet ownership and
create meaningful human-computer interactions.

---

**NeuralPet — A virtual companion that learns with you.**