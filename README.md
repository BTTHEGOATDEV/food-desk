# FoodDesk — Restaurant Management System

FoodDesk is a modern restaurant operations web application built for Nigerian hospitality workflows (demonstrated with **Buka & Ember Kitchen**, Victoria Island, Lagos). It unifies front-of-house service, kitchen ticket dispatching, floor-plan seating, menu engineering, stock tracking, and revenue reporting in a single responsive workspace.

## Features

- **Service Dashboard**: Live today's sales (`₦`), total & pending/completed orders, average order value, table occupancy breakdown, hourly sales trend chart, and popular dishes.
- **Orders & POS**: Create, edit, and delete orders across Dine-in, Takeaway, and Delivery; adjust quantities, apply percentage or fixed Naira discounts, add kitchen notes, and calculate VAT & service charges automatically.
- **Kitchen Display System (KDS)**: High-contrast 3-column kitchen pass board (*New Orders*, *Preparing*, *Ready for Pickup*) with live ticking elapsed timers, dish-by-dish plating check-off, kitchen instructions callouts, and one-tap status progression.
- **Table Floor Plan**: Architectural zone layout (*Main Dining Hall*, *Terrace Lounge*, *Private Courtyard*) with table shapes, seating capacities, live status changes (*Available*, *Occupied*, *Reserved*, *Cleaning*), and direct order assignment.
- **Menu & Categories**: 28 seeded Nigerian dishes across 6 categories (*Starters*, *Main Dishes*, *Rice Dishes*, *Grills*, *Drinks*, *Desserts*) with food photography, Naira pricing, availability toggles, and full add/edit/delete support.
- **Reservations, Guests & Staff**: Table booking management with one-click guest seating, guest profiles with live spending & order history, and staff roster with role/station assignments and duty status toggles.
- **Inventory & Reports**: Par-level stock alerts, quick restock/consume adjustments, period-based revenue & category analytics, staff activity, and CSV report export.
- **Settings**: Editable restaurant profile, opening hours, VAT/service charge rates, Naira (`₦`) currency formatting, and a live thermal receipt preview.

## Tech Stack

- **React 19** + **Vite**
- **Tailwind CSS v4**
- **Lucide React** icons
- **TypeScript**

## Setup & Development

1. Install dependencies:
   ```bash
   npm install
   ```
2. Start the development server:
   ```bash
   npm run dev
   ```
3. Build for production:
   ```bash
   npm run build
   ```
