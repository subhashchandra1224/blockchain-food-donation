# Food-Chain: Complete Technical Documentation
> Generated for AI-assisted continued development
> Project Status: Functional MVP | Network: Hardhat Localhost

---

# 1. PROJECT OVERVIEW

## Project Title
**Food-Chain** — A Blockchain-Powered Food Donation Platform

## Problem Statement
Millions of kilograms of surplus food from restaurants, hotels, and catering services are wasted daily while NGOs and shelters struggle to source food for the underprivileged. The core problems are:
- No transparent, tamper-proof record of food donations
- No incentive mechanism to encourage consistent donor behavior
- No real-time marketplace connecting donors with NGOs
- No verifiable proof of pickup/delivery for accountability
- No trust scoring system to identify reliable donors

## Objectives
1. Create a transparent, blockchain-anchored food donation lifecycle
2. Reward donors with ERC-20 tokens (IMP) upon verified pickup
3. Provide a real-time marketplace for NGOs to discover and claim food
4. Implement a PIN/QR-based pickup verification system
5. Generate downloadable PDF certificates for completed donations
6. Build a leaderboard to gamify and incentivize donor participation
7. Allow admins to verify NGO organizations before they can operate

## Target Users
| Role | Description |
|------|-------------|
| **Donor** | Restaurants, hotels, catering businesses with surplus food |
| **NGO** | Verified non-profit organizations that collect and distribute food |
| **Admin** | Platform administrators who verify NGOs and monitor activity |
| **Guest** | Unauthenticated users who can browse the marketplace and leaderboard |

## Real-World Use Case
A restaurant has 20 kg of surplus food at end of day. They log into Food-Chain,
create a listing (recorded on blockchain), and an NGO nearby sees it on the
marketplace. The NGO claims it (on-chain), arrives for pickup, shows a QR code
and 6-digit PIN to the donor, who confirms the pickup on-chain. The donor
automatically receives 10 IMP tokens as a reward. A PDF certificate is generated
for the NGO's records. The entire chain of custody is immutably recorded.

---

# 2. COMPLETE FEATURE LIST

## 2.1 Authentication Module

### Features
- **User Registration** — Email/password signup with role selection (Donor or NGO)
- **User Login** — JWT-based authentication, token stored in localStorage
- **Role-Based Access Control** — Routes protected by role: `/donor`, `/ngo`, `/admin`
- **MetaMask Wallet Linking** — Connect and sync Ethereum wallet address to user profile
- **Auto Wallet Detection** — On app load, detects existing MetaMask accounts
- **Account Change Listener** — Automatically re-links wallet if user switches MetaMask account
- **NGO Document Upload UI** — Upload field for verification documents (UI present, backend integration point)

### Workflow
```
Register → Select Role (Donor/NGO) → Fill email/password → 
Optionally connect MetaMask wallet → POST /api/auth/register → 
Receive JWT token → Redirect to role dashboard
```
```
Login → POST /api/auth/login → Receive JWT + user object → 
Store in localStorage → Redirect to role dashboard
```

## 2.2 Donor Module

### Features
- **Create Food Listing** — Form with food name, quantity, expiry date/time, description, food type, hours since cooked, image upload
- **Emergency Flag** — Mark a listing as emergency/disaster-relief priority (shown first in marketplace)
- **Recurring Donation** — Mark a listing as daily recurring surplus
- **Pickup Time Window** — Set available-from and available-until times
- **On-Chain Registration** — Every listing calls `addFood()` on the smart contract before saving to DB
- **Dual Write Pattern** — Blockchain transaction confirmed first (`tx.wait()`), then backend POST
- **View My Listings** — Table of all personal donations with status indicators
- **Verify Pickup (PIN)** — 6-digit PIN entry modal that calls `confirmPickup()` on-chain
- **IMP Token Balance** — Live ERC-20 balance read directly from blockchain
- **Trust Score Display** — Shows donor reliability score (0–100)
- **Impact Credits Display** — Shows accumulated IMP tokens in header badge

### Workflow — Create Donation
```
Click "Add Food" → Fill form → Submit → 
  1. Call contract.addFood(name, quantity) → tx.wait()
  2. POST /api/food with FormData (includes image)
  3. Backend saves food with onChainId = contract foodCount
→ Listing appears in marketplace
```

### Workflow — Verify Pickup
```
NGO requests food → Donor sees status "requested" → 
Click "Verify PIN" → Enter 6-digit PIN from NGO →
  1. Call contract.confirmPickup(onChainId) → tx.wait()
  2. PUT /api/food/verify/:id with PIN
  3. Backend verifies PIN hash, updates status to "collected"
  4. Backend mints IMP via contract event / direct call
→ Donor receives 10 IMP tokens, trust score updated
```

