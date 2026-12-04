# NeuroEase – From Accessible Reading to Confident Learning

**Making the digital world easier to read, understand, and interact with.**

NeuroEase is an AI-powered digital accessibility platform designed to make reading and learning more approachable for students with dyslexia and people who experience reading difficulties.

It combines a browser extension with a personalised learning dashboard to help users access digital content, understand complex information, and turn what they read into actionable steps.

Our approach follows three simple stages:

**Access → Understand → Act**

Instead of treating accessibility as just changing how text looks, NeuroEase aims to support the broader reading and learning journey.

---

## 1. The Problem Statement

For many students, accessing information on the internet is not as straightforward as it appears.

A webpage may contain lengthy paragraphs, unfamiliar vocabulary, complex sentence structures, and dense academic content. For students with dyslexia and other reading difficulties, these challenges can make reading and understanding digital information more demanding.

Some common challenges include:

- **Reading fatigue:** Long paragraphs and dense text can make it difficult to maintain reading focus.
- **Visual reading difficulties:** Certain fonts, spacing, layouts, and colour combinations may make text harder to follow.
- **Maintaining reading position:** Readers can lose track of their position while moving through lengthy content.
- **Understanding unfamiliar vocabulary:** Academic and technical words can interrupt reading flow.
- **Comprehension difficulties:** Understanding complex passages may require additional explanations and contextual support.
- **Organising information:** Important tasks, instructions, and deadlines can get buried inside lengthy content.

Although several accessibility tools provide individual reading accommodations, students may still need to switch between different tools to read, understand, and organise information.

The challenge is not simply making text readable. It is helping students move from accessing information to understanding and using it.

## 2. Our Solution

NeuroEase brings multiple reading and learning support tools together through an interactive browser extension and a user-controlled dashboard.

The extension provides accessibility and comprehension tools directly on supported webpages, allowing users to interact with content without constantly switching between applications.

The platform is organised around three connected stages:

### Access
Make digital content more comfortable to read through personalised reading preferences, reading focus assistance, and text-to-speech.

### Understand
Help users engage with difficult content through AI-powered explanations and contextual vocabulary assistance.

### Act
Help users identify possible tasks, instructions, and actionable steps from the information they read using ActionMap.

NeuroEase is designed around personalisation. Users can choose which tools they want to use rather than being forced into one reading experience.

---

## 3. Key Features

### A. Reading Preferences

Customise the appearance of webpage text to create a more comfortable reading experience.

Users can adjust:

- Font size
- Font family
- Line height
- Letter spacing
- Reading colour presets

These settings are designed to give readers greater control over how digital text appears.

### B. Reading Ruler

A reading assistance tool that helps users maintain their place while reading.

The ruler provides a visual reading guide across the webpage, helping users focus on a particular line instead of having to track the entire page at once.

### C. Read Aloud

Listen to selected text instead of relying entirely on visual reading.

Read Aloud uses browser speech capabilities to convert text into spoken audio.

It also supports controls for managing speech playback, including pausing and stopping.

### D. AI-Powered Explain

Sometimes reading a paragraph is not enough to understand it.

With Explain, users can select a passage and request a simpler explanation.

The feature is designed to help users:

- Understand difficult sentences.
- Break down complex concepts.
- Interpret unfamiliar academic content.
- Build a clearer understanding of the selected passage.

### E. Enhanced Vocabulary Assistance

Unfamiliar words can interrupt the reading process.

The Vocabulary feature helps users understand selected words through contextual definitions and additional reading assistance.

It includes syllable-level support to make longer or more complex words easier to approach.

### F. ActionMap

Reading information is one thing. Knowing what to do with it is another.

ActionMap analyses selected text and identifies possible actionable information, such as:

- Tasks
- Instructions
- Important steps
- Potential deadlines
- Actionable points

Users can review the extracted information and decide what is relevant to them.

ActionMap is intended to assist with organising information, not automatically make decisions on the user's behalf.

