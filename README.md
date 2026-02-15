# AI Goal Planner

Transform your big goals into actionable, time-based roadmaps with AI-powered planning and calendar integration.

![AI Goal Planner](https://img.shields.io/badge/AI-Powered-blue)
![License](https://img.shields.io/badge/license-MIT-green)

## 🎯 Features

- **AI-Powered Planning**: Uses Claude AI to break down complex goals into structured, actionable phases
- **Smart Timeframes**: Automatically distributes tasks across your specified timeframe
- **Calendar Export**: Export your plan as an `.ics` file for Google Calendar, Outlook, or Apple Calendar
- **User Accounts**: Simple login system to save and manage multiple goal plans
- **Beautiful UI**: Modern, responsive design with smooth animations
- **Privacy-First**: All data stored locally in your browser using localStorage

## 🚀 Live Demo

Visit the live application: [https://YOUR-USERNAME.github.io/AntiG/](https://YOUR-USERNAME.github.io/AntiG/)

## 📋 Setup Instructions

### 1. Get an Anthropic API Key

1. Visit [console.anthropic.com](https://console.anthropic.com/)
2. Sign up or log in to your account
3. Navigate to API Keys section
4. Create a new API key
5. Copy the key (starts with `sk-ant-...`)

### 2. Deploy to GitHub Pages

#### Option A: Use This Repository

1. Fork this repository
2. Go to your repository Settings
3. Navigate to Pages (under Code and automation)
4. Under "Build and deployment":
   - Source: Deploy from a branch
   - Branch: `main` / `(root)`
5. Click Save
6. Wait a few minutes for deployment
7. Visit `https://YOUR-USERNAME.github.io/AntiG/`

#### Option B: Create New Repository

1. Create a new GitHub repository
2. Clone it locally:
   ```bash
   git clone https://github.com/YOUR-USERNAME/YOUR-REPO-NAME.git
   cd YOUR-REPO-NAME
   ```
3. Copy the `index.html` file to your repository
4. Commit and push:
   ```bash
   git add index.html
   git commit -m "Add AI Goal Planner"
   git push origin main
   ```
5. Enable GitHub Pages in repository settings (see Option A, steps 2-7)

### 3. Using the Application

1. Open the deployed site
2. Click "Set API Key" and enter your Anthropic API key
3. (Optional) Login with a username to save your plans
4. Enter your goal and optional timeframe
5. Click "Generate Action Plan"
6. View your structured plan with phases and tasks
7. Export to calendar or save for later

## 🔒 Privacy & Security

- **API Key**: Your API key is stored only in your browser's localStorage and never sent anywhere except directly to Anthropic's API
- **User Data**: All plans and user data are stored locally in your browser
- **No Backend**: This is a fully client-side application with no server or database

> ⚠️ **Important**: Do not commit your API key to the repository. The application prompts users to enter their own API key.

## 🛠️ Technology Stack

- **Frontend**: React 18 (via CDN)
- **Styling**: Tailwind CSS
- **Icons**: Lucide Icons
- **AI**: Anthropic Claude API
- **Storage**: Browser localStorage
- **Hosting**: GitHub Pages

## 📝 How It Works

1. User enters a goal and optional timeframe
2. Application sends request to Claude AI with structured prompt
3. Claude generates a detailed plan with phases, tasks, and tips
4. Plan is displayed with expandable phases
5. Users can export to calendar format (.ics file)
6. Plans are automatically saved to localStorage (if logged in)

## 🎨 Features in Detail

### Goal Planning
- Enter any goal (e.g., "Learn Spanish", "Run a marathon", "Start a business")
- Specify optional timeframe (e.g., "6 months", "1 year")
- AI generates 3-6 phases with specific tasks

### Calendar Integration
- Export plans as .ics files
- Compatible with Google Calendar, Outlook, Apple Calendar
- Automatically schedules phases and individual tasks
- Smart duration parsing from AI-generated timeframes

### User Management
- Simple username-based login (no passwords required)
- Save unlimited plans
- View plan history with creation dates
- Delete old plans

## 🤝 Contributing

Contributions are welcome! Feel free to:
- Report bugs
- Suggest new features
- Submit pull requests

## 📄 License

MIT License - feel free to use this project for personal or commercial purposes.

## 🙏 Acknowledgments

- Built with [Claude](https://www.anthropic.com/claude) by Anthropic
- Icons by [Lucide](https://lucide.dev/)
- Styling by [Tailwind CSS](https://tailwindcss.com/)

## 📧 Support

If you encounter any issues or have questions, please open an issue on GitHub.

---

**Made with ❤️ using AI**