## 2.3 NGO Module

### Features
- **Browse Marketplace** — View all available food listings (public, no auth required)
- **Claim Food** — Request a food item via `requestFood()` on-chain + backend PUT
- **View Claim History** — Dashboard showing all claimed donations with status
- **Show PIN Modal** — Display 6-digit PIN and QR placeholder to present to donor
- **Rate Donation** — 1–5 star rating with text review after successful pickup
- **Download PDF Certificate** — Generate and download a jsPDF certificate for completed donations
- **Stats Overview** — Total claims, pending pickups, completed collections

### Workflow — Claim Food
```
Browse Marketplace → Click "Request Item" →
  1. Call contract.requestFood(onChainId) → tx.wait()
  2. PUT /api/food/request/:id
  3. Backend updates status to "requested", generates PIN
→ Item removed from available listings
→ NGO dashboard shows PIN modal
```

### Workflow — Post-Pickup
```
Pickup confirmed by donor → Status becomes "collected" →
NGO can: Rate donation (POST /api/food/review/:id)
       OR Download PDF certificate (client-side jsPDF generation)
```

## 2.4 Admin Module

### Features
- **View All NGOs** — Fetches all NGO accounts from backend
- **Verify NGO** — One-click verification button calls PUT /api/auth/verify-ngo/:id
- **View Recent Donations** — Table of recent donation activity (currently mock data)
- **Analytics Panel** — Bar chart and pie chart visualizations (currently static/mock)
- **Export Button** — UI present for report export (integration point)

### Workflow — NGO Verification
```
Admin logs in → Navigate to NGO tab → 
View list of registered NGOs with verification status →
Click "Verify Now" → PUT /api/auth/verify-ngo/:id →
NGO isVerified flag set to true → NGO can now operate on platform
```

## 2.5 Blockchain Module

### Features
- **Food Registration On-Chain** — `addFood()` stores food name, quantity, donor address, timestamp
- **Food Request On-Chain** — `requestFood()` records NGO address and marks food as requested
- **Pickup Confirmation On-Chain** — `confirmPickup()` marks completion and triggers token minting
- **ERC-20 Token Minting** — 10 IMP tokens minted to donor wallet on each confirmed pickup
- **Impact Credits Mapping** — On-chain counter tracking total credits per donor address
- **Token Balance Query** — Frontend reads live balance via `balanceOf()` on ImpactToken
- **MetaMask Fallback** — Falls back to Hardhat JSON-RPC with test keys when MetaMask absent

### Workflow
```
Deploy ImpactToken → Deploy FoodDonation(tokenAddress) → 
setDonationContract(foodDonationAddress) →
Donor: addFood() → NGO: requestFood() → Donor: confirmPickup() →
  └─ FoodDonation calls impactToken.mintReward(donor, 10e18)
```

## 2.6 Notification Module

### Features
- **In-App Notification Bell** — Header bell icon with unread count badge
- **Notification Dropdown** — Shows title, message, and timestamp per notification
- **Auto-Poll** — Fetches new notifications every 10 seconds via GET /api/notifications
- **Mark as Read** — PUT /api/notifications/read marks all as read on dropdown open

### Workflow
```
Backend creates notification (e.g., food claimed) → 
Frontend polls GET /api/notifications every 10s →
Unread badge appears on bell icon →
User clicks bell → Dropdown opens → PUT /api/notifications/read called →
Badge clears
```

## 2.7 Image Upload Module

### Features
- **Food Image Upload** — Donor can attach an image when creating a food listing
- **Multipart Form Submission** — Image sent as `multipart/form-data` to backend
- **Image Display** — Uploaded image shown as thumbnail in donor dashboard listing rows
- **Fallback Icon** — Package icon shown when no image is available

### Workflow
```
Donor selects image file → Stored in formData.image →
On submit: FormData object built with image appended →
POST /api/food with Content-Type: multipart/form-data →
Backend (Multer/similar) saves file, returns imageUrl →
imageUrl stored in food document, displayed in UI
```

## 2.8 Analytics Module

### Features
- **Admin Stats Cards** — Total users (124), donations (856), impact (4200) — currently hardcoded
- **Bar Chart** — Visual representation of donation trends (static mock bars)
- **Pie Chart** — Donor vs NGO ratio visualization (conic-gradient CSS, static)
- **Leaderboard** — Live donor rankings by impact credits and trust score from backend
- **Total Impact Counter** — "12,450 kg Saved" displayed on leaderboard page (hardcoded)

> Note: Analytics charts are UI scaffolding. Backend integration for live data is a future development point.

---

# 3. SYSTEM ARCHITECTURE

