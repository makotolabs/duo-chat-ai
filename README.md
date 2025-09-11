# Duo Chat AI

<div align="center">

[![License](https://img.shields.io/badge/License-Apache%202.0-blue.svg)](https://opensource.org/licenses/Apache-2.0)
[![Node.js](https://img.shields.io/badge/Node.js-18%2B-green.svg)](https://nodejs.org/)
[![React](https://img.shields.io/badge/React-18.3.1-blue.svg)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.5.3-blue.svg)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-5.4.8-purple.svg)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-3.4.13-blue.svg)](https://tailwindcss.com/)

**An open-source dual AI chat interface built with React & Tailwind, optimized for modern web apps.**

*AI • Chatbot • Dual Chat • AI-to-AI Conversation • Multi-Agent System • Agent-to-Agent Chat • Conversational Agents • Dialogue Simulation • LLM • OpenAI Hackathon 2025 • React • TypeScript • Tailwind CSS • Radix UI • Vite • vLLM • Ollama • Open Source*

</div>

---

## 🎯 Quick Links

| 🔗 **Links** | 📋 **Description** |
|-------------|-------------------|
| 🌐 **[Live Demo](https://duo-chat-ai.netlify.app/)** | Experience the full functionality in your browser |
| 📹 **[Demo Video](https://www.youtube.com/@MakotoLabs)** | 3-minute demonstration |
| 🏆 **[Devpost Submission](https://openai.devpost.com/)** | OpenAI Hackathon 2025 entry |

> Beta Preview — Actively evolving. Desktop is stable; mobile may still have minor issues (UI, long-chat performance).

---

## 📚 About This Project

This project was originally created for the **[OpenAI Hackathon 2025](https://openai.devpost.com/)** on Devpost. It demonstrates a modern dual AI chat interface designed for seamless user experience, strong developer workflow, and scalable integration with local and cloud-based LLMs.

### 🧠 Model & Weights

- **Models:** `openai/gpt-oss-20b` (local use), optional `gpt-oss-120b` for larger scale  
- **Weights:** Available on Hugging Face (MXFP4) & Ollama-ready  
- **Why gpt-oss:** Open weights, commercial use, offline/air-gapped friendly  
- **Integration:** Works with any OpenAI-compatible `/v1/*` endpoint


### 🧩 Technical Architecture

| **Component** | **Technology** | **Description** |
|---------------|----------------|-----------------|
| **Models** | `gpt-oss-20B` (configurable) | Primary AI model with flexible configuration |
| **Multi-Model Routing** | Configurable Endpoints | Each agent can connect to a different local backend (e.g. 20B vs 120B) for cross-model dialogue |
| **Inference** | vLLM, Ollama, LM Studio | OpenAI-compatible `/v1/*` endpoints |
| **Frontend** | React 18 + Vite + Tailwind CSS | Modern, responsive user interface |
| **Components** | Radix UI | Accessible and customizable UI components |
| **Architecture** | Dual-agent pipeline | Streaming, JSON mode, function calling |
| **Privacy** | Local-first approach | No server-side storage, data stays on device |


### ✅ Demo Features

- 🎯 Interactive chat interface
- ⚡ Real-time message handling  
- 🌙 Theme switching (Light/Dark)
- 📱 Responsive design testing
- 🧩 Component showcase

---

## 🌍 Impact / For Humanity

### Support for Research & Innovation 🔬 
Scientists, researchers, and students can leverage dual agents to generate multiple formulations of hypotheses, problem statements, or explanations. One agent can propose a theory while the other critiques or reframes it—sparking new insights and accelerating discovery.

### Education & Language Learning 📝 
Duo Chat AI simulates interactive roles such as teacher vs student or explainer vs challenger. Learners can watch dual perspectives, compare reasoning styles, and build deeper understanding. This creates an interactive classroom experience that works even offline.

### Human-Centered AI Debate 💬 
The AI-to-AI conversation is designed to model critical thinking. By observing two agents reason, agree, or disagree, people learn how to approach problems from multiple angles—fostering debate culture, media literacy, and analytical skills.

### Accessibility & Inclusion ♿ 
Dual agents can provide contrasting explanations—one simplified, one technical—helping people with different backgrounds or learning needs. This adaptive dialogue supports cognitive, linguistic, and educational accessibility.

### Entertainment & Creativity 🎭 
Beyond productivity, Duo Chat AI offers a playful side—two agents can improvise stories, debate in-character, or perform role-based dialogues for fun and inspiration. This makes it a powerful tool for creative writing, storytelling, and interactive entertainment.

### Open Knowledge, Everywhere 🌐 
Duo Chat AI runs locally via Ollama, vLLM, or LM Studio, making it a portable knowledge companion for NGOs, schools, and communities worldwide—ensuring access to AI-powered learning even in low-connectivity regions.

---

## ✨ Key Features

<table>
<tr>
<td width="33.33%" valign="top">

### 🤖 AI Conversation
- **Dual Chat Interface** - Multiple AI conversation streams
- **Smart Message Handling** - Intelligent processing & response
- **Context Awareness** - Maintains conversation context
- **Chat Export & Backup** - History preservation
- **Multi-Model Debate** — Run 20B vs 120B simultaneously with separate endpoints

</td>
<td width="33.33%" valign="top">

### 🎨 User Interface
- **Modern UI Design** - Beautiful, responsive Tailwind CSS
- **Radix UI Components** - Accessible & customizable
- **Theme Support** - Dark/light mode transitions
- **Responsive Design** - All device sizes supported

</td>
<td width="33.33%" valign="top">

### ⚡ Developer Experience
- **Fast Development** - Vite-powered lightning speed
- **TypeScript Support** - Full type safety
- **Form Handling** - React Hook Form + Zod validation
- **Hot Module Replacement** - Instant updates

</td>
</tr>
</table>

## 🎭 Multi-Model Conversations

Duo Chat AI allows each agent to be configured with a **separate model endpoint**.  
Example setup:
- **Agent A** → `gpt-oss-20B` (fast, lightweight reasoning)
- **Agent B** → `gpt-oss-120B` (deep, heavyweight reasoning)

This enables:
- 🔀 **Cross-model debates** — 20B vs 120B exchange perspectives
- ⚖️ **Hybrid performance** — balance speed and depth in one interface
- 🎯 **Creative exploration** — compare how models with different sizes approach the same prompt


## 📸 Visual Showcase

### 🖥️ Main Interface & Themes

#### Main Chat Interface
![Main Chat Interface](./docs/screenshots/main-interface.jpeg)
*Dual chat interface with modern design and responsive layout*

#### Dark Mode Support  
![Dark Mode](./docs/screenshots/dark-mode.jpeg)
*Beautiful dark theme for comfortable nighttime usage*

### ⚙️ Configuration & Management

#### Agent Configuration
![Agent Settings](./docs/screenshots/agent-setting.jpeg)
*Comprehensive agent configuration panel for fine-tuning AI behavior*

#### Settings Management
![Settings Interface](./docs/screenshots/setting.jpeg)
*Robust settings panel with detailed and flexible configuration options*

### 👥 Persona & Chat Features

#### Persona Management
![Persona Interface](./docs/screenshots/persona.jpeg)
*Create and manage AI personas with custom settings and personalities*

![Persona Edit](./docs/screenshots/persona-edit.jpeg)
*Easy-to-use persona editing interface with real-time preview*

#### Duo Chat Experience
![Duo Chat](./docs/screenshots/dou.jpeg)
*Seamless dual AI conversation interface with synchronized messaging*

![Duo Chat Edit](./docs/screenshots/dou-edit.jpeg)
*Interactive editing capabilities for ongoing conversations*

### 📱 Responsive Design

![Responsive Design](./docs/screenshots/mobile.jpg)
*Beta Preview — Seamless experience across all devices*


## 🚀 Getting Started

### 📋 Prerequisites

| **Requirement** | **Version** | **Download** |
|----------------|-------------|--------------|
| Node.js | 18.0.0+ | [nodejs.org](https://nodejs.org/) |
| npm | 9.0.0+ | Included with Node.js |

### ⚡ Quick Installation

```bash
# 1. Clone the repository
git clone https://github.com/makotolabs/duo-chat-ai.git
cd duo-chat-ai

# 2. Install dependencies
npm install

# 3. Start development server
npm run dev

# 4. Open browser at http://localhost:5173
```

## 🏠 Local AI Setup

<div align="center">

**Run Duo Chat AI with local AI backends for complete privacy and offline operation**

</div>

Choose your preferred local AI backend:

<details>
<summary><strong>🔧 vLLM Setup</strong></summary>

### Installation & Configuration

```bash
# Install vLLM
pip install vllm

# Start server with CORS
vllm serve openai/gpt-oss-20b \
  --host 0.0.0.0 \
  --port 8000 \
  --cors-allow-origin="http://localhost:5173" \
  --cors-allow-methods="GET,POST,PUT,DELETE,OPTIONS" \
  --cors-allow-headers="Content-Type,Authorization"
```

**Duo Chat AI Configuration:**
- API Endpoint: `http://localhost:8000/v1`
- Model: openai/gpt-oss-20b 

</details>

<details>
<summary><strong>🦙 Ollama Setup</strong></summary>

### Installation & Configuration

```bash
# Install Ollama
# Download from ollama.ai or use:
curl -fsSL https://ollama.ai/install.sh | sh

# Set CORS (Windows PowerShell)
$env:OLLAMA_ORIGINS="http://localhost:5173"

# Set CORS (macOS/Linux)
export OLLAMA_ORIGINS="http://localhost:5173"

# Start server and pull model
ollama serve
ollama pull gpt-oss:20b

# Run model
ollama run gpt-oss:20b

```

**Duo Chat AI Configuration:**
- API Endpoint: `http://localhost:11434/v1`
- Model: gpt-oss-20b

</details>

<details>
<summary><strong>🎛️ LM Studio Setup</strong></summary>

### Installation & Configuration

1. **Download:** Get LM Studio from [lmstudio.ai](https://lmstudio.ai)

2. **Setup:**
   - Open LM Studio
   - Download and load your preferred model
   - Go to "Local Server" tab
   - Enable "Apply Template" and "CORS"
   - Set CORS origin to `http://localhost:5173`
   - Start server (default port: 1234)

**Duo Chat AI Configuration:**
- API Endpoint: `http://localhost:1234/v1`
- Model: openai/gpt-oss-20b

</details>

<details>
<summary><strong>🔧 CORS Troubleshooting</strong></summary>

If you encounter CORS issues:

1. **Check browser console** for specific error messages
2. **Verify CORS settings** in your AI server configuration  
3. **Development browser flags** (testing only):
   ```bash
   chrome --disable-web-security --user-data-dir=/tmp/chrome_dev
   ```
4. **Use CORS proxy** like `cors-anywhere` for testing

</details>


## 🛠️ Development Guide

### 📜 Available Scripts

| **Command** | **Description** |
|-------------|-----------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run preview` | Preview production build |
| `npm run lint` | Run ESLint |
| `npm run lint:fix` | Fix ESLint issues automatically |
| `npm run type-check` | Run TypeScript type checking |
| `npm run clean` | Clean build directory |

### 📁 Project Structure

```
src/
├── 🧩 components/     # Reusable UI components
├── 🔄 contexts/       # React contexts  
├── 🪝 hooks/          # Custom React hooks
├── 📚 lib/           # Utility functions & configurations
├── 🎯 providers/     # Context providers
├── 📱 App.tsx        # Main application component
└── 🚀 main.tsx       # Application entry point
```

## 🏗️ Tech Stack

<table>
<tr>
<td width="50%" valign="top">

### 🎨 Frontend
- **[React](https://reactjs.org/)** - UI library
- **[TypeScript](https://www.typescriptlang.org/)** - Type safety
- **[Tailwind CSS](https://tailwindcss.com/)** - Utility-first CSS
- **[Radix UI](https://www.radix-ui.com/)** - Accessible components

</td>
<td width="50%" valign="top">

### ⚡ Development
- **[Vite](https://vitejs.dev/)** - Build tool & dev server
- **[React Hook Form](https://react-hook-form.com/)** - Form handling
- **[Zod](https://zod.dev/)** - Schema validation
- **[Lucide React](https://lucide.dev/)** - Icon library

</td>
</tr>
</table>


## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guidelines](CONTRIBUTING.md) for details.

### 🚀 Quick Contribution Steps

```bash
# 1. Fork & clone the repository
git clone https://github.com/your-username/duo-chat-ai.git

# 2. Create feature branch
git checkout -b feature/amazing-feature

# 3. Make changes & commit
git commit -m 'Add amazing feature'

# 4. Push & create PR
git push origin feature/amazing-feature
```

---

## 📄 License

This project is licensed under the Apache License 2.0 - see the [LICENSE](LICENSE) file for details.

## 🔗 Links

- [Homepage](https://duo-chat-ai.netlify.app/)
- [Issues](https://github.com/makotolabs/duo-chat-ai/issues)
- [Contributing](CONTRIBUTING.md)
- [Code of Conduct](CODE_OF_CONDUCT.md)

## 📞 Support

If you have any questions or need help, please:

1. Check the [Issues](https://github.com/makotolabs/duo-chat-ai/issues) page
2. Create a new issue if your question hasn't been answered
3. Follow our [Contributing Guidelines](CONTRIBUTING.md) for bug reports and feature requests

---

<div align="center">

> *"Duo Chat AI is not just a chatbot—it's a stage for AI-to-AI dialogue that empowers learning, creativity, and research worldwide"*

**Made with ❤️ by [Makoto Labs](https://github.com/makotolabs)**

*Star ⭐ this repository if you find it helpful!*

</div>