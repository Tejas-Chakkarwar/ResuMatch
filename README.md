

# 🧠 ResuMatch — AI-Powered Resume Enhancer & Job Recommender

ResuMatch is an intelligent career-assistant tool built during **WeaveHacks 2.0 @ Weights & Biases**.  
It helps users discover **tailored job opportunities** and automatically **enhance their resumes** using a **Reinforcement Learning (RL) agent** that learns from feedback provided by a simulated **Judge LLM** (representing a company).

---

## 🚀 Features

- 🔍 **Smart Job Discovery** — Searches the web for relevant job postings based on the user’s profile using the **Tavily API**.  
- 🧾 **RL-Driven Resume Refinement** — An RL agent fine-tunes the resume based on feedback.  
- 🤖 **Judge LLM Simulation** — Acts as a company evaluator, scoring the resume on relevance, clarity, and technical fit.  
- 🔁 **Self-Improving Loop** — The RL agent continuously refines and optimizes resumes over multiple iterations.  
- 💼 **Personalized Output** — Generates a new, improved version of the resume tailored for the selected role.

---

## 🧩 System Architecture

```mermaid
flowchart LR
    U(User) -->|1. Resume, Job preference| RL(RL Agent)
    RL -->|2. Self-refining on predefined params| RL
    RL -->|3. Send refined resume| J(Judge LLM)
    J -->|4. Feedback + Score| RL
    RL -->|5. Learn from feedback| RL
    RL -->|6. New and better resume| U