## 3.1 Frontend

**Technology:** React 19, Vite 8, JavaScript (ESM)

**Structure:**
```
client/
├── src/
│   ├── abis/               # Contract ABIs (FoodDonation.json, ImpactToken.json)
│   ├── assets/             # Static assets
│   ├── components/
│   │   └── Header.jsx      # Global nav, wallet connect, notifications
│   ├── pages/
│   │   ├── Landing.jsx     # Public home page
│   │   ├── Auth.jsx        # Login / Register
│   │   ├── DonorDashboard.jsx
│   │   ├── NGODashboard.jsx
│   │   ├── AdminDashboard.jsx
│   │   ├── Marketplace.jsx
│   │   └── Leaderboard.jsx
│   ├── utils/
│   │   ├── blockchain.js   # ethers v6 contract interaction layer
│   │   └── certificate.js  # jsPDF certificate generator
│   ├── App.jsx             # Root: routing, global state, wallet listener
│   └── main.jsx            # React DOM entry point
├── public/
│   ├── favicon.svg
│   └── icons.svg
├── vite.config.js          # Dev server + /api proxy to localhost:5000
└── package.json
```

**State Management:** Local React state + localStorage (no Redux/Zustand)

**Routing:** React Router v7, role-based protected routes via `<Navigate>`

**API Communication:** Axios with JWT in `x-auth-token` header; proxied via Vite to `localhost:5000`

**Blockchain Communication:** ethers v6 `BrowserProvider` (MetaMask) or `JsonRpcProvider` (fallback)

## 3.2 Backend

**Technology:** Node.js + Express (inferred from API structure and proxy target `localhost:5000`)

**API Base URL:** `http://localhost:5000` (proxied as `/api` in dev)

**Middleware:**
- JWT authentication middleware (`x-auth-token` header)
- Multer (file upload handling for food images)
- CORS

**API Groups:**
- `/api/auth` — Registration, login, wallet linking, NGO verification, leaderboard
- `/api/food` — Food CRUD, claim, verify, review, my-listings, my-claims
- `/api/notifications` — Fetch and mark-read notifications

**Backend not included in this workspace** — exists as a separate service at `localhost:5000`

## 3.3 Database Schema Overview

**Database:** MongoDB (inferred from `_id` fields, `createdAt` timestamps, document structure)

**Collections:** Users, Foods, Notifications

(See Section 4 for full schema)

## 3.4 Blockchain Smart Contract Overview

**Network:** Ethereum-compatible (Hardhat localhost, port 8545)

**Contracts:**
- `ImpactToken` — ERC-20 token, deployed first
- `FoodDonation` — Core logic contract, deployed with ImpactToken address

**Contract Addresses (Hardhat default deployment):**
- FoodDonation: `0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512`
- ImpactToken: `0x5FbDB2315678afecb367f032d93F642f64180aa3`

## 3.5 Third-Party Services

| Service | Purpose |
|---------|---------|
| MetaMask | Browser wallet for signing transactions |
| OpenZeppelin Contracts v5 | ERC-20 and Ownable base contracts |
| jsPDF + jspdf-autotable | Client-side PDF certificate generation |
| Lucide React | Icon library |
| Framer Motion | Animation library (installed, available for use) |
| qrcode.react | QR code generation (installed, not yet wired to PIN data) |
| Axios | HTTP client for backend API calls |
| Hardhat | Ethereum development environment and local blockchain node |

---

# 4. DATABASE DESIGN

## 4.1 Users Collection

```
Collection: users

Field            Type        Description
─────────────────────────────────────────────────────────────────
_id              ObjectId    MongoDB auto-generated primary key
name             String      Full name of the user
email            String      Unique email address (login identifier)
password         String      Bcrypt-hashed password
role             String      Enum: "donor" | "ngo" | "admin"
walletAddress    String      Linked Ethereum wallet address (optional)
isVerified       Boolean     NGO verification status (admin-controlled)
impactCredits    Number      Accumulated reward points (off-chain mirror)
trustScore       Number      Donor reliability score (0–100)
createdAt        Date        Account creation timestamp (auto)
updatedAt        Date        Last update timestamp (auto)
```

**Relationships:**
- One User (donor) → Many Foods (as donor)
- One User (ngo) → Many Foods (as ngo/claimer)

## 4.2 Foods Collection

