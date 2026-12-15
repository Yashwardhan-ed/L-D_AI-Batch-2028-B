# Assignment 02 — AI Interview Feedback System

[Setup and API guide](../SUBMISSION.md) · [Brief](../02-interview-evaluator.md) · [Implementation](index.js)

From the week-1 directory run `npm start` and send JSON to `POST /interview/evaluate`.

```json
{
  "topic": "JavaScript",
  "difficulty": "beginner",
  "question": "What is a closure?",
  "candidateAnswer": "A closure is a function with access to its lexical environment even after its enclosing function returns.",
  "referenceAnswer": "A function retaining access to its lexical scope."
}
```

## Tested requests

- [2-1](../logs/2-1.json) · [Screenshot](../screenshots/2-1.png)
- [2-2](../logs/2-2.json) · [Screenshot](../screenshots/2-2.png)
- [2-3](../logs/2-3.json) · [Screenshot](../screenshots/2-3.png)
- [2-4](../logs/2-4.json) · [Screenshot](../screenshots/2-4.png)
- [2-5](../logs/2-5.json) · [Screenshot](../screenshots/2-5.png)
- [2-6](../logs/2-6.json) · [Screenshot](../screenshots/2-6.png)
