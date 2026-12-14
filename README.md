# Christ Heritage Tabernacle Ministries Website

Official modern, responsive web application for **Christ Heritage Tabernacle Ministries (Ibadan, Nigeria)**.

Built with clean **HTML5**, **CSS3**, **vanilla JavaScript**, and a lightweight **Node.js** server featuring live YouTube stream & sermon auto-synchronization.

---

## Features

- **Minimalist Aesthetic:** Styled with a warm cream and accessible sky blue palette (`#FAF8F5`, `#0284C7`, `#38BDF8`).
- **Live YouTube Auto-Sync:** Video catalog under Messages automatically checks and syncs the newest uploads directly from the [@CHTMIbadanHQ](https://www.youtube.com/@CHTMIbadanHQ) YouTube channel with intelligent liturgical categorization (Sunday Services, Prevailing Prayer, Sermons & Teachings, Conferences & Conventions).
- **Comprehensive Church Directory:** Complete information on church leadership, departments and ministries, annual liturgical calendar, weekly schedule, prayer requests, online giving, and visit planning.
- **High-Performance & Accessible:** Vanilla web stack with zero frontend build dependencies, high-contrast accessible typography, semantic HTML5, and responsive navigation.
- **Embedded Media Lightbox:** Built-in modal video player for exploring sermons on-demand without leaving the site.

---

## Weekly & Monthly Schedule

- **Sundays:** Sunday Service — 8:00 AM to 12:00 PM
- **Mondays:** Evening Prayers — 5:30 PM to 7:00 PM
- **Wednesdays:** Bible Study — 5:30 PM
- **First Saturday of Every Month:** Transformation Hour (Empowerment Program)
- **Second Week of Every Month:** Women Online Prayer
- **Last Saturday of Every Month:** General Online Prayers

---

## Project Structure

```text
├── index.html            # Homepage (Hero cinematic video, weekly gatherings, gateways)
├── about.html            # About the church, statement of faith & leadership
├── ministries.html       # Ministries & fellowship departments
├── events.html           # Full annual events calendar
├── messages.html         # Filterable sermons archive & YouTube live sync
├── give.html             # Online giving, tithes & offerings banking details
├── visit.html            # Location details, map & visitor planning guide
├── prayer.html           # Prayer request submission & counseling info
├── contact.html          # Contact form, direct phone numbers & office hours
├── server.js             # Node.js static file server & YouTube RSS Sync API
├── css/
│   └── styles.css        # Minimalist cream & sky blue stylesheet
└── js/
    ├── main.js           # Core site navigation, mobile drawers & video controls
    ├── video-gallery.js  # Gallery filtering, search, modal player & YouTube sync
    └── videos-data.js    # Curated offline/fallback message archive
```

---

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v16 or higher)

### Run Locally

1. Clone the repository:
   ```bash
   git clone https://github.com/EriMorak7/church-website.git
   cd church-website
   ```

2. Start the local server:
   ```bash
   node server.js
   ```

3. Open your browser and navigate to:
   ```text
   http://localhost:8080/
   ```

---

## Location & Contact

- **Address:** Christ Heritage Bus-Stop, Along Eleyele–Polytechnic Express Road, Eleyele, Ibadan, Oyo State, Nigeria
- **Phone:** +234 803 497 9216 / +234 805 218 1510
- **Email:** christheritagetabernacle@gmail.com
- **YouTube:** [@CHTMIbadanHQ](https://www.youtube.com/@CHTMIbadanHQ)
- **Facebook:** [Christ Heritage Ministries](https://www.facebook.com/ChristHeritageMinistries/)