```
Collection: foods

Field              Type        Description
─────────────────────────────────────────────────────────────────
_id                ObjectId    MongoDB primary key
name               String      Food item name (e.g., "Fresh Bread")
quantity           String      Quantity with unit (e.g., "5kg")
description        String      Additional notes / handling instructions
expiryDate         Date        Combined expiry date + time
imageUrl           String      Path/URL to uploaded food image
status             String      Enum: "available" | "requested" | "collected"
onChainId          Number      Maps to foodCount ID in FoodDonation contract
donor              ObjectId    Ref → users (role: donor)
ngo                ObjectId    Ref → users (role: ngo), set on claim
foodType           String      Category of food (default/cooked/raw/etc.)
hoursSinceCooked   Number      Hours elapsed since food was prepared
isEmergency        Boolean     Emergency/disaster-relief priority flag
isRecurring        Boolean     Daily recurring donation flag
availableFrom      String      Pickup window start time (HH:MM)
availableUntil     String      Pickup window end time (HH:MM)
plainPin           String      6-digit pickup verification PIN (plaintext — security risk)
pin                String      Hashed version of PIN for verification
rating             Number      NGO's star rating (1–5) after pickup
review             String      NGO's text review after pickup
aiPrediction       Object      AI safety analysis result (see below)
  ├── consumptionWindow  String   e.g., "Consume within 4 hours"
  └── priorityLevel      String   Enum: "High" | "Medium" | "Low"
createdAt          Date        Listing creation timestamp
updatedAt          Date        Last update timestamp
```

**Relationships:**
- Food.donor → users._id
- Food.ngo → users._id (populated on claim)

## 4.3 Notifications Collection

```
Collection: notifications

Field        Type        Description
─────────────────────────────────────────────────────────────────
_id          ObjectId    MongoDB primary key
user         ObjectId    Ref → users (recipient)
title        String      Short notification heading
message      String      Full notification body
isRead       Boolean     Read status (default: false)
createdAt    Date        Creation timestamp
```

**Relationships:**
- Notification.user → users._id

## 4.4 Entity Relationship Summary

```
users (donor) ──< foods >── users (ngo)
     │                           │
     └──< notifications          └──< notifications
```

---

# 5. SMART CONTRACT DETAILS

## 5.1 ImpactToken.sol

**Inherits:** ERC20 (OpenZeppelin), Ownable (OpenZeppelin)
**Token Name:** ImpactToken | **Symbol:** IMP | **Decimals:** 18

### State Variables
```solidity
address public donationContract;  // Authorized minter address
```

### Functions

| Function | Access | Description |
|----------|--------|-------------|
| `constructor()` | — | Initializes ERC20("ImpactToken","IMP"), sets deployer as owner |
| `setDonationContract(address)` | onlyOwner | Sets the FoodDonation contract as authorized minter |
| `mintReward(address _to, uint256 _amount)` | donationContract only | Mints IMP tokens to donor wallet |
| `balanceOf(address)` | public view | Returns token balance (inherited from ERC20) |
| `decimals()` | public view | Returns 18 (inherited) |
| `name()` | public view | Returns "ImpactToken" |
| `symbol()` | public view | Returns "IMP" |

### Security Note
`mintReward` checks `msg.sender == donationContract` — only the linked FoodDonation contract can mint.

---

## 5.2 FoodDonation.sol

### State Variables
```solidity
uint256 public foodCount;                        // Auto-incrementing food ID
mapping(uint256 => Food) public foods;           // ID → Food struct
mapping(address => uint256) public impactCredits; // Donor address → credit count
ImpactToken public impactToken;                  // Reference to token contract
```

### Food Struct
```solidity
struct Food {
    uint256 id;
    string  name;
    string  quantity;
    address donor;
    address ngo;
    bool    requested;
    bool    completed;
    uint256 timestamp;
}
```

### Functions

| Function | Access | Description |
|----------|--------|-------------|
| `constructor(address _tokenAddress)` | — | Links to deployed ImpactToken |
| `addFood(string name, string quantity)` | public | Creates new Food entry, increments foodCount, emits FoodAdded |
| `requestFood(uint256 _id)` | public | Sets ngo = msg.sender, requested = true, emits FoodRequested |
| `confirmPickup(uint256 _id)` | public ⚠️ | Sets completed = true, increments impactCredits, mints 10 IMP, emits FoodCollected |
| `getFood(uint256 _id)` | public view | Returns full Food struct |
| `getImpactCredits(address _user)` | public view | Returns on-chain credit count for address |

### Events
```solidity
event FoodAdded(uint256 indexed id, string name, address indexed donor);
event FoodRequested(uint256 indexed id, address indexed ngo);
event FoodCollected(uint256 indexed id, address indexed ngo, address indexed donor);
```

### ⚠️ Known Issue: Missing Access Control on confirmPickup
`confirmPickup` has no `require(msg.sender == food.donor)` check. Any address can call it
and trigger token minting. This must be fixed before any public deployment.

