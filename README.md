# Keerthi Kowshik | Portfolio

Extract the ZIP first. Open index.html in your browser to preview the site. Keep the fonts folder and all other files together.

## Publish on Vercel from Windows

1. Install Node.js LTS from https://nodejs.org/ if you do not have it.
2. In File Explorer, open the extracted folder containing index.html and vercel.json. Type cmd in the address bar and press Enter.
3. Run the command below. Approve the Vercel CLI installation if prompted, sign in and follow the prompts to create a new project. Use the current folder as your project root.

    npx vercel@latest --prod

4. Open the production URL that Vercel returns. Check the photo and résumé links before sharing it on LinkedIn.

You can also push these files to a GitHub repository and import the repository at https://vercel.com/new. You may use a private repository. Keep vercel.json in the project root.

## What you can edit

- index.html contains the introduction, professional links, skills, experience and course details.
- certificates contains three Udemy images, the School of AI PDF and its portrait preview. Keep this folder with the site so the previews and PDF work offline. The gallery scrolls from right to left and pauses on hover or keyboard focus. Use the controls to pause, resume or move one card at a time. You can also swipe or drag. Reduced motion starts the gallery paused. The gallery uses a dark display filter. The Original link opens the unchanged image, and the PDF and Udemy links open the source documents.
- art contains the four 3D illustrations for the work highlights. Use the arrows, dots, swipe or keyboard to change slides. The play button starts automatic playback.
- style.css controls the design and mobile layout.
- main.js controls navigation, the work highlights, scrolling and motion preferences, the scrolling skills bar, certificate animations, gallery controls and the copy email button.
- keerthi-kowshik.png is the framed portrait. portfolio.jpg is the social link preview.
- mark.svg is the blue and silver continuous delivery logo used in the header and browser tab.
- cloudrick.webp is the company logo in the Experience section. The page applies a blue and silver palette to the original file.
- Keerthi-Kowshik.pdf is the original public résumé. Both buttons use this file. It includes a phone number, banking client and employer-specific objective. To update it, replace this file with a new PDF of the same name.
- fonts contains the local web fonts and their licenses.

The Vercel build runs node build.mjs and writes the website to dist. There are no third-party packages to install for the build. It uses Vercel's production domain for the sharing metadata. For a custom domain, set SITE_URL to its HTTPS address in Vercel and redeploy.

Vercel CLI guide https://vercel.com/docs/cli/deploy
