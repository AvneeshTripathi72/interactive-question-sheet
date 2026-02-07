## 🚀 Getting Started

This application requires a Data API to fetch question information. Follow the instructions in the [Getting Started](#-getting-started-1) section to set up your environment variables.

---

## ✨ Features

- **Dynamic Data Fetching**: Questions and topics are synchronized with the official SDE sheet API.
- **Interactive UI**:
  - **Clickable Titles**: Click any problem title to open it directly on platforms like LeetCode, GeekForGeeks, or CodeStudio.
  - **Action Controls**: Dedicated **Edit** and **Delete** buttons for each question within an organized "Actions" column.
  - **Drag-and-Drop**: Reorder topics and questions to customize your study plan.
- **Progress Tracking**:
  - Visual progress bars for each topic.
  - Streak tracking and study session management.
  - Difficulty indicators (Easy, Medium, Hard).
- **Personalization**: Add notes and mark questions for revision.

---

## 📝 Examples of Questions

The sheet includes popular problems such as:

1. **Arrays**: Set Matrix Zeroes, Pascal's Triangle, Next Permutation.
2. **Linked Lists**: Reverse a LinkedList, Detect a Loop in LinkedList, Merge Two Sorted Lists.
3. **Dynamic Programming**: Longest Common Subsequence, Knapsack Problem, Edit Distance.
4. **Greedy**: N Meetings in One Room, Minimum Platforms.

---

## 🛠️ Technology Stack

- **Frontend**: React, TypeScript, Vite.
- **Styling**: Tailwind CSS.
- **State Management**: Zustand.
- **Utilities**: dnd-kit (drag and drop), Framer Motion (animations).

---

## 📦 Getting Started

1. Clone the repository.
2. Install dependencies: `npm install`.
3. Set your environment variables in `.env`:
   ```env
   VITE_API_URL=your_api_url_here
   ```
4. Run the development server: `npm run dev`.