**Fix to apply:**
```solidity
function confirmPickup(uint256 _id) public {
    Food storage food = foods[_id];
    require(msg.sender == food.donor, "Only donor can confirm pickup"); // ADD THIS
    require(food.requested, "Food not requested");
    require(!food.completed, "Food already collected");
    // ... rest of function
}
```

## 5.3 On-Chain vs Off-Chain Data

| Data | Storage | Reason |
|------|---------|--------|
| Food name, quantity | On-chain (FoodDonation) | Immutable proof of donation |
| Donor wallet address | On-chain | Trustless attribution |
| NGO wallet address | On-chain | Trustless claim record |
| Requested / Completed flags | On-chain | Tamper-proof state |
| Timestamp of donation | On-chain | Immutable audit trail |
| IMP token balance | On-chain (ERC-20) | Trustless reward |
| Impact credits counter | On-chain (mapping) | Redundant with ERC-20 balance |
| Food description, image | Off-chain (MongoDB) | Large data, not suitable for chain |
| Expiry date, food type | Off-chain (MongoDB) | Mutable operational data |
| User email, password | Off-chain (MongoDB) | PII, not suitable for chain |
| PIN for verification | Off-chain (MongoDB) | Operational secret |
| AI prediction data | Off-chain (MongoDB) | Dynamic computed data |
| Notifications | Off-chain (MongoDB) | Ephemeral messaging |
| Ratings and reviews | Off-chain (MongoDB) | User-generated content |

## 5.4 Blockchain ↔ Backend Bridge

The `onChainId` field in the MongoDB `foods` collection is the critical bridge.

```
Donor calls addFood() → contract increments foodCount to N
Backend stores food document with onChainId = N
NGO calls requestFood(N) → contract updates foods[N]
Backend updates food document by onChainId = N
Donor calls confirmPickup(N) → contract mints tokens
Backend updates food document status to "collected"
```

The frontend always performs the on-chain transaction first, waits for confirmation
(`tx.wait()`), then calls the backend API. This ensures the blockchain is the source
of truth and the backend stays in sync.

---

# 6. API ENDPOINTS

> Base URL: `http://localhost:5000`
> Authentication: `x-auth-token: <JWT>` header required on protected routes

## 6.1 Auth APIs

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | No | Register new user (donor or NGO) |
| POST | `/api/auth/login` | No | Login, returns JWT + user object |
| PUT | `/api/auth/wallet` | Yes | Link/update wallet address for logged-in user |
| PUT | `/api/auth/verify-ngo/:id` | Yes (Admin) | Admin verifies an NGO account |
| GET | `/api/auth/ngos` | Yes (Admin) | Get all NGO accounts |
| GET | `/api/auth/leaderboard` | No | Get donors ranked by impactCredits |

**Register Request Body:**
```json
{ "name": "string", "email": "string", "password": "string", "role": "donor|ngo", "walletAddress": "string" }
```

**Login Response:**
```json
{ "token": "JWT_STRING", "user": { "_id", "name", "email", "role", "walletAddress", "impactCredits", "trustScore" } }
```

## 6.2 Food / Donation APIs

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/food` | No | Get all available food listings (public marketplace) |
| POST | `/api/food` | Yes (Donor) | Create new food listing (multipart/form-data) |
| GET | `/api/food/my-listings` | Yes (Donor) | Get all listings created by logged-in donor |
| GET | `/api/food/my-claims` | Yes (NGO) | Get all food items claimed by logged-in NGO |
| PUT | `/api/food/request/:id` | Yes (NGO) | NGO claims a food item (after on-chain requestFood) |
| PUT | `/api/food/verify/:id` | Yes (Donor) | Donor verifies pickup with PIN (after on-chain confirmPickup) |
| POST | `/api/food/review/:id` | Yes (NGO) | NGO submits star rating and review for a collected item |

**Create Food Request (multipart/form-data fields):**
```
name, quantity, description, expiryDate, foodType, hoursSinceCooked,
isEmergency, availableFrom, availableUntil, isRecurring, image (file)
```

**Verify Pickup Request Body:**
```json
{ "pin": "123456" }
```

**Review Request Body:**
```json
{ "rating": 5, "review": "Excellent quality food, well packaged." }
```

## 6.3 Notification APIs

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/notifications` | Yes | Get all notifications for logged-in user |
| PUT | `/api/notifications/read` | Yes | Mark all notifications as read |