### G. Personalised Dashboard

The NeuroEase dashboard provides a central place for users to access their account and available platform settings.

Depending on the implemented dashboard functionality, users can access their learning resources, preferences, and saved information.

---

## 4. Technology Stack

NeuroEase combines browser technologies, frontend development, backend services, and AI integration.

| Component | Technology |
|---|---|
| Browser Extension | WXT |
| Extension Interface | React |
| Programming Language | TypeScript |
| Browser Platform | Chrome Extension Manifest V3 |
| Extension Styling | CSS |
| Backend | Node.js |
| Database / Authentication | Supabase |
| AI Integration | Backend-integrated AI services |
| Dashboard | React |
| Version Control | Git and GitHub |

The extension uses a content-script-based architecture to provide an interactive interface on supported webpages. Its background service worker handles browser events and extension messaging.

---

## 5. How to Access NeuroEase

### Option 1: Download the Browser Extension

**Step 1:** Visit the NeuroEase GitHub repository:

https://github.com/sahajsrivastava044-spec/neuroease

**Step 2:** Open the Releases section:

https://github.com/sahajsrivastava044-spec/neuroease/releases

**Step 3:** Find the latest NeuroEase release.

**Step 4:** Download the extension ZIP file from the release assets.

**Step 5:** Extract the downloaded ZIP into a folder on your computer.

### Option 2: Access the Dashboard

Visit:

https://neuroease-f6tc-ten.vercel.app/

The dashboard provides access to the available account and platform functionality.

### Backend Service

NeuroEase backend:

https://neuroease-2.onrender.com/

The backend supports the extension's integrated services.

---

## 6. Installing the Chrome Extension

NeuroEase is currently distributed through GitHub Releases rather than the Chrome Web Store.

Follow these steps to install it manually.

**Step 1: Download the ZIP**

Download the latest extension ZIP from the GitHub Releases page.

**Step 2: Extract the ZIP**

1. Locate the downloaded ZIP file.
2. Right-click it.
3. Select **Extract All**.
4. Choose a folder where you want to keep the extension.

Make sure the extracted folder contains `manifest.json` directly inside it.

**Step 3: Open Chrome Extensions**

Open Google Chrome and enter the following address:

`chrome://extensions`

Press Enter.

**Step 4: Enable Developer Mode**

Find the Developer mode toggle in the top-right corner and enable it.

**Step 5: Load NeuroEase**

1. Click **Load unpacked**.
2. Navigate to the folder where you extracted NeuroEase.
3. Select the folder containing `manifest.json`.
4. Click Select Folder.

Chrome should now load NeuroEase.

**Step 6: Pin the Extension**

1. Click the puzzle-piece icon in Chrome's toolbar.
2. Find NeuroEase.
3. Click the pin icon.

You should now be able to access NeuroEase directly from your browser toolbar.

---

## 7. How to Use the NeuroEase Extension

Once installed, open a webpage containing readable text.

The NeuroEase floating toolbox provides access to the available reading and learning assistance features.

### Step 1: Open the Floating Toolbox

1. Open a webpage.
2. Activate NeuroEase using its available extension interface.
3. Open the floating toolbox.
4. Expand it if you need access to more tools.

The toolbox is designed to keep the main reading assistance features accessible while you browse.

### Step 2: Customise Your Reading Experience

Open Reading Preferences.

Try adjusting:

- Font size to make text larger or smaller.
- Font family to find a comfortable typeface.
- Line height to create more vertical space.
- Letter spacing to adjust the distance between characters.
- Colour presets to change the appearance of the reading area.

Experiment with the available settings and choose what feels comfortable.

### Step 3: Use the Reading Ruler

Activate the Reading Ruler from the toolbox.

Move through the webpage while using the visual guide to maintain your reading position.

Disable it whenever you no longer need it.

### Step 4: Listen Using Read Aloud

1. Select the text you want to hear.
2. Open the Read Aloud feature.
3. Start speech playback.
4. Pause or stop playback using the available controls.

