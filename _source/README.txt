Kenny Michael | Portfolio
The update ZIP overlays the prior Kenny-Portfolio-Tagline release only. For a clean install use Kenny-Portfolio-Pro.zip.
Vercel: deploy the extracted root files and assets folder, excluding _source. Keep index.html at the root. Content and admin use the existing hosted backend. Manage content at https://kenny-michael-editorial.thekenmichael.chatgpt.site/admin
To rebuild the hosted source, copy frontend files and assets to _source/web and run npm run build from _source. The platform supplies authentication and the storage binding. User-uploaded content stays on the service, this is not a storage backup.
The project URLs and social previews are static snapshots; update them for future major editorial changes. The portfolio also fetches live admin content.
QA: 9 widths from 320 to 1920px, simulated API checks, production build, local link audit, interactive browser checks. No Lighthouse scores measured. No production admin writes tested.
FlyMSG: source images document dashboard states, subscription and onboarding. No previous dashboard version or in-context LinkedIn/Gmail screenshots supplied.