## 6.4 Admin APIs

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/auth/ngos` | Yes (Admin) | List all NGO users |
| PUT | `/api/auth/verify-ngo/:id` | Yes (Admin) | Set NGO isVerified = true |

---

# 7. USER FLOWS

## 7.1 User Registration & Login

```
┌─────────────────────────────────────────────────────────────┐
│ REGISTRATION FLOW                                           │
├─────────────────────────────────────────────────────────────┤
│ 1. User visits /login → clicks "Create an account"         │
│ 2. Selects role: Donor or NGO                               │
│ 3. Fills: name, email, password, confirm password           │
│ 4. Optionally clicks "Connect Wallet" → MetaMask popup      │
│    → wallet address auto-filled in form                     │
│ 5. Clicks Register → POST /api/auth/register                │
│ 6. Server creates user, returns JWT + user object           │
│ 7. JWT stored in localStorage as "token"                    │
│ 8. User object stored in localStorage as "user"             │
│ 9. Redirected to role dashboard (/donor or /ngo)            │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│ LOGIN FLOW                                                  │
├─────────────────────────────────────────────────────────────┤
│ 1. User visits /login                                       │
│ 2. Enters email + password                                  │
│ 3. POST /api/auth/login                                     │
│ 4. Server validates credentials, returns JWT + user         │
│ 5. Stored in localStorage, redirected to dashboard          │
└─────────────────────────────────────────────────────────────┘
```

## 7.2 Donor Creates a Donation

```
1. Donor logs in → navigates to /donor
2. Clicks "Add Food" button → form panel slides open
3. Fills in:
   - Food name (e.g., "Vegetable Curry")
   - Quantity (e.g., "15kg")
   - Expiry date + time (must be future)
   - Hours since cooked
   - Available from/until times
   - Optional: mark as Emergency, mark as Recurring
   - Optional: upload food image
   - Optional: description/instructions
4. Clicks "Submit Donation"
5. Frontend calls: contract.addFood("Vegetable Curry", "15kg")
   → MetaMask popup for transaction signing
   → Waits for tx.wait() (on-chain confirmation)
6. Frontend calls: POST /api/food with FormData
   → Backend saves food document with onChainId = contract.foodCount
   → AI prediction generated server-side (priorityLevel, consumptionWindow)
7. Form closes, listings refresh
8. Food appears in /marketplace for NGOs to see
```

## 7.3 NGO Requests a Pickup

```
1. NGO logs in → navigates to /marketplace (or /ngo)
2. Browses food listings (emergency items shown first)
3. Sees AI safety prediction (consumption window, priority level)
4. Clicks "Request Item" on desired listing
5. Frontend calls: contract.requestFood(item.onChainId)
   → MetaMask popup for transaction signing
   → Waits for tx.wait()
6. Frontend calls: PUT /api/food/request/:id
   → Backend updates food status to "requested"
   → Backend generates 6-digit PIN, stores hashed version
   → Backend creates notification for donor
7. Item disappears from available listings
8. NGO dashboard shows item with "Show PIN" button
```

## 7.4 QR / PIN Verification

```
NGO SIDE:
1. NGO navigates to /ngo dashboard
2. Finds claimed item with status "requested"
3. Clicks "Show PIN" → modal opens showing:
   - QR code placeholder (static, not yet dynamic)
   - 6-digit PIN displayed in individual boxes
   - Instructions to show to donor
4. NGO physically arrives at donor location
5. Shows QR code and reads out PIN to donor

DONOR SIDE:
1. Donor sees item status changed to "requested"
2. Clicks "Verify PIN" → modal opens
3. Enters 6-digit PIN received from NGO
4. Clicks "Confirm Pickup"
5. Frontend calls: contract.confirmPickup(item.onChainId)
   → MetaMask popup for transaction signing
   → tx.wait() — on-chain: marks completed, mints 10 IMP to donor
6. Frontend calls: PUT /api/food/verify/:id with { pin }
   → Backend verifies PIN hash match
   → Updates food status to "collected"
   → Updates donor impactCredits and trustScore
   → Returns updated user object
7. Donor's IMP balance updates in header
8. Item status shows "collected"
```

## 7.5 Donation Completion & Rewards

```
After successful verification:

DONOR receives:
  ✓ 10 IMP ERC-20 tokens (minted on-chain to wallet)
  ✓ +10 impactCredits (on-chain mapping)
  ✓ Updated trustScore (off-chain, backend)
  ✓ Updated leaderboard ranking

NGO receives:
  ✓ Ability to rate the donation (1–5 stars)
  ✓ Ability to leave a text review
  ✓ Ability to download PDF certificate

PDF CERTIFICATE contains:
  - Donor name
  - Food item name and quantity
  - Receiving NGO name
  - Date of donation
  - Blockchain ID (onChainId)
  - AI Impact Category (priorityLevel)
  - Status: "Verified & Collected"
  - Footer: "Verification powered by Blockchain Smart Contracts"
