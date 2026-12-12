# EduPay — Project Reference for AntiGravity IDE

## Purpose

This document describes the uploaded EduPay project as a **design and functionality reference only**.

**Do not copy the original code.**
Build a new implementation with **HTML + CSS + JavaScript** as the primary technologies and only a few small React components if needed.

The final website should look and behave like EduPay but have cleaner, simpler code suitable for a college project.

---

# Project Identity

**Project Name:** EduPay

**Type:** College Fee Management Website

**Theme:** Premium dark UI

**Style:** Modern fintech + education dashboard.

The interface should feel clean, trustworthy and professional.

---

# Color Theme (Keep Similar)

## Primary Colors

* Background: Near Black (#0B0B0F)
* Surface Cards: Dark Gray (#15161A)
* Secondary Surface: #1E2025
* White Text
* Light Gray Secondary Text
* Purple/Blue accent buttons.
* Soft border colors.

Avoid colorful gradients everywhere.

Use solid dark surfaces.

---

# Typography

Use modern sans-serif fonts.

Examples:

* Inter
* Poppins
* Outfit

Use bold headings and clean readable body text.

---

# Overall Website Structure

## Public Pages

### Landing Page

Sections:

1. Navbar
2. Hero
3. Features
4. Security
5. How EduPay Works
6. Student Benefits
7. Admin Benefits
8. Testimonials
9. FAQ
10. Footer

### Login Page

* Student Login
* Admin Login

### Sign Up Page

Simple registration form.

---

# Navbar

Contains:

* Logo
* Home
* Platform
* Security
* About
* Login
* Sign Up

Sticky navbar.

Smooth scroll.

Simple mobile menu.

---

# Hero Section

Large heading.

Small description.

Two buttons:

* Get Started
* Learn More

Right side illustration/dashboard preview.

No huge animations.

---

# Landing Page Sections

## Features

Cards for:

* Fee Tracking
* Online Payment
* Scholarships
* Notifications
* Receipts
* Admin Dashboard

## Security

Show secure payment badges.

Simple icons.

## How It Works

Four steps.

1. Register
2. View Fees
3. Pay Online
4. Download Receipt

Use timeline/cards.

---

# Student Dashboard

Sidebar navigation.

Dashboard cards showing:

* Total Fees
* Paid Amount
* Pending Amount
* Scholarship
* Due Date

Progress bar for payment completion.

Quick Action buttons.

Recent Transactions.

Upcoming Deadlines.

Notifications card.

---

# Student Pages

## Fee Overview

Display:

* Tuition
* Hostel
* Library
* Exam
* Miscellaneous
* Penalty
* Scholarship
* Total Payable

Use clean table.

## Payment Page

Payment methods:

* UPI
* Card
* Net Banking

Payment amount input.

Payment summary card.

Success modal after payment.

## Payment History

Transaction table.

Status badges.

Receipt button.

## Receipts

Printable receipt card.

Receipt contains:

* Transaction ID
* Date
* Amount
* Student Name
* Semester
* Payment Method

## Scholarships

List scholarship cards.

Application status.

Approved amount.

## Notifications

Cards for updates.

---

# Admin Dashboard

Sidebar.

Dashboard overview cards.

Statistics:

* Students
* Fees Collected
* Pending Fees
* Scholarships
* Transactions

Simple charts only.

No heavy libraries.

---

# Admin Pages

## Student Management

Table with search.

Filters.

View profile.

Edit button.

## Fee Management

Assign fees.

Edit fee structure.

Pending list.

## Payments

Transactions table.

Search.

Filter.

Status badges.

## Scholarships

Approve / Reject.

Add scholarship.

## Penalties

Assign penalty.

Remove penalty.

Reason field.

## Reports

Collection summary.

Pending summary.

Monthly overview.

---

# Sidebar Design

Dark sidebar.

Icons.

Active page highlight.

Collapsible on mobile.

Smooth open/close animation.

---

# Cards

Rounded corners.

Subtle border.

Very soft shadow.

Padding 20–24px.

---

# Tables

Dark tables.

Sticky header optional.

Rounded container.

Colored status pills.

---

# Buttons

Primary accent button.

Secondary outline button.

Hover transition.

No glow.

No bouncing.

---

# Forms

Rounded inputs.

Dark input background.

Light placeholder.

Focus border.

Validation messages.

---

# Icons

Use lightweight icons.

Examples:

* Lucide
* Heroicons
* Font Awesome

Keep icon size consistent.

---

# Animations (Minimal)

Only use:

* Fade In
* Slide Up (small)
* Hover Scale (1.02)
* Button transition
* Sidebar transition
* Modal fade
* Progress bar fill animation

Animation duration:

200–350ms.

Avoid:

* Floating particles
* Parallax
* Large motion
* 3D transforms
* Excessive glass effects

---

# JavaScript Features

Implement with vanilla JavaScript.

Features include:

* Login validation.
* Portal authentication.
* Sidebar toggle.
* Smooth scrolling.
* Payment simulation.
* Fee calculations.
* Search.
* Filter.
* Notifications.
* Modal open/close.
* localStorage persistence.

---

# Small React Usage

Only create reusable components such as:

* DashboardCard
* ProgressCard
* NotificationItem

Maximum 3–5 React components.

Everything else stays HTML/CSS/JS.

---

# Responsive Design

Desktop.

Tablet.

Mobile.

Requirements:

* Sidebar becomes drawer.
* Navbar becomes hamburger.
* Cards stack.
* Tables scroll horizontally.
* Forms resize properly.

---

# Folder Structure

project/

index.html

login.html

signup.html

student-dashboard.html

admin-dashboard.html

css/

style.css

dashboard.css

responsive.css

js/

app.js

auth.js

payments.js

student.js

admin.js

data.js

react/

DashboardCard.jsx

ProgressCard.jsx

assets/

images/

icons/

logo/

---

# Code Style

* Beginner-friendly.
* Separate HTML/CSS/JS files.
* Comment important sections.
* Meaningful variable names.
* No unnecessary complexity.
* No unnecessary libraries.

---

# Final Goal

Recreate the **same EduPay experience**:

* Same dark theme.
* Same page structure.
* Same dashboard layout.
* Same fee-management workflow.
* Same student/admin portal concept.

But make it a **simpler college-level implementation** with smooth UI, minimal animations, HTML/CSS/JS first, and only limited React.