This allows you to combine visual reading with auditory assistance.

### Step 5: Understand Difficult Passages with Explain

1. Highlight a sentence or paragraph that you find difficult.
2. Open Explain.
3. Submit the selected passage.
4. Read the generated explanation.

Use this feature when you need additional context or a simpler explanation of complicated material.

Remember that AI-generated explanations may occasionally be inaccurate, so verify important information.

### Step 6: Understand Unfamiliar Words with Vocabulary

1. Select an unfamiliar word.
2. Open Vocabulary.
3. Review its definition and contextual meaning.
4. Use the syllable assistance to approach the word more easily.

This can be especially helpful when reading academic or technical material.

### Step 7: Turn Information into Actions with ActionMap

1. Select a passage containing instructions, tasks, or important information.
2. Open ActionMap.
3. Allow the feature to analyse the selected content.
4. Review the possible tasks, deadlines, and actionable points it identifies.
5. Decide which actions are relevant to you.

ActionMap helps transform lengthy information into a more organised set of possible next steps.

---

## 8. Important Notes and Limitations

NeuroEase is an accessibility-focused learning support tool. It is not a diagnostic or medical product.

Please keep the following limitations in mind:

- Dyslexia affects individuals differently. No single reading configuration works for everyone.
- AI-generated explanations and extracted actions may contain mistakes and should be reviewed.
- Browser extension functionality depends on the webpage and browser environment.
- Chrome's built-in PDF viewer restricts how extensions can access document content. PDF support may therefore vary depending on the document and viewing method.
- Scanned PDFs and image-based documents may require additional text extraction capabilities.
- Some AI-powered features require an internet connection and access to the deployed backend.
- Mathematical accessibility support is an evolving area and should not be interpreted as general-purpose mathematical OCR or equation understanding.

NeuroEase is intended to provide optional support, not replace a user's judgement, learning process, or existing accessibility accommodations.

---

## 9. Meet the Team

NeuroEase was developed by a team of four during **Innovathon 2026**, hosted by Kalvium.

| Team Member | Responsibility |
|---|---|
| Sahaj Srivastava | Browser Extension Development |
| Somya | Frontend Development |
| Payal Vats | Frontend and Backend Development |
| Nirbhay Jakhar | AI and Backend Development |

Connect with our team:

- **Sahaj Srivastava:** [LinkedIn](https://www.linkedin.com/)
- **Somya:** [LinkedIn](https://www.linkedin.com/in/somyavatss/)
- **Payal Vats:** [LinkedIn](https://www.linkedin.com/in/payal-vats-87ab693b5/)
- **Nirbhay Jakhar:** [LinkedIn](https://www.linkedin.com/in/nirbhay-jakhar-0b52103b2/)

---

## 10. Future Scope

NeuroEase is an evolving project. Some areas we would like to explore further include:

- Improved accessibility for mathematical notation and number positioning.
- More flexible PDF accessibility.
- Additional personalisation options.
- Improved learning and comprehension assistance.
- Better organisation of saved learning resources.
- User feedback and usability testing to improve the experience.
- Further accessibility improvements based on real user needs.

Our long-term goal is to make NeuroEase a connected accessibility and learning environment rather than simply another collection of browser tools.

---

## 11. Contributing

We welcome suggestions, feedback, and contributions that can help improve NeuroEase.

If you would like to contribute:

1. Fork the repository.
2. Create a new branch for your changes.
3. Make your improvements.
4. Test your changes.
5. Submit a Pull Request describing what you changed and why.

Repository:

https://github.com/sahajsrivastava044-spec/neuroease

---

## 12. Acknowledgements

We would like to thank Kalvium for organising Innovathon 2026 and providing the opportunity to explore, develop, and present NeuroEase.

We also appreciate everyone working towards a more inclusive and accessible digital learning environment.

**NeuroEase — Access. Understand. Act.**

*Because accessing information should be the beginning of learning, not the biggest obstacle.*