```

---

# 8. TECH STACK

## 8.1 Frontend

| Tool / Library | Version | Purpose |
|----------------|---------|---------|
| React | 19.2.4 | UI framework |
| Vite | 8.0.4 | Build tool and dev server |
| React Router DOM | 7.14.0 | Client-side routing |
| Axios | 1.15.0 | HTTP client for backend API |
| ethers.js | 6.16.0 | Ethereum/blockchain interaction |
| Lucide React | 1.8.0 | Icon components |
| Framer Motion | 12.38.0 | Animation library |
| jsPDF | 4.2.1 | PDF generation (certificates) |
| jspdf-autotable | 5.0.7 | Table plugin for jsPDF |
| qrcode.react | 4.2.0 | QR code component (installed, not yet wired) |

## 8.2 Blockchain

| Tool / Library | Version | Purpose |
|----------------|---------|---------|
| Hardhat | 2.28.6 | Ethereum dev environment |
| Solidity | 0.8.20 | Smart contract language |
| OpenZeppelin Contracts | 5.6.1 | ERC-20, Ownable base contracts |
| hardhat-toolbox | 5.0.0 | Testing, coverage, gas reporting |
| ethers.js | 6.16.0 | Contract deployment scripting |
| Chai | 4.5.0 | Test assertion library |
| TypeChain | 8.3.2 | TypeScript bindings for contracts |

## 8.3 Backend (inferred)

| Tool | Purpose |
|------|---------|
| Node.js | Runtime |
| Express.js | Web framework |
| MongoDB | Database |
| Mongoose | ODM for MongoDB |
| JWT (jsonwebtoken) | Authentication tokens |
| Bcrypt | Password hashing |
| Multer | File upload handling |
| Nodemailer (likely) | Email notifications |

## 8.4 Development Tools

| Tool | Purpose |
|------|---------|
| MetaMask | Browser wallet for testing |
| Hardhat Node | Local Ethereum blockchain (port 8545) |
| Vite Dev Server | Frontend dev server (port 5173) |
| ESLint | Code linting |

---

# 9. DEPLOYMENT SETUP

## 9.1 Local Development Setup

### Prerequisites
- Node.js >= 18
- MetaMask browser extension
- MongoDB running locally or MongoDB Atlas URI
- Three terminal windows

### Step 1 — Start the Blockchain Node
```bash
cd blockchain
npm install
npx hardhat node
# Starts local Ethereum node at http://127.0.0.1:8545
# Prints 20 test accounts with private keys
```

### Step 2 — Deploy Smart Contracts
```bash
# In a new terminal, from blockchain/
npx hardhat run scripts/deploy.js --network localhost

# Expected output:
# ImpactToken deployed to: 0x5FbDB2315678afecb367f032d93F642f64180aa3
# FoodDonation deployed to: 0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512
# Linked FoodDonation to ImpactToken successfully.
```

> If contract addresses differ from the hardcoded values in `client/src/utils/blockchain.js`,
> update FOOD_DONATION_ADDRESS and IMPACT_TOKEN_ADDRESS in that file.

### Step 3 — Start the Backend Server
```bash
# Backend is a separate project (not in this workspace)
# Expected to run at http://localhost:5000
cd <backend-directory>
npm install
npm run dev
```

### Step 4 — Start the Frontend
```bash
cd client
npm install
npm run dev
# Starts at http://localhost:5173
# /api requests proxied to http://localhost:5000
```

### Step 5 — Configure MetaMask
```
1. Open MetaMask → Add Network:
   Network Name: Hardhat Local
   RPC URL: http://127.0.0.1:8545
   Chain ID: 31337
   Currency: ETH

