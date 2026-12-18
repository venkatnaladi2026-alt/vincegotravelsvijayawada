# Vince Go Travels – Updated Website

Static, responsive website for Vince Go Travels, Vijayawada. Built with HTML, CSS and vanilla JavaScript.

## Files
- `index.html` – homepage
- `book-local-taxi.html` – separate local taxi enquiry form
- `styles.css` – responsive styling, parallax and motion effects
- `script.js` – hero/gallery sliders, language toggle, wheel scroll animation and WhatsApp booking
- `assets/` – all local images used by the website

## Latest visual corrections
- Removed the spinning tyre from the hero so it no longer distracts from the headline.
- The alloy wheel appears only in the lower road section. It travels left-to-right as the visitor scrolls, and its rotation is calculated from its travel distance (not random X/Y/Z spinning).
- Dust trails follow the wheel instead of looping independently.
- The photo carousel now contains six replaceable sample fleet images and advances every 4.2 seconds with a smooth crossfade/zoom transition.
- The vehicle cards use six separate high-resolution generated sample photographs: Innova Crysta, Ertiga, Swift Dzire, Thar, luxury sedan and mini bus. They are not screenshots of the supplied reference.
- The user's steering-wheel / road-view image is used as the parallax quote-section background (`assets/steering-parallax.webp`).
- The experience/support/travel stats have been rewritten with clearer typography.
- No vehicle prices are displayed.

## Replace sample vehicle photographs later
When you have your own fleet photos, replace the following files in `assets/` while keeping the same filenames, so no code edits are needed:
- `innova-crysta.webp`
- `ertiga.webp`
- `swift-dzire.webp`
- `mahindra-thar.webp`
- `luxury-car.webp`
- `mini-bus.webp`

Use landscape images (ideally 4:3 or 16:9), with the whole vehicle visible and enough space around it. The carousel and the vehicle cards use these same six files, so both update automatically.

## Run locally
Open `index.html` in a browser. For best results, use a local static server or preview extension.

## Booking behaviour
The booking form opens WhatsApp with the customer's enquiry details. It does not assign drivers, calculate live fares or provide live vehicle tracking.

## Free deployment
This is a static site and can be deployed on a free static hosting provider such as Cloudflare Pages. Upload the entire folder; do not upload only the HTML file.


## Latest V3 interaction updates
- Vehicle photo slideshow advances automatically every 2.8 seconds with a quicker crossfade.
- Hero background slideshow advances every 4.2 seconds.
- Alloy wheel animation replays each time its section re-enters the viewport, whether scrolling down or back up. Leaving the section resets the wheel off-screen for the next pass.


## Optional: Supabase Security (RLS)
By default, `admin.html` uses a quick password (`vince2026`) so you can manage enquiries easily from mobile. If you ever want stricter database-level protection so only authenticated admin users can read/update/delete enquiries while public website visitors can still submit forms:
1. Enable Row Level Security (RLS) on the `enquiries` table in Supabase.
2. Run this SQL in Supabase SQL Editor:
```sql
alter table public.enquiries enable row level security;

create policy "Allow public booking insert"
on public.enquiries for insert
to anon
with check (true);

create policy "Allow authenticated admin full access"
on public.enquiries for all
to authenticated
using (true)
with check (true);
```
3. Create an admin user in Supabase Authentication -> Users and switch `admin.html` login to `db.auth.signInWithPassword(...)`.
