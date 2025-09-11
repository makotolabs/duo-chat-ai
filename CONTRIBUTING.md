# Contributing to Duo Chat AI

Thank you for your interest in contributing to Duo Chat AI! We want to make it easy and effective for everyone to participate in the development of this project.

## Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [Development Setup](#development-setup)
- [How to Contribute](#how-to-contribute)
- [Reporting Issues](#reporting-issues)
- [Submitting Pull Requests](#submitting-pull-requests)
- [Code Review Process](#code-review-process)
- [Testing Guidelines](#testing-guidelines)
- [Style Guidelines](#style-guidelines)
- [Community](#community)

## Code of Conduct

This project follows our [Code of Conduct](CODE_OF_CONDUCT.md) to ensure a safe and friendly environment for everyone. Please read and follow these guidelines. All contributors are expected to adhere to the Contributor Covenant Code of Conduct.

## Getting Started

### Prerequisites

Before starting development, please ensure you have the following:

- **Node.js** (version 18.0.0 or higher)
- **npm** or **yarn** package manager
- **Git** for version control
- **Code Editor** (VS Code recommended with TypeScript and React extensions)

### First Time Setup

1. **Fork the repository** on GitHub
2. **Clone your fork** to your local machine:
   ```bash
   git clone https://github.com/YOUR_USERNAME/duo-chat-ai.git
   cd duo-chat-ai
   ```

3. **Add upstream remote**:
   ```bash
   git remote add upstream https://github.com/makotolabs/duo-chat-ai.git
   ```

## Development Setup

### Installation

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Start development server**:
   ```bash
   npm run dev
   ```

3. **Open your browser** and navigate to `http://localhost:5173`

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build project for production
- `npm run preview` - Preview production build
- `npm run lint` - Check code style and errors
- `npm run lint:fix` - Automatically fix linting issues
- `npm run format` - Format code with Prettier
- `npm run format:check` - Check if code is formatted correctly
- `npm run type-check` - Check TypeScript types
- `npm test` - Run tests (currently placeholder - manual testing required)

### Project Structure

```
src/
├── components/          # React components
│   ├── ui/             # Reusable UI components (Radix UI)
│   └── ...             # Feature-specific components
├── hooks/              # Custom React hooks
├── lib/                # Utility functions และ configurations
├── types/              # TypeScript type definitions
├── styles/             # CSS และ Tailwind configurations
└── main.tsx            # Application entry point
```

## How to Contribute

### Types of Contributions

We welcome various types of contributions:

- 🐛 **Bug fixes** - Fix issues and problems
- ✨ **New features** - Add new functionality
- 📚 **Documentation** - Improve documentation
- 🎨 **UI/UX improvements** - Enhance interface and user experience
- 🧪 **Tests** - Add or improve tests
- 🔧 **Refactoring** - Improve code structure

### Workflow

1. **Check existing issues** - See if there are related issues already
2. **Create or comment on an issue** - Describe what you want to do
3. **Wait for approval** - Wait for maintainers to approve the changes
4. **Create a branch** - Create a feature branch from main
5. **Make changes** - Develop according to your plan
6. **Test thoroughly** - Test your changes manually (no automated tests yet)
7. **Submit pull request** - Submit PR with clear description

## Reporting Issues

### Bug Reports

When you find a bug, please use the [Bug Report Template](.github/ISSUE_TEMPLATE/bug_report.md) and include the following information:

- **Clear description** - Describe the problem clearly
- **Steps to reproduce** - Steps to reproduce the issue
- **Expected behavior** - What you expected to happen
- **Actual behavior** - What actually happened
- **Screenshots** - Screenshots if applicable
- **Environment details** - OS, browser, Node.js version

### Feature Requests

For new features, please use the [Feature Request Template](.github/ISSUE_TEMPLATE/feature_request.md) and describe:

- **Problem description** - The problem you want to solve
- **Proposed solution** - Your suggested solution
- **Alternatives considered** - Other alternatives you've considered
- **Additional context** - Any additional information

## Submitting Pull Requests

### Before Submitting

- ✅ Ensure code passes linting (`npm run lint`)
- ✅ Format code with Prettier (`npm run format`)
- ✅ Check TypeScript types (`npm run type-check`)
- ✅ Test functionality in development mode
- ✅ Test production build (`npm run build`)
- ✅ Update relevant documentation (if applicable)

### PR Guidelines

1. **Use descriptive title** - Use a title that clearly describes the changes
2. **Fill out PR template** - Complete the [PR Template](.github/PULL_REQUEST_TEMPLATE.md)
3. **Link related issues** - Link to related issues
4. **Keep changes focused** - Each PR should have a single purpose
5. **Write clear commit messages** - Use commit messages that describe the changes

### Commit Message Format

Use conventional commits format:

```
type(scope): description

[optional body]

[optional footer]
```

**Types:**
- `feat`: new feature
- `fix`: bug fix
- `docs`: documentation changes
- `style`: changes that don't affect logic (formatting, semicolons, etc.)
- `refactor`: code refactoring
- `test`: adding or modifying tests
- `chore`: maintenance tasks

**Examples:**
```
feat(chat): add message history persistence
fix(ui): resolve button alignment issue in mobile view
docs(readme): update installation instructions
```

## Code Review Process

### Review Criteria

Code reviews will consider:

- **Functionality** - Code works as intended
- **Code quality** - Good structure, readable and maintainable
- **Performance** - No performance issues
- **Security** - No security vulnerabilities
- **Testing** - Adequate manual testing (automated tests not yet implemented)
- **Documentation** - Complete and accurate documentation

### Review Process

1. **Automated checks** - CI/CD will run automated checks
2. **Peer review** - Maintainers or other contributors will review
3. **Address feedback** - Make changes based on received feedback
4. **Final approval** - Wait for approval from maintainers
5. **Merge** - PR will be merged into main branch

### Response Time

- **Initial response**: within 48 hours (goal)
- **Detailed review**: within 1 week (goal)
- **Follow-up**: within 24 hours after receiving fixes (goal)

## Testing Guidelines

### Testing Strategy

**Note: Automated testing is not yet implemented. Manual testing is currently required.**

Future testing strategy will include:
- **Unit tests** - Test functions and components individually
- **Integration tests** - Test component interactions
- **E2E tests** - Test important user workflows

### Manual Testing Guidelines

Since automated tests are not yet implemented, please follow these manual testing guidelines:

- **Test core functionality** - Verify that main features work as expected
- **Test edge cases** - Try unusual inputs and scenarios
- **Cross-browser testing** - Test in different browsers (Chrome, Firefox, Safari)
- **Responsive testing** - Test on different screen sizes (mobile, tablet, desktop)
- **Error handling** - Test error scenarios and edge cases
- **Performance** - Check for any performance issues or memory leaks
- **Accessibility** - Test with keyboard navigation and screen readers when possible

### Manual Testing Checklist

```bash
# 1. Install and start development server
npm install
npm run dev

# 2. Manual testing checklist:
# ✅ All modified functionality works correctly
# ✅ No console errors or warnings
# ✅ Responsive design works on different screen sizes
# ✅ Cross-browser compatibility (Chrome, Firefox, Safari)
# ✅ Keyboard navigation works
# ✅ No broken links or missing resources
# ✅ Production build works: npm run build && npm run preview

# 3. Code quality checks
npm run lint
npm run format:check
npm run type-check
```

## Style Guidelines

### Code Style

We use **ESLint** and **Prettier** to maintain consistent code style:

- **Indentation**: 2 spaces
- **Quotes**: Single quotes for JavaScript/TypeScript
- **Semicolons**: Required
- **Trailing commas**: Use in multiline objects/arrays
- **Print width**: 80 characters

Run `npm run lint` to check linting, `npm run lint:fix` to auto-fix linting issues, and `npm run format` to format code with Prettier.

### TypeScript Guidelines

- Use **strict mode** - Enable strict type checking
- **Explicit types** - Specify types explicitly when necessary
- **Interface over type** - Use interfaces for object shapes
- **Avoid any** - Avoid using `any` type

### React Guidelines

- Use **functional components** with hooks
- **Custom hooks** - Extract reusable logic into custom hooks
- **Props interface** - Define interfaces for component props
- **Meaningful names** - Use descriptive names for components and variables

### CSS/Styling Guidelines

- Use **Tailwind CSS** as primary styling solution
- **Component-scoped styles** - Use CSS modules or styled-components when necessary
- **Responsive design** - Design for multiple screen sizes
- **Accessibility** - Consider accessibility in design decisions

## Community

### Communication Channels

- **GitHub Issues** - For bug reports and feature requests
- **GitHub Discussions** - For questions and general discussions
- **Pull Requests** - For code reviews and change discussions

### Getting Help

If you need assistance:

1. **Check existing documentation** - Read available documentation
2. **Search existing issues** - Look for similar issues
3. **Ask in discussions** - Ask questions in GitHub Discussions
4. **Create an issue** - Create a new issue if you can't find answers

### Recognition

We value all contributors:

- **Contributors list** - Names will appear in README and release notes
- **Special mentions** - Significant contributions will receive special recognition
- **Maintainer opportunities** - Regular contributors may be invited to become maintainers

---

Thank you again for contributing! Your participation helps make Duo Chat AI better for everyone 🚀

If you have additional questions, please create an issue or start a discussion in GitHub Discussions.