2. Import a test account using private key from hardhat node output
   (Account #0 is the deployer/admin)
   (Account #1 is used as donor fallback)
   (Account #2 is used as NGO fallback)
```

## 9.2 Contract ABI Sync

After redeploying contracts, copy the updated ABIs to the frontend:
```bash
# From blockchain/
cp artifacts/contracts/FoodDonation.sol/FoodDonation.json ../client/src/abis/
cp artifacts/contracts/ImpactToken.sol/ImpactToken.json ../client/src/abis/
```

> Note: The frontend ABIs currently only expose a subset of functions.
> The full ABI from artifacts includes all events and functions needed for
> event listening. Replace the stripped ABIs with the full artifact files.

## 9.3 Environment Variables (Recommended)

Create `client/.env`:
```
VITE_FOOD_DONATION_ADDRESS=0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512
VITE_IMPACT_TOKEN_ADDRESS=0x5FbDB2315678afecb367f032d93F642f64180aa3
VITE_RPC_URL=http://127.0.0.1:8545
```

Then update `blockchain.js` to use `import.meta.env.VITE_FOOD_DONATION_ADDRESS`.

## 9.4 Production Deployment Considerations

| Concern | Action Required |
|---------|----------------|
| Private keys in blockchain.js | Remove entirely — production must use MetaMask only |
| Hardhat localhost network | Deploy to a public testnet (Sepolia) or mainnet |
| Contract addresses | Update to deployed testnet/mainnet addresses |
| Backend | Deploy to cloud (Railway, Render, AWS, etc.) |
| Frontend | Build with `npm run build`, deploy to Vercel/Netlify |
| MongoDB | Use MongoDB Atlas for production database |
| CORS | Configure backend CORS for production frontend domain |
| PIN security | Hash PIN before storing, never return plainPin in API response |
| confirmPickup access control | Add `require(msg.sender == food.donor)` before deploying |

---

# 10. FUTURE SCOPE

## 10.1 Smart Contract Improvements
- **Fix confirmPickup access control** — Add donor-only restriction (critical)
- **Remove redundant impactCredits mapping** — Use ERC-20 balance as single source of truth
- **Add events to ImpactToken** — Emit events on mintReward for frontend listeners
- **Upgrade to event-driven frontend** — Replace polling with ethers `contract.on("FoodAdded", ...)` listeners
- **Multi-sig pickup confirmation** — Require both donor and NGO to sign for higher security
- **Deploy to public testnet** — Sepolia or Polygon Mumbai for real-world testing

## 10.2 Frontend Improvements
- **Wire qrcode.react** — Generate real QR codes from PIN + food ID data
- **Live analytics** — Replace hardcoded admin stats with real backend data
- **Real-time updates** — Replace 5-second polling with WebSocket or contract event listeners
- **NGO document upload** — Complete the file upload flow in Auth.jsx for NGO verification
- **Leaderboard total** — Fetch actual total kg saved from backend instead of hardcoded value
- **Framer Motion animations** — Leverage the installed library for page transitions

## 10.3 Backend Improvements
- **AI food safety scoring** — Integrate a real ML model for consumption window prediction
- **Email notifications** — Send emails on food claimed, pickup confirmed, etc.
- **PIN security** — Never return plainPin; use one-way hash comparison only
- **Pagination** — Add pagination to marketplace and dashboard listing APIs
- **Search and filter** — Backend-side filtering by food type, location, quantity

## 10.4 New Features
- **Geolocation matching** — Match NGOs with nearby donors using coordinates
- **Recurring donation scheduler** — Auto-create listings for recurring donations
- **Donor analytics dashboard** — Charts showing personal donation history over time
- **NGO impact reports** — Monthly PDF reports for NGOs showing total food collected
- **Multi-token rewards** — Different token amounts based on food quantity or priority level
- **Mobile app** — React Native version for field NGO workers
- **IPFS image storage** — Store food images on IPFS for decentralized storage
- **DAO governance** — Let IMP token holders vote on platform rules

---

# APPENDIX: KEY FILES REFERENCE

| File | Purpose |
|------|---------|
| `blockchain/contracts/FoodDonation.sol` | Core donation lifecycle smart contract |
| `blockchain/contracts/ImpactToken.sol` | ERC-20 reward token contract |
| `blockchain/scripts/deploy.js` | Deployment script (3-step: token → contract → link) |
| `blockchain/hardhat.config.js` | Hardhat config (Solidity 0.8.20, localhost network) |
| `client/src/utils/blockchain.js` | ethers v6 abstraction layer, contract addresses |
| `client/src/utils/certificate.js` | jsPDF certificate generator |
| `client/src/App.jsx` | Root component, routing, global state, wallet listener |
| `client/src/components/Header.jsx` | Nav, wallet connect, notifications, IMP balance |
| `client/src/pages/DonorDashboard.jsx` | Donor: create listings, verify pickup, view IMP balance |
| `client/src/pages/NGODashboard.jsx` | NGO: view claims, show PIN, rate, download certificate |
| `client/src/pages/Marketplace.jsx` | Public food board, NGO claim flow |
| `client/src/pages/AdminDashboard.jsx` | NGO verification, analytics (partial mock) |
| `client/src/pages/Leaderboard.jsx` | Donor rankings by impact credits |
| `client/src/abis/FoodDonation.json` | ABI for FoodDonation contract (frontend use) |
| `client/src/abis/ImpactToken.json` | ABI for ImpactToken contract (read-only subset) |
| `client/vite.config.js` | Vite config with /api proxy to localhost:5000 |

---

*Documentation generated: May 2026*
*Project: Food-Chain | Version: MVP 1.0*
*Blockchain: Hardhat Localhost (Chain ID 31337)*
*Frontend: React 19 + Vite 8 | Contracts: Solidity 0.8.20*
